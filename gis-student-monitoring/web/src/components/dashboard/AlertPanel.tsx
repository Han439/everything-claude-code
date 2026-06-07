import React from "react";
import { Card, Empty, List, Tag } from "antd";
import { BellOutlined } from "@ant-design/icons";
import moment from "moment";
import { Alert } from "../../hooks/analytics.hook";

interface Props {
  alerts: Alert[];
}

const TYPE_TAG: Record<Alert["type"], { color: string; label: string }> = {
  off_campus: { color: "orange", label: "Ngoài khuôn viên" },
  expired_card: { color: "red", label: "Thẻ hết hạn" },
  inactive: { color: "default", label: "Không hoạt động" },
};

/** Live list of warnings derived from the spatial analysis. */
const AlertPanel: React.FC<Props> = ({ alerts }) => {
  return (
    <Card
      className="panel"
      size="small"
      title={
        <span>
          <BellOutlined /> Cảnh báo{" "}
          {alerts.length > 0 && <Tag color="red">{alerts.length}</Tag>}
        </span>
      }
    >
      {alerts.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Không có cảnh báo"
        />
      ) : (
        <List
          size="small"
          dataSource={alerts.slice(0, 50)}
          renderItem={(alert) => (
            <List.Item>
              <List.Item.Meta
                title={alert.message}
                description={
                  alert.time
                    ? moment(alert.time).format("HH:mm DD/MM/YYYY")
                    : "—"
                }
              />
              <Tag color={TYPE_TAG[alert.type].color}>
                {TYPE_TAG[alert.type].label}
              </Tag>
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default AlertPanel;
