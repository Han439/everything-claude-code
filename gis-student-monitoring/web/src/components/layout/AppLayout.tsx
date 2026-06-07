import React from "react";
import { Layout } from "antd";
import Sidebar from "./Sidebar";
import Header from "./Header";

const { Content } = Layout;

interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

/** Shell for every page: sidebar + header + scrollable content. */
const AppLayout: React.FC<Props> = ({ title, subtitle, children }) => {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar />
      <Layout>
        <Header title={title} subtitle={subtitle} />
        <Content className="app-content">{children}</Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
