import React from "react";
import { Card, Col, Row, Statistic } from "antd";
import {
  TeamOutlined,
  EnvironmentOutlined,
  WarningOutlined,
  BorderOuterOutlined,
  DeploymentUnitOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { IAnalyticsOverview } from "../../interfaces";

interface Props {
  overview: IAnalyticsOverview;
}

/** Top row of KPI cards summarising the live state of the campus. */
const StatCards: React.FC<Props> = ({ overview }) => {
  const cards = [
    {
      title: "Tổng sinh viên",
      value: overview.totalStudents,
      icon: <TeamOutlined />,
      color: "#2563eb",
    },
    {
      title: "Trong khuôn viên",
      value: overview.onCampus,
      icon: <EnvironmentOutlined />,
      color: "#16a34a",
    },
    {
      title: "Ngoài khuôn viên",
      value: overview.offCampus,
      icon: <WarningOutlined />,
      color: "#f97316",
    },
    {
      title: "Khu vực (Polygon)",
      value: overview.totalAreas,
      icon: <BorderOuterOutlined />,
      color: "#7c3aed",
    },
    {
      title: "Thiết bị (Point)",
      value: overview.totalDevices,
      icon: <DeploymentUnitOutlined />,
      color: "#0891b2",
    },
    {
      title: "Thẻ hết hạn",
      value: overview.expiredCards,
      icon: <IdcardOutlined />,
      color: "#dc2626",
    },
  ];

  return (
    <Row gutter={[16, 16]}>
      {cards.map((c) => (
        <Col xs={12} sm={12} md={8} lg={4} key={c.title}>
          <Card className="stat-card" bordered={false}>
            <div className="stat-card__icon" style={{ color: c.color }}>
              {c.icon}
            </div>
            <Statistic title={c.title} value={c.value} />
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default StatCards;
