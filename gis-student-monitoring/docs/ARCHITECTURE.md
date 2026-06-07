# Kiến trúc hệ thống — UIT GIS Student Monitoring

> Hệ thống quản lý & giám sát sinh viên theo thời gian gần thực trên nền GIS.
> Refactor từ đồ án gốc (React + ArcGIS + NestJS + PostgreSQL), **giữ nguyên
> kiến trúc tổng thể**, chỉ mở rộng và tổ chức lại.

## 1. Tổng quan

```
┌────────────────────────┐        HTTP/JSON        ┌──────────────────────────┐
│   Frontend (web)       │  ───────────────────▶   │   Backend (server)        │
│   React 19 + ArcGIS    │  ◀───────────────────   │   NestJS (clean arch)     │
│   antd + zustand       │                          │   TypeORM                 │
└────────────────────────┘                          └────────────┬─────────────┘
            │                                                     │
            │ ArcGIS JS API 4.x                                   │ SQL
            ▼                                                     ▼
   MapView (2D) / SceneView (3D)                         PostgreSQL (PostGIS-ready)
```

Không có service mới ngoài stack ban đầu — toàn bộ thay đổi là **refactor trên
source code hiện có**.

## 2. Cấu trúc thư mục

```
gis-student-monitoring/
├── web/      # React + ArcGIS frontend (admin dashboard)
├── server/   # NestJS + TypeORM backend (đổi tên từ "server2")
└── csvs/     # Dữ liệu mẫu để import (campus UIT thật)
```

### 2.1 Frontend (`web/src`)

| Thư mục | Vai trò |
|---|---|
| `config/map.config.ts` | Cấu hình bản đồ tập trung: tâm, zoom, basemap, bảng màu, id layer, màu theo trạng thái. |
| `services/map/MapService.ts` | **Lớp trừu tượng bản đồ** — bọc `Map` + view, hỗ trợ chuyển 2D↔3D. |
| `services/map/layers.ts` | Hàm dựng 4 lớp GIS + heatmap (Point/Polygon/Polyline). |
| `services/map/analysis.ts` | Phân tích không gian client-side: Point-in-Polygon, centroid, vị trí hiện tại, spatial query. |
| `services/*.service.ts` | Gọi REST API (axios) — có thêm `analytics.service.ts`. |
| `hooks/analytics.hook.ts` | Suy ra location/area-stats/overview/alerts từ store + áp filter. |
| `components/layout/` | `Sidebar`, `Header`, `AppLayout` (khung dashboard). |
| `components/dashboard/` | `StatCards`, `MapFilters`, `MapToolbar`, `AreaStatsPanel`, `AlertPanel`. |
| `components/map/GisMap.tsx` | Bản đồ trung tâm, điều phối `MapService` + layers. |
| `components/table/`, `modal/` | CRUD quản lý dữ liệu (giữ từ bản gốc). |
| `pages/home/HomePage.tsx` | Trang dashboard. |
| `pages/manage/ManagePage.tsx` | Trang quản lý dữ liệu (tabs CRUD). |
| `store/index.ts` | Zustand store: dữ liệu thô + filters + vùng đang chọn. |

### 2.2 Backend (`server/src`) — Clean Architecture

```
controllers/   (HTTP)        →  usecases/   (nghiệp vụ)  →  infrastructures/ (repo/TypeORM)
                                                          →  core/entities   (bảng DB)
core/dtos/      (hợp đồng dữ liệu)
core/spatial/   (geometry.ts: Point-in-Polygon, centroid — server-side)
```

Module mới thêm vào: **`analytics`** (controller + usecase) để tính toán không
gian phía server, dùng lại các repository sẵn có.

## 3. Mô hình dữ liệu (giữ nguyên entity)

| Entity | Ý nghĩa GIS | Trường chính |
|---|---|---|
| `StudentEntity` | Đối tượng **Point** (sinh viên) | `name, email, classId, lng, lat` |
| `ClassEntity` | Phân nhóm phi không gian (lớp) | `name, studentCount` |
| `CardEntity` | Thẻ sinh viên (1–1 với SV) | `studentId, expiredAt` |
| `PositionEntity` | **Polygon** (`type=area`) hoặc **Polyline** (`type=route`) | `type, name, lngs[], lats[]` |
| `LogEntity` | Giao dịch quẹt thẻ (lịch sử vị trí) | `cardId, positionId, time` |
| `PropertyEntity` | Thiết bị (đầu đọc) tại một vị trí | `name, positionId` |

Không entity nào bị thừa cho bài toán giám sát sinh viên nên **không xoá entity**;
thay vào đó tài liệu hoá rõ ánh xạ sang khái niệm GIS (xem `GIS-LAYERS.md`).
Mã chết duy nhất đã loại bỏ: các hàm `convert*` trong `utils` và component bản đồ
cũ (đa-view, có bug) — được thay bằng `services/map/layers.ts`.

## 4. Luồng dữ liệu — xem `DATA-FLOW.md`
## 5. Lớp GIS & Topology — xem `GIS-LAYERS.md` và `TOPOLOGY.md`
## 6. Phân tích không gian — xem `GIS-FEATURES.md`
