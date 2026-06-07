import { Controller, Get, Inject } from '@nestjs/common';
import {
  AnalyticsOverviewDto,
  AreaStatDto,
  StudentLocationDto,
} from 'src/core/dtos';
import { AnalyticsUseCase } from 'src/usecases/analytics/analytics.usecase';

interface IAnalyticsController {
  getStudentLocations(): Promise<StudentLocationDto[]>;
  getAreaStats(): Promise<AreaStatDto[]>;
  getOverview(): Promise<AnalyticsOverviewDto>;
}

@Controller('analytics')
export class AnalyticsController implements IAnalyticsController {
  constructor(
    @Inject('ANALYTICS_USE_CASE')
    private readonly analyticsUseCase: AnalyticsUseCase,
  ) {}

  /** Live location of every student, derived from their latest card scan. */
  @Get('/locations')
  getStudentLocations(): Promise<StudentLocationDto[]> {
    return this.analyticsUseCase.getStudentLocations();
  }

  /** Number of students (and devices) currently contained by each area. */
  @Get('/area-stats')
  getAreaStats(): Promise<AreaStatDto[]> {
    return this.analyticsUseCase.getAreaStats();
  }

  /** Aggregate counters for the dashboard cards. */
  @Get('/overview')
  getOverview(): Promise<AnalyticsOverviewDto> {
    return this.analyticsUseCase.getOverview();
  }
}
