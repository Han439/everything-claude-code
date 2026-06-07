/**
 * Client-side GIS spatial analysis.
 *
 * ArcGIS interactions (heatmap, hit-testing, highlighting) need the analysis
 * results in the browser anyway, so these helpers mirror the server
 * `analytics.usecase` and let the dashboard work even without the backend
 * analytics endpoints deployed. The two implementations are intentionally kept
 * in sync (Point-in-Polygon, centroid, latest-log → current location).
 */
import {
  IAnalyticsOverview,
  IAreaStat,
  ICard,
  IClass,
  ILog,
  IPosition,
  IProperty,
  IStudent,
  IStudentLocation,
  StudentStatus,
} from "../../interfaces";

export interface LngLat {
  lng: number;
  lat: number;
}

const CAMPUS_BOUNDARY_HINTS = ["khuôn viên", "công nghệ thông tin"];

/** Average of the ring vertices — a representative interior point. */
export const centroid = (lngs: number[], lats: number[]): LngLat | null => {
  if (!lngs?.length || lngs.length !== lats?.length) return null;
  const n = lngs.length;
  let sumLng = 0;
  let sumLat = 0;
  for (let i = 0; i < n; i++) {
    sumLng += lngs[i];
    sumLat += lats[i];
  }
  return { lng: sumLng / n, lat: sumLat / n };
};

/** Ray-casting Point-in-Polygon test (even-odd rule). */
export const pointInPolygon = (
  point: LngLat,
  lngs: number[],
  lats: number[],
): boolean => {
  if (!lngs?.length || lngs.length !== lats?.length) return false;
  const { lng: x, lat: y } = point;
  let inside = false;
  for (let i = 0, j = lngs.length - 1; i < lngs.length; j = i++) {
    const xi = lngs[i];
    const yi = lats[i];
    const xj = lngs[j];
    const yj = lats[j];
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

/** Faculty (khoa) derived from a class name, e.g. "CN1" -> "CN". */
export const facultyFromClassName = (className: string): string => {
  const trimmed = (className ?? "").trim();
  if (!trimmed) return "Khác";
  return trimmed.replace(/\d+$/, "").trim() || trimmed;
};

const areasOf = (positions: IPosition[]) =>
  positions.filter((p) => p.type === "area");

const findCampusBoundary = (areas: IPosition[]): IPosition | undefined => {
  const named = areas.find((a) =>
    CAMPUS_BOUNDARY_HINTS.some((hint) => a.name.toLowerCase().includes(hint)),
  );
  if (named) return named;
  return [...areas].sort(
    (a, b) => (b.lngs?.length ?? 0) - (a.lngs?.length ?? 0),
  )[0];
};

/**
 * Derive the live location of every student: their stored coordinate enriched
 * with the newest card scan (last seen) and the area that geometrically
 * contains them.
 */
export const computeStudentLocations = (
  students: IStudent[],
  classes: IClass[],
  cards: ICard[],
  logs: ILog[],
  positions: IPosition[],
): IStudentLocation[] => {
  const classById = new Map(classes.map((c) => [c.id, c]));
  const cardByStudentId = new Map(cards.map((c) => [c.studentId, c]));
  const positionById = new Map(positions.map((p) => [p.id, p]));
  const areas = areasOf(positions);
  const campus = findCampusBoundary(areas);

  const latestLogByCardId = new Map<number, ILog>();
  for (const log of logs) {
    const current = latestLogByCardId.get(log.cardId);
    if (!current || new Date(log.time) > new Date(current.time)) {
      latestLogByCardId.set(log.cardId, log);
    }
  }

  return students.map((student) => {
    const lop = classById.get(student.classId ?? -1);
    const card = cardByStudentId.get(student.id);
    const latestLog = card ? latestLogByCardId.get(card.id) : undefined;
    const lastPosition = latestLog
      ? positionById.get(latestLog.positionId)
      : undefined;

    const hasPoint = student.lng != null && student.lat != null;
    const point = { lng: student.lng as number, lat: student.lat as number };
    const currentArea = hasPoint
      ? areas.find((a) => pointInPolygon(point, a.lngs, a.lats))
      : undefined;

    const cardStatus = !card
      ? ("none" as const)
      : new Date(card.expiredAt) >= new Date()
        ? ("valid" as const)
        : ("expired" as const);

    let status: StudentStatus = "inactive";
    if (latestLog) {
      status =
        campus && hasPoint && pointInPolygon(point, campus.lngs, campus.lats)
          ? "on_campus"
          : "off_campus";
    }

    return {
      studentId: student.id,
      name: student.name,
      email: student.email,
      classId: student.classId ?? lop?.id ?? -1,
      className: lop?.name ?? "",
      faculty: facultyFromClassName(lop?.name ?? ""),
      lng: student.lng as number,
      lat: student.lat as number,
      cardId: card?.id ?? null,
      cardStatus,
      lastSeenAt: latestLog ? new Date(latestLog.time).toISOString() : null,
      lastPositionId: latestLog?.positionId ?? null,
      lastPositionName: lastPosition?.name ?? null,
      currentAreaId: currentArea?.id ?? null,
      currentAreaName: currentArea?.name ?? null,
      status,
    };
  });
};

/** Students contained by each area (Point-in-Polygon over current locations). */
export const computeAreaStats = (
  locations: IStudentLocation[],
  positions: IPosition[],
  properties: IProperty[],
): IAreaStat[] => {
  const deviceCountByArea = new Map<number, number>();
  for (const prop of properties) {
    deviceCountByArea.set(
      prop.positionId,
      (deviceCountByArea.get(prop.positionId) ?? 0) + 1,
    );
  }
  return areasOf(positions).map((area) => ({
    areaId: area.id,
    areaName: area.name,
    studentCount: locations.filter((l) => l.currentAreaId === area.id).length,
    deviceCount: deviceCountByArea.get(area.id) ?? 0,
  }));
};

export const computeOverview = (
  locations: IStudentLocation[],
  positions: IPosition[],
  properties: IProperty[],
): IAnalyticsOverview => ({
  totalStudents: locations.length,
  totalAreas: positions.filter((p) => p.type === "area").length,
  totalRoads: positions.filter((p) => p.type === "route").length,
  totalDevices: properties.length,
  onCampus: locations.filter((l) => l.status === "on_campus").length,
  offCampus: locations.filter((l) => l.status === "off_campus").length,
  inactive: locations.filter((l) => l.status === "inactive").length,
  validCards: locations.filter((l) => l.cardStatus === "valid").length,
  expiredCards: locations.filter((l) => l.cardStatus === "expired").length,
});

/**
 * Spatial query: every student whose live coordinate falls inside the given
 * area polygon. This is the interactive "find students in this region".
 */
export const studentsInArea = (
  locations: IStudentLocation[],
  area: IPosition,
): IStudentLocation[] =>
  locations.filter((l) =>
    pointInPolygon({ lng: l.lng, lat: l.lat }, area.lngs, area.lats),
  );
