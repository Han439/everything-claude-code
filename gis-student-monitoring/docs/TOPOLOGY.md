# Topology — Cách topology được áp dụng

Đồ án thể hiện hai quan hệ topology kinh điển trên dữ liệu campus: **Containment**
(chứa đựng) và **Connectivity** (kết nối), cùng nền tảng cho **Node–Arc** /
Network Analysis.

## 1. Containment (Vùng chứa đối tượng)

> "Sinh viên thuộc khu vực — Khu vực chứa sinh viên."

Có hai biểu hiện độc lập, củng cố lẫn nhau:

### 1.1 Topology hình học (Point-in-Polygon)
- Mỗi sinh viên là một `Point`; mỗi khu vực là một `Polygon`.
- Quan hệ "thuộc" được tính bằng **Point-in-Polygon** (ray-casting):
  - client: `services/map/analysis.ts → pointInPolygon()`
  - server: `core/spatial/geometry.ts → pointInPolygon()`
- Kết quả: `currentAreaId` của sinh viên + `studentCount` của khu vực.

### 1.2 Topology logic (qua giao dịch)
- `LogEntity (cardId, positionId)` ghi nhận thẻ được quét **tại** một vị trí.
- Chuỗi quan hệ:

```
Student ─1:1─ Card ─1:N─ Log ─N:1─ Position(area)
```

- Log mới nhất ⇒ khu vực sinh viên vừa hiện diện ⇒ một dạng "containment" theo
  thời gian (last-seen). Đây chính là dữ liệu thật để định vị, còn Point-in-
  Polygon là kiểm chứng hình học.

## 2. Connectivity (Kết nối giữa các khu vực)

> "Đường kết nối các khu vực."

- `PositionEntity` với `type='route'` là các `Polyline` ("Đường tới căn-tin",
  "Đường tới toà A"…) nối các khu vực `type='area'`.
- Trực quan hoá bằng **Road Layer**. Mỗi tuyến có điểm đầu/điểm cuối → cạnh của
  một đồ thị khuôn viên.

## 3. Mô hình Node–Arc (sẵn sàng cho Network Analysis)

Dữ liệu hiện có ánh xạ tự nhiên sang đồ thị:

| Thành phần đồ thị | Thực thể GIS |
|---|---|
| **Node** (đỉnh) | Centroid khu vực (`area`) / đầu–cuối tuyến đường |
| **Arc** (cạnh) | `route` polyline nối hai khu vực |
| **Trọng số** | Chiều dài tuyến (tính từ toạ độ) — mở rộng sau |

Nhờ đó có thể nâng cấp sang **Network Analysis** (đường đi ngắn nhất giữa hai
toà nhà, service area của một thiết bị) mà không đổi mô hình dữ liệu — chỉ cần
xây ma trận kề từ các `route` và `area`.

## 4. Sơ đồ quan hệ tổng hợp

```
        thuộc (PIP / log)              kết nối (route)
Student ───────────────▶ Area ◀────────────────────▶ Area
   │                       ▲                            ▲
   │ 1:1                   │ chứa thiết bị               │
  Card                  Device(Property)                 …
   │ 1:N
  Log ─── positionId ────▶ Position (area|route)
```
