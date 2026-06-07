import React from "react";
import { Layout, Typography } from "antd";
import { ClockCircleOutlined } from "@ant-design/icons";
import moment from "moment";

const { Header: AntHeader } = Layout;

interface Props {
  title: string;
  subtitle?: string;
}

/** Top bar showing the current page title and a live clock. */
const Header: React.FC<Props> = ({ title, subtitle }) => {
  return (
    <AntHeader className="app-header">
      <div>
        <Typography.Title level={4} className="app-header__title">
          {title}
        </Typography.Title>
        {subtitle && (
          <Typography.Text type="secondary">{subtitle}</Typography.Text>
        )}
      </div>
      <div className="app-header__clock">
        <ClockCircleOutlined />
        <span>{moment().format("HH:mm · DD/MM/YYYY")}</span>
      </div>
    </AntHeader>
  );
};

export default Header;
