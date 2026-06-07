/**
 * Response shapes for the GIS analytics endpoints.
 *
 * They describe the result of the server-side spatial analysis: the current
 * location of every student (derived from their latest log), the topological
 * containment of students inside areas, and the dashboard overview counters.
 */

export type StudentStatus = 'on_campus' | 'off_campus' | 'inactive';
export type CardStatus = 'valid' | 'expired' | 'none';

export class StudentLocationDto {
  studentId: number;
  name: string;
  email: string;
  classId: number;
  className: string;

  /** Live coordinate used to render the student Point on the map. */
  lng: number;
  lat: number;

  cardId: number | null;
  cardStatus: CardStatus;

  /** Latest log = newest card scan. Drives "current location". */
  lastSeenAt: Date | null;
  lastPositionId: number | null;
  lastPositionName: string | null;

  /** Area the live coordinate falls inside (Point-in-Polygon containment). */
  currentAreaId: number | null;
  currentAreaName: string | null;

  status: StudentStatus;
}

export class AreaStatDto {
  areaId: number;
  areaName: string;
  studentCount: number;
  deviceCount: number;
}

export class AnalyticsOverviewDto {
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
