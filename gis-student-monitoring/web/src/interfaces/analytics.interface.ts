export type StudentStatus = "on_campus" | "off_campus" | "inactive";
export type CardStatus = "valid" | "expired" | "none";

/**
 * The live location of a student, derived from their latest card scan and
 * enriched with the area that contains them (Point-in-Polygon). Mirrors the
 * server `StudentLocationDto` so the dashboard can use either source.
 */
export interface IStudentLocation {
  studentId: number;
  name: string;
  email: string;
  classId: number;
  className: string;
  faculty: string;

  lng: number;
  lat: number;

  cardId: number | null;
  cardStatus: CardStatus;

  lastSeenAt: string | null;
  lastPositionId: number | null;
  lastPositionName: string | null;

  currentAreaId: number | null;
  currentAreaName: string | null;

  status: StudentStatus;
}

export interface IAreaStat {
  areaId: number;
  areaName: string;
  studentCount: number;
  deviceCount: number;
}

export interface IAnalyticsOverview {
  totalStudents: number;
  totalAreas: number;
  totalRoads: number;
  totalDevices: number;
  onCampus: number;
  offCampus: number;
  inactive: number;
  validCards: number;
  expiredCards: number;
}

/** Active filters applied to the map and panels. */
export interface IMapFilters {
  faculty: string | null;
  classId: number | null;
  status: StudentStatus | null;
}
