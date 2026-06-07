/**
 * GIS layer builders.
 *
 * Each of the four academic vector layers is its own ArcGIS layer so they can
 * be toggled independently and so the Vector Model is explicit on the map:
 *
 *   - Student Layer  -> Point     (live student locations, coloured by status)
 *   - Area Layer     -> Polygon   (buildings / regions, the containment topology)
 *   - Road Layer     -> Polyline  (paths connecting areas, the connectivity topology)
 *   - Device Layer   -> Point     (scanners, placed at their area centroid)
 *
 * A separate Heatmap layer (a client-side FeatureLayer) visualises student
 * density on top of the same point data.
 */
import Graphic from "@arcgis/core/Graphic";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import Point from "@arcgis/core/geometry/Point";
import Polygon from "@arcgis/core/geometry/Polygon";
import Polyline from "@arcgis/core/geometry/Polyline";

import {
  AREA_PALETTE,
  DEVICE_COLOR,
  LAYER_IDS,
  ROAD_COLOR,
  STATUS_CONFIG,
  WGS84,
} from "../../config/map.config";
import {
  IAreaStat,
  IPosition,
  IProperty,
  IStudentLocation,
} from "../../interfaces";
import { centroid } from "./analysis";

export interface GisLayers {
  areaLayer: GraphicsLayer;
  roadLayer: GraphicsLayer;
  deviceLayer: GraphicsLayer;
  studentLayer: GraphicsLayer;
}

/** Create the four empty vector layers (z-order: areas < roads < devices < students). */
export const createLayers = (): GisLayers => ({
  areaLayer: new GraphicsLayer({ id: LAYER_IDS.area, title: "Khu vực (Polygon)" }),
  roadLayer: new GraphicsLayer({ id: LAYER_IDS.road, title: "Đường (Polyline)" }),
  deviceLayer: new GraphicsLayer({ id: LAYER_IDS.device, title: "Thiết bị (Point)" }),
  studentLayer: new GraphicsLayer({ id: LAYER_IDS.student, title: "Sinh viên (Point)" }),
});

const ringsOf = (pos: IPosition): number[][] =>
  pos.lngs.map((lng, i) => [lng, pos.lats[i]]);

/** Render building / region polygons, annotated with their live student count. */
export const renderAreas = (
  layer: GraphicsLayer,
  positions: IPosition[],
  areaStats: IAreaStat[] = [],
): void => {
  layer.removeAll();
  const countById = new Map(areaStats.map((s) => [s.areaId, s.studentCount]));
  positions
    .filter((p) => p.type === "area")
    .forEach((pos, idx) => {
      const color = AREA_PALETTE[idx % AREA_PALETTE.length];
      const polygon = new Polygon({
        rings: [ringsOf(pos)],
        spatialReference: WGS84,
      });
      layer.add(
        new Graphic({
          geometry: polygon,
          symbol: {
            type: "simple-fill",
            color: [...color, 0.22],
            outline: { color, width: 2 },
          } as never,
          attributes: {
            id: pos.id,
            name: pos.name,
            count: countById.get(pos.id) ?? 0,
          },
          popupTemplate: {
            title: "Khu vực: {name}",
            content:
              "<b>Loại:</b> Polygon (Area)<br>" +
              "<b>Sinh viên đang ở đây:</b> {count}",
          },
        }),
      );
    });
};

/** Render the road / path polylines that connect areas. */
export const renderRoads = (
  layer: GraphicsLayer,
  positions: IPosition[],
): void => {
  layer.removeAll();
  positions
    .filter((p) => p.type === "route")
    .forEach((pos) => {
      const path = pos.lngs.map((lng, i) => [lng, pos.lats[i]]);
      const polyline = new Polyline({ paths: [path], spatialReference: WGS84 });
      layer.add(
        new Graphic({
          geometry: polyline,
          symbol: {
            type: "simple-line",
            color: ROAD_COLOR,
            width: 3,
            cap: "round",
            join: "round",
          } as never,
          attributes: { name: pos.name },
          popupTemplate: {
            title: "Đường: {name}",
            content: "<b>Loại:</b> Polyline (Route)",
          },
        }),
      );
    });
};

