# UIT GIS Student Monitoring

Hệ thống **quản lý & giám sát sinh viên theo thời gian gần thực** trên nền GIS,
refactor từ đồ án gốc (React + ArcGIS + NestJS + PostgreSQL). Giao diện
**admin dashboard** với bản đồ là thành phần trung tâm, thể hiện rõ các khái
niệm GIS: Vector Model, Topology và Spatial Analysis.

> Đây là bản refactor **trên source code hiện có** — giữ nguyên kiến trúc
> tổng thể và coding style, chỉ tổ chức lại + mở rộng.

## Tính năng chính

- 🗺️ Bản đồ trung tâm với **4 lớp GIS** bật/tắt độc lập: Student (Point),
  Area/Building (Polygon), Road (Polyline), Device (Point), cùng **Heatmap**.
- 📍 **Vị trí hiện tại của từng sinh viên** suy ra từ giao dịch/log mới nhất,
  popup thông tin chi tiết.
- 🔎 **Point-in-Polygon**, **Spatial Query** (tìm SV trong khu vực), **thống kê
  theo khu vực**.
- 🎛️ Lọc theo **khoa / lớp / trạng thái**; dashboard cards + panel cảnh báo.
- 🧭 Kiến trúc **MapService** tách riêng, chuyển **2D ↔ 3D** (MapView/SceneView)
  một nút bấm.

## Cấu trúc

```
gis-student-monitoring/
├── web/      # React 19 + ArcGIS 4.x + antd + zustand
├── server/   # NestJS + TypeORM (clean architecture)
├── csvs/     # Dữ liệu mẫu campus UIT
└── docs/     # Tài liệu kiến trúc & GIS
```

## Chạy thử

### 1. Database
```bash
cd server
cp .env.example .env
npm install
npm run compose            # postgres qua docker-compose
npm run migration:run      # tạo bảng
npm run start:dev          # API tại http://localhost:5555
```

### 2. Frontend
```bash
cd web
cp .env.example .env       # REACT_APP_API_URL=http://localhost:5555
npm install
npm start                  # http://localhost:3000
```

### 3. Nạp dữ liệu mẫu
Vào tab **Quản lý dữ liệu**, dùng nút Upload CSV theo thứ tự:
`vitri → sv → the → thietbi → giaodich` (xem `docs/DATA-FLOW.md`).

## Tài liệu

| File | Nội dung |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Kiến trúc hệ thống, cấu trúc thư mục, mô hình dữ liệu |
| [docs/GIS-LAYERS.md](docs/GIS-LAYERS.md) | Các lớp GIS & Vector Model |
| [docs/DATA-FLOW.md](docs/DATA-FLOW.md) | Luồng dữ liệu (import → store → map) |
| [docs/TOPOLOGY.md](docs/TOPOLOGY.md) | Containment, Connectivity, Node–Arc |
| [docs/GIS-FEATURES.md](docs/GIS-FEATURES.md) | Spatial analysis & kịch bản demo |

## API mới (backend analytics)

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/analytics/locations` | Vị trí hiện tại của mọi sinh viên (từ log mới nhất + PIP) |
| GET | `/analytics/area-stats` | Số SV/thiết bị theo từng khu vực |
| GET | `/analytics/overview` | Số liệu tổng hợp cho dashboard cards |

## Tech stack

React 19 · @arcgis/core 4.x · Ant Design 5 · Zustand · NestJS 10 · TypeORM ·
PostgreSQL.
