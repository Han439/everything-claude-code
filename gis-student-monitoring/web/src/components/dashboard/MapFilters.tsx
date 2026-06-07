import React from "react";
import { Button, Select, Space } from "antd";
import { FilterOutlined, ReloadOutlined } from "@ant-design/icons";
import { useStore } from "../../store";
import { useAnalytics } from "../../hooks";
import { STATUS_CONFIG } from "../../config/map.config";
import { StudentStatus } from "../../interfaces";

/** Filter bar for the student layer: khoa (faculty), lớp (class), trạng thái. */
const MapFilters: React.FC = () => {
  const { classes, filters, setFilters, resetFilters } = useStore();
  const { faculties } = useAnalytics();

  const classOptions = classes
    .filter((c) => !filters.faculty || c.name.startsWith(filters.faculty))
    .map((c) => ({ label: c.name, value: c.id }));

  return (
    <Space wrap className="map-filters">
      <FilterOutlined />
      <Select
        allowClear
        placeholder="Khoa"
        style={{ minWidth: 140 }}
        value={filters.faculty ?? undefined}
        onChange={(v) => setFilters({ faculty: v ?? null, classId: null })}
        options={faculties.map((f) => ({ label: f, value: f }))}
      />
      <Select
        allowClear
        placeholder="Lớp"
        style={{ minWidth: 140 }}
        value={filters.classId ?? undefined}
        onChange={(v) => setFilters({ classId: v ?? null })}
        options={classOptions}
      />
      <Select
        allowClear
        placeholder="Trạng thái"
        style={{ minWidth: 170 }}
        value={filters.status ?? undefined}
        onChange={(v) => setFilters({ status: (v as StudentStatus) ?? null })}
        options={(Object.keys(STATUS_CONFIG) as StudentStatus[]).map((s) => ({
          label: STATUS_CONFIG[s].label,
          value: s,
        }))}
      />
      <Button icon={<ReloadOutlined />} onClick={resetFilters}>
        Đặt lại
      </Button>
    </Space>
  );
};

export default MapFilters;
