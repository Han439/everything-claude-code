import { Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components";
import { HomePage, ManagePage } from "./pages";
import "./App.scss";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "/manage": {
    title: "Quản lý dữ liệu",
    subtitle: "Sinh viên, lớp, thẻ, vị trí, thiết bị và giao dịch",
  },
  "/": {
    title: "Bảng điều khiển giám sát sinh viên",
    subtitle: "Theo dõi vị trí sinh viên theo thời gian gần thực trên nền GIS",
  },
};

function App() {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] ?? PAGE_META["/"];

  return (
    <AppLayout title={meta.title} subtitle={meta.subtitle}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/manage" element={<ManagePage />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
