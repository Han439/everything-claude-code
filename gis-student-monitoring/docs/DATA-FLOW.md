# Luồng dữ liệu (Data Flow)

## 1. Import dữ liệu (seed)

```
csvs/*.csv ──(antd Upload)──▶ POST /csv/upload/:type ──▶ CsvService ──▶ *UseCase.createBatch ──▶ PostgreSQL
```

Thứ tự import khuyến nghị (do phụ thuộc khoá ngoại logic):
`vitri (positions) → sv (students+class) → the (cards) → thietbi (properties) → giaodich (logs)`

## 2. Tải dữ liệu lên dashboard

```
HomePage useEffect
   ├─ useGetStudents()   → GET /students    → store.students
   ├─ useGetClasses()    → GET /class       → store.classes
   ├─ useGetCards()      → GET /cards       → store.cards
   ├─ useGetLogs()       → GET /logs        → store.logs
   ├─ useGetPositions()  → GET /positions   → store.positions
   └─ useGetProperties() → GET /property    → store.properties
```

Tất cả lưu vào **Zustand store** (`store/index.ts`).

## 3. Suy ra "vị trí hiện tại" của sinh viên

Đây là phần cốt lõi của yêu cầu "xác định vị trí từ giao dịch/log mới nhất".

```
useAnalytics()
   └─ computeStudentLocations(students, classes, cards, logs, positions)
        1. cardByStudentId:  student.id  → card
        2. latestLogByCardId: với mỗi card, chọn log có time lớn nhất
        3. lastPosition = positions[ latestLog.positionId ]   (nơi quét thẻ gần nhất)
        4. point = (student.lng, student.lat)
        5. currentArea = area mà Point-in-Polygon(point) = true   (containment)
        6. status:
             - không có log            → inactive
             - PIP(point, campus)=true → on_campus
             - ngược lại               → off_campus
        7. cardStatus: expiredAt ≥ now ? valid : expired
```

Kết quả `IStudentLocation[]` được:
- lọc theo **filters** (khoa/lớp/trạng thái),
- đưa xuống `GisMap` để vẽ student layer + heatmap,
- tổng hợp thành `areaStats`, `overview`, `alerts`.

## 4. Render bản đồ (reactive)

```
store/filters thay đổi
   → useAnalytics (useMemo) tính lại locations/areaStats
      → GisMap useEffect → renderStudents()/renderAreas()/createHeatmapLayer()
         → ArcGIS Map cập nhật
```

`MapService` giữ `Map` + `view`; React chỉ truyền props (viewMode, heatmap,
layer visibility, selectedAreaId) và để service điều khiển vòng đời view.

## 5. Tương tác spatial query

```
Click một dòng trong AreaStatsPanel
   → store.setSelectedAreaId(id)
      → GisMap useEffect: highlight polygon + view.goTo(area)
   → (đồng thời) studentsInArea() lọc sinh viên trong vùng (analysis.ts)
```

## 6. Phía server (song song / cho dataset lớn)

```
GET /analytics/locations   → AnalyticsUseCase.getStudentLocations()
GET /analytics/area-stats  → AnalyticsUseCase.getAreaStats()
GET /analytics/overview    → AnalyticsUseCase.getOverview()
```

Backend dùng **cùng thuật toán** Point-in-Polygon (`core/spatial/geometry.ts`)
nên kết quả nhất quán với client. Dashboard mặc định tính client-side để demo
chạy độc lập; `analyticsService` sẵn sàng khi cần chuyển tải sang server.
