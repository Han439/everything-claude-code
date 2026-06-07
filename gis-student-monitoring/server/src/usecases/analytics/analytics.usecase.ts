import { Inject, Injectable } from '@nestjs/common';
import {
  AnalyticsOverviewDto,
  AreaStatDto,
  CardStatus,
  StudentLocationDto,
  StudentStatus,
} from 'src/core/dtos';
import {
  CardEntity,
  ClassEntity,
  LogEntity,
  PositionEntity,
} from 'src/core/entities';
import { pointInPolygon } from 'src/core/spatial/geometry';
import { CardRepository } from 'src/infrastructures/cards/card.repository';
import { ClassRepository } from 'src/infrastructures/class/class.repository';
import { LogRepository } from 'src/infrastructures/logs/log.repository';
import { PositionRepository } from 'src/infrastructures/positions/position.repository';
import { PropRepository } from 'src/infrastructures/properties/properties.repository';
import { StudentRepository } from 'src/infrastructures/students/student.repository';

/**
 * Name fragments used to recognise the campus boundary polygon. The student
 * is considered "on campus" when their live coordinate is contained by this
 * area (Point-in-Polygon). Falls back to the largest area when not matched.
 */
const CAMPUS_BOUNDARY_HINTS = ['khuôn viên', 'công nghệ thông tin'];

interface IAnalyticsUseCase {
  getStudentLocations(): Promise<StudentLocationDto[]>;
  getAreaStats(): Promise<AreaStatDto[]>;
  getOverview(): Promise<AnalyticsOverviewDto>;
}

/**
 * Server-side GIS analytics.
 *
 * Keeps the existing "load everything, then correlate in memory" style of the
 * other use-cases (the dataset is a single campus, so this is cheap) and layers
 * the spatial reasoning on top:
 *  - current location  = student coordinate enriched with their newest log;
 *  - containment       = Point-in-Polygon of that coordinate against areas;
 *  - per-area stats     = how many students each area currently contains.
 */
@Injectable()
export class AnalyticsUseCase implements IAnalyticsUseCase {
  constructor(
    @Inject('STUDENT_REPOSITORY')
    private readonly studentRepository: StudentRepository,
    @Inject('CLASS_REPOSITORY')
    private readonly classRepository: ClassRepository,
    @Inject('CARD_REPOSITORY')
    private readonly cardRepository: CardRepository,
    @Inject('LOG_REPOSITORY')
    private readonly logRepository: LogRepository,
    @Inject('POSITION_REPOSITORY')
    private readonly positionRepository: PositionRepository,
    @Inject('PROPERTY_REPOSITORY')
    private readonly propRepository: PropRepository,
  ) {}

  async getStudentLocations(): Promise<StudentLocationDto[]> {
    const { students, classes, cards, logs, positions } = await this.loadAll();

    const classById = new Map(classes.map((c) => [c.id, c]));
    const cardByStudentId = new Map(cards.map((c) => [c.studentId, c]));
    const positionById = new Map(positions.map((p) => [p.id, p]));
    const latestLogByCardId = this.latestLogByCardId(logs);
    const areas = positions.filter((p) => p.type === 'area');
    const campusBoundary = this.findCampusBoundary(areas);

    return students.map((student) => {
      const lop: ClassEntity | undefined = classById.get(student.classId);
      const card: CardEntity | undefined = cardByStudentId.get(student.id);
      const latestLog = card ? latestLogByCardId.get(card.id) : undefined;
      const lastPosition = latestLog
        ? positionById.get(latestLog.positionId)
        : undefined;

      const point = { lng: student.lng, lat: student.lat };
      const currentArea =
        student.lng != null && student.lat != null
          ? areas.find((a) => pointInPolygon(point, a.lngs, a.lats))
          : undefined;

      const cardStatus = this.resolveCardStatus(card);
      const status = this.resolveStudentStatus(
        latestLog,
        point,
        campusBoundary,
      );

      const dto: StudentLocationDto = {
        studentId: student.id,
        name: student.name,
        email: student.email,
        classId: student.classId,
        className: lop?.name ?? '',
        lng: student.lng,
        lat: student.lat,
        cardId: card?.id ?? null,
        cardStatus,
        lastSeenAt: latestLog?.time ?? null,
        lastPositionId: latestLog?.positionId ?? null,
        lastPositionName: lastPosition?.name ?? null,
        currentAreaId: currentArea?.id ?? null,
        currentAreaName: currentArea?.name ?? null,
        status,
      };
      return dto;
    });
  }

