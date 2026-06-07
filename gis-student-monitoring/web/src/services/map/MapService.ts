/**
 * MapService — a thin, framework-agnostic wrapper around the ArcGIS Map and
 * its view.
 *
 * The single most important architectural decision for "future 3D" support is
 * that **all GIS layers live on the `Map`, never on `view.graphics`**. Because
 * the layers belong to the Map, switching between a 2D `MapView` and a 3D
 * `SceneView` is just "destroy the current view, build the other kind against
 * the same Map" — every layer comes along for free.
 *
 * React components talk to this class instead of touching ArcGIS directly, so
 * the view lifecycle stays out of the render path.
 */
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import SceneView from "@arcgis/core/views/SceneView";
import Layer from "@arcgis/core/layers/Layer";
import {
  BASEMAP_2D,
  BASEMAP_3D,
  MAP_CENTER,
  MAP_ZOOM,
} from "../../config/map.config";

export type ViewMode = "2d" | "3d";

export class MapService {
  private map: Map;
  private view: MapView | SceneView | null = null;
  private mode: ViewMode = "2d";

  constructor() {
    this.map = new Map({ basemap: BASEMAP_2D });
  }

  /** Create the initial view inside a DOM container. */
  initialize(container: HTMLDivElement, mode: ViewMode = "2d"): MapView | SceneView {
    this.mode = mode;
    this.view = this.createView(container, mode);
    return this.view;
  }

  /**
   * Switch between 2D and 3D. The Map (and therefore every layer) is reused;
   * only the view is rebuilt. The camera centre/zoom is carried over so the
   * transition feels continuous.
   */
  async switchMode(mode: ViewMode): Promise<MapView | SceneView | null> {
    if (mode === this.mode || !this.view) return this.view;

    const container = this.view.container as HTMLDivElement;
    const center = this.view.center?.clone();
    const zoom = this.view.zoom;

    this.view.container = null as unknown as HTMLDivElement;
    this.view.destroy();

    this.mode = mode;
    this.map.basemap = (mode === "3d" ? BASEMAP_3D : BASEMAP_2D) as never;
    this.view = this.createView(container, mode, center ?? undefined, zoom);
    return this.view;
  }

  private createView(
    container: HTMLDivElement,
    mode: ViewMode,
    center?: __esri.Point,
    zoom?: number,
  ): MapView | SceneView {
    const common = {
      container,
      map: this.map,
      center: center ?? MAP_CENTER,
      zoom: zoom ?? MAP_ZOOM,
    };
    return mode === "3d" ? new SceneView(common) : new MapView(common);
  }

  getView(): MapView | SceneView | null {
    return this.view;
  }

  getMode(): ViewMode {
    return this.mode;
  }

  addLayer(layer: Layer): void {
    this.map.add(layer);
  }

  removeLayer(layer: Layer): void {
    this.map.remove(layer);
  }

  /** Fly/zoom to a geometry (used by the spatial-query panel). */
  async goTo(target: __esri.GoToTarget2D | __esri.GoToTarget3D): Promise<void> {
    if (!this.view) return;
    try {
      await this.view.goTo(target as never);
    } catch {
      /* goTo rejects when interrupted by the user — safe to ignore. */
    }
  }

  destroy(): void {
    this.view?.destroy();
    this.view = null;
  }
}
