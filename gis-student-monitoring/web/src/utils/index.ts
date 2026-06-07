import { UploadProps } from "antd";
import { NotificationInstance } from "antd/es/notification/interface";

/**
 * Build the antd Upload props for CSV import in the manage tables.
 *
 * (The legacy `convert*` data-shaping helpers were removed: the map now renders
 * straight from the typed interfaces via the GIS layer builders in
 * `services/map/layers.ts`.)
 */
export const getUploadProps = (
  type: string,
  notificationApi: NotificationInstance,
  callbackFn?: () => void,
) => {
  const uploadProps: UploadProps = {
    name: "file",
    action: `${process.env.REACT_APP_API_URL}/csv/upload/${type}`,
    headers: {
      authorization: "authorization-text",
    },
    onChange(info) {
      if (info.file.status !== "uploading") {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === "error") {
        notificationApi.error({
          message: "Lỗi",
          description: "Tải lên thất bại",
        });
      } else {
        callbackFn?.();
      }
    },
  };

  return uploadProps;
};