  async getAreaStats(): Promise<AreaStatDto[]> {
    const [locations, positions, properties] = await Promise.all([
      this.getStudentLocations(),
      this.positionRepository.findAll(),
      this.propRepository.findAll(),
    ]);

    const areas = positions.filter((p) => p.type === 'area');
    const deviceCountByArea = new Map<number, number>();
    for (const prop of properties) {
      deviceCountByArea.set(
        prop.positionId,
        (deviceCountByArea.get(prop.positionId) ?? 0) + 1,
      );
    }

    return areas.map((area) => ({
      areaId: area.id,
      areaName: area.name,
      studentCount: locations.filter((l) => l.currentAreaId === area.id).length,
      deviceCount: deviceCountByArea.get(area.id) ?? 0,
    }));
  }

  async getOverview(): Promise<AnalyticsOverviewDto> {
    const [locations, positions, properties] = await Promise.all([
      this.getStudentLocations(),
      this.positionRepository.findAll(),
      this.propRepository.findAll(),
    ]);

    return {
      totalStudents: locations.length,
      totalAreas: positions.filter((p) => p.type === 'area').length,
      totalRoads: positions.filter((p) => p.type === 'route').length,
      totalDevices: properties.length,
      onCampus: locations.filter((l) => l.status === 'on_campus').length,
      offCampus: locations.filter((l) => l.status === 'off_campus').length,
      inactive: locations.filter((l) => l.status === 'inactive').length,
      validCards: locations.filter((l) => l.cardStatus === 'valid').length,
      expiredCards: locations.filter((l) => l.cardStatus === 'expired').length,
    };
  }

  private async loadAll() {
    const [students, classes, cards, logs, positions] = await Promise.all([
      this.studentRepository.findAll(),
      this.classRepository.findAll(),
      this.cardRepository.findAll(),
      this.logRepository.findAll(),
      this.positionRepository.findAll(),
    ]);
    return { students, classes, cards, logs, positions };
  }

  /** Newest log per card (the card's most recent scan). */
  private latestLogByCardId(logs: LogEntity[]): Map<number, LogEntity> {
    const latest = new Map<number, LogEntity>();
    for (const log of logs) {
      const current = latest.get(log.cardId);
      if (!current || new Date(log.time) > new Date(current.time)) {
        latest.set(log.cardId, log);
      }
    }
    return latest;
  }

  private resolveCardStatus(card?: CardEntity): CardStatus {
    if (!card) return 'none';
    return new Date(card.expiredAt) >= new Date() ? 'valid' : 'expired';
  }

  private resolveStudentStatus(
    latestLog: LogEntity | undefined,
    point: { lng: number; lat: number },
    campusBoundary?: PositionEntity,
  ): StudentStatus {
    if (!latestLog) return 'inactive';
    if (
      campusBoundary &&
      point.lng != null &&
      point.lat != null &&
      pointInPolygon(point, campusBoundary.lngs, campusBoundary.lats)
    ) {
      return 'on_campus';
    }
    return 'off_campus';
  }

  private findCampusBoundary(areas: PositionEntity[]): PositionEntity | undefined {
    const named = areas.find((a) =>
      CAMPUS_BOUNDARY_HINTS.some((hint) =>
        a.name.toLowerCase().includes(hint),
      ),
    );
    if (named) return named;
    // Fallback: the area with the most vertices is the outer campus footprint.
    return areas
      .slice()
      .sort((a, b) => (b.lngs?.length ?? 0) - (a.lngs?.length ?? 0))[0];
  }
}
