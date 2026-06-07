import React, { useEffect, useRef } from "react";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import Graphic from "@arcgis/core/Graphic";
import Polygon from "@arcgis/core/geometry/Polygon";
import "@arcgis/core/assets/esri/themes/light/main.css";

import { MapService, ViewMode } from "../../services/map/MapService";
import {
  GisLayers,
  createHeatmapLayer,
  createLayers,
  renderAreas,
  renderDevices,
  renderRoads,
  renderStudents,
} from "../../services/map/layers";
import { useAnalytics } from "../../hooks";
import { useStore } from "../../store";
import { WGS84 } from "../../config/map.config";
import "./index.scss";

export interface LayerVisibility {
  area: boolean;
  road: boolean;
  device: boolean;
  student: boolean;
}

interface Props {
  viewMode: ViewMode;
  showHeatmap: boolean;
  layerVisibility: LayerVisibility;
}

/**
 * The central map. It owns a {@link MapService} and the GIS layers via refs
 * (they live outside React's render cycle) and re-renders graphics whenever the
 * analytics, filters or toggles change. The Map is the single source of truth,
 * so the 2D/3D switch keeps every layer.
 */
const GisMap: React.FC<Props> = ({ viewMode, showHeatmap, layerVisibility }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const serviceRef = useRef<MapService | null>(null);
  const layersRef = useRef<GisLayers | null>(null);
  const highlightRef = useRef<GraphicsLayer | null>(null);
  const heatmapRef = useRef<FeatureLayer | null>(null);

  const { positions, properties, selectedAreaId } = useStore();
  const { locations, areaStats } = useAnalytics();

  // --- create the map once -------------------------------------------------
  useEffect(() => {
    if (!containerRef.current || serviceRef.current) return;

    const service = new MapService();
    service.initialize(containerRef.current, "2d");

    const layers = createLayers();
    const highlight = new GraphicsLayer({ id: "layer-highlight" });
    service.addLayer(layers.areaLayer);
    service.addLayer(layers.roadLayer);
    service.addLayer(layers.deviceLayer);
    service.addLayer(layers.studentLayer);
    service.addLayer(highlight);

    serviceRef.current = service;
    layersRef.current = layers;
    highlightRef.current = highlight;

    return () => {
      service.destroy();
      serviceRef.current = null;
      layersRef.current = null;
    };
  }, []);

  // --- 2D / 3D ------------------------------------------------------------
  useEffect(() => {
    serviceRef.current?.switchMode(viewMode);
  }, [viewMode]);

  // --- redraw vector layers when data changes -----------------------------
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    renderAreas(layers.areaLayer, positions, areaStats);
    renderRoads(layers.roadLayer, positions);
    renderDevices(layers.deviceLayer, properties, positions);
    renderStudents(layers.studentLayer, locations);
  }, [positions, properties, locations, areaStats]);

  // --- layer visibility ---------------------------------------------------
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers) return;
    layers.areaLayer.visible = layerVisibility.area;
    layers.roadLayer.visible = layerVisibility.road;
    layers.deviceLayer.visible = layerVisibility.device;
    layers.studentLayer.visible = layerVisibility.student;
  }, [layerVisibility]);

  // --- heatmap toggle (rebuilt from current, filtered locations) ----------
  useEffect(() => {
    const service = serviceRef.current;
    if (!service) return;

    if (heatmapRef.current) {
      service.removeLayer(heatmapRef.current);
      heatmapRef.current = null;
    }
    if (showHeatmap) {
      const heatmap = createHeatmapLayer(locations);
      service.addLayer(heatmap);
      heatmapRef.current = heatmap;
    }
  }, [showHeatmap, locations]);

  // --- spatial query: highlight + zoom to the selected area ---------------
  useEffect(() => {
    const service = serviceRef.current;
    const highlight = highlightRef.current;
    if (!service || !highlight) return;

    highlight.removeAll();
    if (selectedAreaId == null) return;

    const area = positions.find((p) => p.id === selectedAreaId);
    if (!area) return;

    const polygon = new Polygon({
      rings: [area.lngs.map((lng, i) => [lng, area.lats[i]])],
      spatialReference: WGS84,
    });
    highlight.add(
      new Graphic({
        geometry: polygon,
        symbol: {
          type: "simple-fill",
          color: [255, 215, 0, 0.15],
          outline: { color: [255, 193, 7], width: 4 },
        } as never,
      }),
    );
    service.goTo({ target: polygon, options: { duration: 600 } } as never);
  }, [selectedAreaId, positions]);

  return <div className="gis-map" ref={containerRef} />;
};

export default GisMap;
