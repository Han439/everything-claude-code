# Các chức năng GIS được triển khai

Bảng đối chiếu nhanh với tiêu chí chấm điểm môn GIS.

| Khái niệm GIS | Triển khai | Vị trí code |
|---|---|---|
| **Vector Model — Point** | Student layer, Device layer | `services/map/layers.ts` |
| **Vector Model — Polyline** | Road layer | `renderRoads()` |
| **Vector Model — Polygon** | Area/Building layer | `renderAreas()` |
| **Topology — Containment** | Point-in-Polygon + log mới nhất | `analysis.ts`, `geometry.ts` |
| **Topology — Connectivity** | Route polylines nối khu vực | `renderRoads()`, `TOPOLOGY.md` |
| **Spatial Analysis — Point-in-Polygon** | xác định SV thuộc khu vực nào | `pointInPolygon()` |
| **Spatial Analysis — Spatial Query** | tìm SV trong một khu vực | `studentsInArea()`, AreaStatsPanel |
| **Spatial Analysis — Heatmap** | mật độ sinh viên | `createHeatmapLayer()` |
| **Thống kê theo khu vực** | đếm SV/thiết bị mỗi vùng | `computeAreaStats()`, AreaStatsPanel |
| **2D/3D ready** | MapView ↔ SceneView | `MapService.ts` |
| **Network Analysis ready** | mô hình Node–Arc | `TOPOLOGY.md §3` |

---

## 1. Point-in-Polygon (xác định sinh viên ở khu vực nào)

Thuật toán ray-casting (even-odd rule), chạy cả client lẫn server với cùng logic.

```ts
pointInPolygon({ lng, lat }, area.lngs, area.lats) // → boolean
```

- Gán `currentAreaId` / `currentAreaName` cho từng sinh viên (hiển thị trong
  popup và dùng cho thống kê).
- Phân loại `on_campus` / `off_campus` dựa trên polygon ranh giới khuôn viên.

## 2. Spatial Query (tìm sinh viên trong một khu vực)

- Người dùng click một khu vực ở **AreaStatsPanel** (hoặc chọn vùng) →
  `studentsInArea(locations, area)` trả về danh sách sinh viên có toạ độ nằm
  trong polygon đó.
- Bản đồ **highlight** polygon được chọn và `view.goTo()` phóng tới vùng.

## 3. Heatmap (mật độ sinh viên)

- Công tắc "Heatmap" tạo `FeatureLayer` + `HeatmapRenderer` từ các điểm sinh
  viên đang hiển thị (đã áp filter).
- Color stops từ xanh → vàng → đỏ theo mật độ.

## 4. Thống kê số lượng sinh viên theo khu vực

- `computeAreaStats()` đếm sinh viên (qua Point-in-Polygon) và thiết bị cho từng
  khu vực.
- Hiển thị ở **AreaStatsPanel** (sắp xếp giảm dần) và trong popup polygon.
- Tổng hợp toàn cục ở **StatCards** (`computeOverview()`): tổng SV, trong/ngoài
  khuôn viên, số khu vực, thiết bị, thẻ hết hạn.

## 5. Lọc đa tiêu chí (khoa / lớp / trạng thái)

- `MapFilters` ghi vào store; `useAnalytics` áp filter trước khi vẽ.
- Khoa (khoa) suy ra từ tên lớp (vd `CN1 → CN`) — `facultyFromClassName()`.

## 6. Chuyển 2D ↔ 3D

- `MapToolbar` đổi `viewMode`; `MapService.switchMode()` huỷ view hiện tại và
  dựng `MapView`/`SceneView` mới **trên cùng `Map`**, giữ nguyên layer & camera.
- Chưa cần dữ liệu độ cao ở giai đoạn này (đúng yêu cầu); SceneView dùng basemap
  `hybrid` để có cảm giác 3D ngay.

## 7. Demo gợi ý (cho buổi chấm)

1. Mở dashboard → xem StatCards + bản đồ trung tâm với 4 layer.
2. Tắt/bật từng layer để thấy Point/Polyline/Polygon riêng biệt.
3. Bật **Heatmap** → mật độ sinh viên.
4. Lọc theo **lớp** hoặc **trạng thái** → student layer + thống kê đổi theo.
5. Click một **khu vực** ở panel phải → highlight + đếm SV trong vùng (spatial
   query + Point-in-Polygon).
6. Click một **điểm sinh viên** → popup hiện khu vực hiện tại + lần quét gần nhất.
7. Bấm **3D** → cùng dữ liệu hiển thị trên SceneView.
