import React from "react";
import { Badge, Card, Empty, List, Tag } from "antd";
import { AimOutlined, DeploymentUnitOutlined } from "@ant-design/icons";
import { IAreaStat } from "../../interfaces";
import { useStore } from "../../store";

interface Props {
  areaStats: IAreaStat[];
}

/**
 * Per-area student counts (the spatial "statistics by region"). Clicking a row
 * runs the spatial query on the map: it highlights the area and zooms to it.
 */
const AreaStatsPanel: React.FC<Props> = ({ areaStats }) => {
  const { selectedAreaId, setSelectedAreaId } = useStore();
  const sorted = [...areaStats].sort((a, b) => b.studentCount - a.studentCount);

  return (
    <Card
      className="panel"
      title={
        <span>
          <AimOutlined /> Thống kê theo khu vực
        </span>
      }
      size="small"
    >
      {sorted.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <List
          size="small"
          dataSource={sorted}
          renderItem={(area) => {
            const active = area.areaId === selectedAreaId;
            return (
              <List.Item
                className={`area-row ${active ? "area-row--active" : ""}`}
                onClick={() =>
                  setSelectedAreaId(active ? null : area.areaId)
                }
              >
                <span className="area-row__name">{area.areaName}</span>
                <span className="area-row__meta">
                  <Tag icon={<DeploymentUnitOutlined />} color="geekblue">
                    {area.deviceCount}
                  </Tag>
                  <Badge
                    count={area.studentCount}
                    showZero
                    overflowCount={999}
                    color="#2563eb"
                  />
                </span>
              </List.Item>
            );
          }}
        />
      )}
    </Card>
  );
};

export default AreaStatsPanel;
