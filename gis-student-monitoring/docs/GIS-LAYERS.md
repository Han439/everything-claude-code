# GIS Layers & Vector Model

Hệ thống thể hiện đầy đủ **Vector Model** (Point, Polyline, Polygon) bằng các
lớp ArcGIS tách biệt, bật/tắt độc lập từ thanh công cụ bản đồ.

| Lớp | Kiểu hình học | Nguồn dữ liệu | File dựng layer |
|---|---|---|---|
| **Student Layer** | `Point` | `students` (lng/lat) + log mới nhất | `renderStudents()` |
| **Area Layer** (Building/Khu vực) | `Polygon` | `positions` với `type='area'` | `renderAreas()` |
| **Road Layer** | `Polyline` | `positions` với `type='route'` | `renderRoads()` |
| **Device Layer** | `Point` | `properties` (đặt tại centroid khu vực) | `renderDevices()` |
| **Heatmap** | `Point` + HeatmapRenderer | student points (FeatureLayer) | `createHeatmapLayer()` |

> Tất cả ở trong `web/src/services/map/layers.ts`.

## 1. Student Layer (Point)

- Mỗi sinh viên là một `Point` (WGS84).
- **Màu theo trạng thái** (`config/map.config.ts → STATUS_CONFIG`):
  - 🟢 `on_campus` — trong khuôn viên
  - 🟠 `off_campus` — ngoài khuôn viên
  - ⚪ `inactive` — chưa có giao dịch
- Popup hiển thị: mã SV, lớp, khoa, trạng thái, **khu vực hiện tại** (suy ra
  bằng Point-in-Polygon), lần quét thẻ gần nhất (thời gian + vị trí).
- Vị trí "hiện tại" được làm giàu từ **log/giao dịch mới nhất** của thẻ sinh
  viên (xem `DATA-FLOW.md`).

## 2. Area Layer (Polygon)

- Toà nhà / khu vực campus: ĐH CNTT, Căn-tin, Thư viện, các toà A/B/C/E, sân
  bóng…
- `Polygon` được dựng từ cặp mảng `lngs[] / lats[]` của `PositionEntity`.
- Tô màu luân phiên theo `AREA_PALETTE`, popup hiển thị **số sinh viên đang ở
  trong khu vực** (kết quả Point-in-Polygon).

## 3. Road Layer (Polyline)

- Các đường nối khu vực ("Đường tới căn-tin", "Đường tới toà A"…).
- `Polyline` dựng từ `lngs[] / lats[]` của `position.type='route'`.
- Thể hiện **Connectivity topology** (xem `TOPOLOGY.md`).

## 4. Device Layer (Point)

- Thiết bị đầu đọc thẻ (`properties`), mỗi thiết bị gắn với một `positionId`.
- Đặt marker tại **centroid** của khu vực tương ứng.

## 5. Heatmap Layer

- ArcGIS `HeatmapRenderer` yêu cầu `FeatureLayer`, nên ta dựng một FeatureLayer
  client-side từ các điểm sinh viên (đã lọc theo filter).
- Bật/tắt bằng công tắc "Heatmap" → trực quan hoá **mật độ sinh viên**.

## 6. Bật/tắt & lọc

- `MapToolbar`: công tắc cho từng layer + 2D/3D + Heatmap.
- `MapFilters`: lọc theo **khoa / lớp / trạng thái** → student layer & heatmap &
  thống kê khu vực cập nhật đồng bộ qua `useAnalytics`.

## 7. Quản lý layer & vòng đời view

Mọi layer được add vào **`Map`** (không phải `view.graphics`). Nhờ vậy khi
`MapService.switchMode()` huỷ view 2D và dựng view 3D (hoặc ngược lại), toàn bộ
layer được giữ nguyên — nền tảng cho việc nâng cấp 3D (xem `ARCHITECTURE.md`).
