import React, { useEffect, useState } from "react";
import { Card, Col, Row } from "antd";
import {
  AlertPanel,
  AreaStatsPanel,
  GisMap,
  MapFilters,
  MapToolbar,
  StatCards,
} from "../../components";
import { LayerVisibility } from "../../components/map/GisMap";
import { ViewMode } from "../../services/map/MapService";
import {
  useAnalytics,
  useGetCards,
  useGetClasses,
  useGetLogs,
  useGetPositions,
  useGetProperties,
  useGetStudents,
} from "../../hooks";

/**
 * The admin dashboard: KPI cards on top, the map as the central element, and
 * the spatial-statistics / alert panels on the side.
 */
const HomePage: React.FC = () => {
  const { getStudents } = useGetStudents();
  const { getClasses } = useGetClasses();
  const { getCards } = useGetCards();
  const { getLogs } = useGetLogs();
  const { getPositions } = useGetPositions();
  const { getProperties } = useGetProperties();

  const { overview, areaStats, alerts } = useAnalytics();

  const [viewMode, setViewMode] = useState<ViewMode>("2d");
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [layerVisibility, setLayerVisibility] = useState<LayerVisibility>({
    student: true,
    area: true,
    road: true,
    device: true,
  });

  useEffect(() => {
    getStudents();
    getClasses();
    getCards();
    getLogs();
    getPositions();
    getProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dashboard">
      <StatCards overview={overview} />

      <Row gutter={[16, 16]} className="dashboard__main">
        <Col xs={24} xl={17}>
          <Card className="panel map-panel" size="small">
            <div className="map-panel__bar">
              <MapFilters />
              <MapToolbar
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                showHeatmap={showHeatmap}
                onHeatmapChange={setShowHeatmap}
                layerVisibility={layerVisibility}
                onLayerVisibilityChange={setLayerVisibility}
              />
            </div>
            <div className="map-panel__map">
              <GisMap
                viewMode={viewMode}
                showHeatmap={showHeatmap}
                layerVisibility={layerVisibility}
              />
            </div>
          </Card>
        </Col>

        <Col xs={24} xl={7}>
          <div className="dashboard__side">
            <AreaStatsPanel areaStats={areaStats} />
            <AlertPanel alerts={alerts} />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
