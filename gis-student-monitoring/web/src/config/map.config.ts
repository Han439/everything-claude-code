/**
 * Central map configuration.
 *
 * Anything that controls how the GIS layers look or where the view starts
 * lives here, so the map components stay declarative and the 2D/3D services
 * share one source of truth.
 */
import { StudentStatus } from "../interfaces";

/** Campus centre (UIT) in WGS84 lng/lat. */
export const MAP_CENTER: [number, number] = [106.803207, 10.871367];
export const MAP_ZOOM = 17;

export const BASEMAP_2D = "streets-navigation-vector";
export const BASEMAP_3D = "hybrid";

/** WGS84 spatial reference shared by every geometry we build. */
export const WGS84 = { wkid: 4326 };

export type RgbColor = [number, number, number];

export const STATUS_CONFIG: Record<
  StudentStatus,
  { label: string; color: RgbColor; badge: string }
> = {
  on_campus: { label: "Trong khuôn viên", color: [34, 197, 94], badge: "green" },
  off_campus: { label: "Ngoài khuôn viên", color: [249, 115, 22], badge: "orange" },
  inactive: { label: "Không hoạt động", color: [148, 163, 184], badge: "default" },
};

/** Palette cycled through when colouring area polygons. */
export const AREA_PALETTE: RgbColor[] = [
  [0, 122, 255],
  [52, 199, 89],
  [255, 149, 0],
  [175, 82, 222],
  [255, 45, 85],
  [90, 200, 250],
  [255, 204, 0],
  [88, 86, 214],
  [76, 217, 100],
  [255, 59, 48],
  [10, 132, 255],
];

export const ROAD_COLOR: RgbColor = [120, 120, 128];
export const DEVICE_COLOR: RgbColor = [99, 102, 241];

/** Stable identifiers for the four GIS layers (used for toggles). */
export const LAYER_IDS = {
  area: "layer-area",
  road: "layer-road",
  device: "layer-device",
  student: "layer-student",
  heatmap: "layer-heatmap",
} as const;

export type LayerId = (typeof LAYER_IDS)[keyof typeof LAYER_IDS];