/** Render scanner devices at the centroid of the area they belong to. */
export const renderDevices = (
  layer: GraphicsLayer,
  properties: IProperty[],
  positions: IPosition[],
): void => {
  layer.removeAll();
  const positionById = new Map(positions.map((p) => [p.id, p]));
  properties.forEach((prop) => {
    const pos = positionById.get(prop.positionId);
    if (!pos) return;
    const c = centroid(pos.lngs, pos.lats);
    if (!c) return;
    layer.add(
      new Graphic({
        geometry: new Point({ longitude: c.lng, latitude: c.lat, spatialReference: WGS84 }),
        symbol: {
          type: "simple-marker",
          style: "square",
          size: 9,
          color: DEVICE_COLOR,
          outline: { color: [255, 255, 255], width: 1 },
        } as never,
        attributes: { name: prop.name, area: pos.name },
        popupTemplate: {
          title: "Thiết bị: {name}",
          content: "<b>Loại:</b> Point (Device)<br><b>Khu vực:</b> {area}",
        },
      }),
    );
  });
};

const formatDate = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString("vi-VN") : "—";

/** Render live student points, coloured by status, with an info popup. */
export const renderStudents = (
  layer: GraphicsLayer,
  locations: IStudentLocation[],
): void => {
  layer.removeAll();
  locations
    .filter((l) => l.lng != null && l.lat != null)
    .forEach((loc) => {
      const status = STATUS_CONFIG[loc.status];
      layer.add(
        new Graphic({
          geometry: new Point({ longitude: loc.lng, latitude: loc.lat, spatialReference: WGS84 }),
          symbol: {
            type: "simple-marker",
            style: "circle",
            size: 11,
            color: status.color,
            outline: { color: [255, 255, 255], width: 1.5 },
          } as never,
          attributes: {
            id: loc.studentId,
            name: loc.name,
            className: loc.className,
            faculty: loc.faculty,
            status: status.label,
            area: loc.currentAreaName ?? "Ngoài các khu vực",
            lastSeen: formatDate(loc.lastSeenAt),
            lastPosition: loc.lastPositionName ?? "—",
          },
          popupTemplate: {
            title: "Sinh viên: {name}",
            content:
              "<b>Mã SV:</b> {id}<br>" +
              "<b>Lớp:</b> {className} &nbsp;|&nbsp; <b>Khoa:</b> {faculty}<br>" +
              "<b>Trạng thái:</b> {status}<br>" +
              "<b>Khu vực hiện tại:</b> {area}<br>" +
              "<b>Lần quét gần nhất:</b> {lastSeen} tại {lastPosition}",
          },
        }),
      );
    });
};

/**
 * Build a client-side FeatureLayer that renders a heatmap of student density.
 * A FeatureLayer is required because GraphicsLayer does not support the
 * HeatmapRenderer.
 */
export const createHeatmapLayer = (
  locations: IStudentLocation[],
): FeatureLayer => {
  const source = locations
    .filter((l) => l.lng != null && l.lat != null)
    .map(
      (l, i) =>
        new Graphic({
          geometry: new Point({ longitude: l.lng, latitude: l.lat, spatialReference: WGS84 }),
          attributes: { ObjectID: i + 1 },
        }),
    );

  return new FeatureLayer({
    id: LAYER_IDS.heatmap,
    title: "Mật độ sinh viên (Heatmap)",
    source,
    objectIdField: "ObjectID",
    fields: [{ name: "ObjectID", type: "oid" }],
    geometryType: "point",
    spatialReference: WGS84,
    renderer: {
      type: "heatmap",
      radius: 22,
      maxDensity: 0.05,
      minDensity: 0,
      colorStops: [
        { ratio: 0, color: "rgba(63, 40, 102, 0)" },
        { ratio: 0.2, color: "rgba(59, 130, 246, 0.5)" },
        { ratio: 0.5, color: "rgba(34, 197, 94, 0.7)" },
        { ratio: 0.8, color: "rgba(250, 204, 21, 0.85)" },
        { ratio: 1, color: "rgba(239, 68, 68, 0.95)" },
      ],
    } as never,
  });
};
