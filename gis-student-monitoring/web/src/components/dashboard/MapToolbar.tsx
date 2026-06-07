import React from "react";
import { Segmented, Space, Switch, Tooltip } from "antd";
import { FireOutlined } from "@ant-design/icons";
import { ViewMode } from "../../services/map/MapService";
import { LayerVisibility } from "../map/GisMap";

interface Props {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  showHeatmap: boolean;
  onHeatmapChange: (show: boolean) => void;
  layerVisibility: LayerVisibility;
  onLayerVisibilityChange: (v: LayerVisibility) => void;
}

const LAYER_LABELS: { key: keyof LayerVisibility; label: string }[] = [
  { key: "student", label: "Sinh viên" },
  { key: "area", label: "Khu vực" },
  { key: "road", label: "Đường" },
  { key: "device", label: "Thiết bị" },
];

/** Map controls: 2D/3D switch, per-layer visibility, and the heatmap toggle. */
const MapToolbar: React.FC<Props> = ({
  viewMode,
  onViewModeChange,
  showHeatmap,
  onHeatmapChange,
  layerVisibility,
  onLayerVisibilityChange,
}) => {
  return (
    <div className="map-toolbar">
      <Segmented
        value={viewMode}
        onChange={(v) => onViewModeChange(v as ViewMode)}
        options={[
          { label: "2D", value: "2d" },
          { label: "3D", value: "3d" },
        ]}
      />

      <Space size={4} wrap className="map-toolbar__layers">
        {LAYER_LABELS.map(({ key, label }) => (
          <label key={key} className="map-toolbar__layer">
            <Switch
              size="small"
              checked={layerVisibility[key]}
              onChange={(checked) =>
                onLayerVisibilityChange({
                  ...layerVisibility,
                  [key]: checked,
                })
              }
            />
            <span>{label}</span>
          </label>
        ))}
      </Space>

      <Tooltip title="Bản đồ nhiệt mật độ sinh viên">
        <label className="map-toolbar__layer">
          <Switch
            size="small"
            checked={showHeatmap}
            onChange={onHeatmapChange}
          />
          <FireOutlined /> <span>Heatmap</span>
        </label>
      </Tooltip>
    </div>
  );
};

export default MapToolbar;
