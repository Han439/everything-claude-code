import React from "react";
import { Layout, Menu } from "antd";
import {
  DashboardOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

const { Sider } = Layout;

/** Left navigation rail for the admin dashboard. */
const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selected = location.pathname.startsWith("/manage")
    ? "manage"
    : "dashboard";

  return (
    <Sider
      breakpoint="lg"
      collapsedWidth="0"
      width={232}
      style={{ background: "#0f172a" }}
    >
      <div className="app-brand">
        <EnvironmentOutlined className="app-brand__icon" />
        <span className="app-brand__text">UIT GIS Monitor</span>
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selected]}
        style={{ background: "transparent", borderInlineEnd: "none" }}
        onClick={({ key }) =>
          navigate(key === "dashboard" ? "/" : `/${key}`)
        }
        items={[
          {
            key: "dashboard",
            icon: <DashboardOutlined />,
            label: "Bảng điều khiển",
          },
          {
            key: "manage",
            icon: <DatabaseOutlined />,
            label: "Quản lý dữ liệu",
          },
        ]}
      />
    </Sider>
  );
};

export default Sidebar;
