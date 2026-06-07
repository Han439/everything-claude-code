import { useMemo } from "react";
import { useStore } from "../store";
import {
  computeAreaStats,
  computeOverview,
  computeStudentLocations,
  facultyFromClassName,
} from "../services/map/analysis";
import { IStudentLocation } from "../interfaces";

export interface Alert {
  id: string;
  studentId: number;
  name: string;
  type: "off_campus" | "expired_card" | "inactive";
  message: string;
  time: string | null;
}

const buildAlerts = (locations: IStudentLocation[]): Alert[] => {
  const alerts: Alert[] = [];
  for (const loc of locations) {
    if (loc.status === "off_campus") {
      alerts.push({
        id: `off-${loc.studentId}`,
        studentId: loc.studentId,
        name: loc.name,
        type: "off_campus",
        message: `${loc.name} đang ở ngoài khuôn viên`,
        time: loc.lastSeenAt,
      });
    }
    if (loc.cardStatus === "expired") {
      alerts.push({
        id: `card-${loc.studentId}`,
        studentId: loc.studentId,
        name: loc.name,
        type: "expired_card",
        message: `Thẻ của ${loc.name} đã hết hạn`,
        time: loc.lastSeenAt,
      });
    }
    if (loc.status === "inactive") {
      alerts.push({
        id: `inactive-${loc.studentId}`,
        studentId: loc.studentId,
        name: loc.name,
        type: "inactive",
        message: `${loc.name} chưa có dữ liệu giao dịch`,
        time: null,
      });
    }
  }
  return alerts;
};

/**
 * Derives the live GIS analytics (locations, area stats, overview, alerts) from
 * the raw data already in the store, and applies the active map filters
 * (khoa / lớp / trạng thái). Everything is memoised so the map only rebuilds
 * when inputs actually change.
 */
export const useAnalytics = () => {
  const { students, classes, cards, logs, positions, properties, filters } =
    useStore();

  const allLocations = useMemo(
    () => computeStudentLocations(students, classes, cards, logs, positions),
    [students, classes, cards, logs, positions],
  );

  const locations = useMemo(
    () =>
      allLocations.filter((l) => {
        if (filters.faculty && l.faculty !== filters.faculty) return false;
        if (filters.classId != null && l.classId !== filters.classId)
          return false;
        if (filters.status && l.status !== filters.status) return false;
        return true;
      }),
    [allLocations, filters],
  );

  const areaStats = useMemo(
    () => computeAreaStats(locations, positions, properties),
    [locations, positions, properties],
  );

  const overview = useMemo(
    () => computeOverview(locations, positions, properties),
    [locations, positions, properties],
  );

  const alerts = useMemo(() => buildAlerts(locations), [locations]);

  const faculties = useMemo(
    () =>
      Array.from(
        new Set(classes.map((c) => facultyFromClassName(c.name))),
      ).sort(),
    [classes],
  );

  return { allLocations, locations, areaStats, overview, alerts, faculties };
};
