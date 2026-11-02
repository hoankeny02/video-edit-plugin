import type React from "react";

/** Mô tả điều khiển của bảng thuộc tính — thẻ dùng nó để khai báo mình có những thuộc tính chỉnh được nào */
export type PropField =
  | { type: "text"; key: string; label: string; default: string }
  | { type: "textarea"; key: string; label: string; default: string }
  | {
      type: "number";
      key: string;
      label: string;
      default: number;
      min?: number;
      max?: number;
      step?: number;
      /** Đơn vị hiển thị, như "s" / "px" */
      unit?: string;
    }
  | {
      type: "slider";
      key: string;
      label: string;
      default: number;
      min: number;
      max: number;
      step: number;
      unit?: string;
    }
  | { type: "color"; key: string; label: string; default: string }
  | {
      type: "select";
      key: string;
      label: string;
      default: string;
      options: { value: string; label: string }[];
    }
  | { type: "boolean"; key: string; label: string; default: boolean };

export interface CardDef {
  themeKey?: string;
  id: string;
  /** Tên: nguyên văn trong thẻ / danh sách, khi bảng hiển thị được i18n.tx dịch theo ngôn ngữ giao diện */
  name: string;
  /** Tên tiếng Anh: thẻ demo do gen-index sinh; không có thì tầng hiển thị tra từ điển i18n */
  nameEn?: string;
  category: string;
  /** "audio"/"video": thẻ media — không bọc TimeRemap (Freeze sẽ chặn đứng phát gốc),
   *  cắt đầu / đổi tốc độ truyền qua props, do trimBefore/playbackRate trong thẻ thực hiện;
   *  video giữ lớp bọc layer (độ mờ / co giãn / dịch chuyển), audio không có hình */
  kind?: "visual" | "audio" | "video";
  /** Thời lượng gốc của thẻ (khung, tính theo sourceFps) — thời lượng mặc định của clip mới */
  durationInFrames: number;
  /** Fps biên soạn của thẻ: durationInFrames và nhịp thời gian trong thẻ đều tính theo nó. Mặc định CARD_FPS (demo / thẻ gốc);
   *  thẻ đơn vị thành phẩm = fps của danh sách video thành phẩm */
  sourceFps?: number;
  /** Ngữ nghĩa thời gian (mặc định "frames"):
   *  - "frames": component biên soạn từng khung theo sourceFps, khi fps dự án khác thì quy đổi độ dài clip và đổi tốc độ ngược lại, tốc độ phát không đổi
   *  - "realtime": media (video / âm thanh / ảnh tĩnh) chạy theo đồng hồ thật, durationInFrames chỉ là độ dài mặc định theo chuẩn 30fps,
   *    quy đổi thời lượng, không đổi tốc độ (inOffset / speed chính là trimBefore / playbackRate) */
  timing?: "frames" | "realtime";
  /** Canvas thiết kế của thẻ (mặc định 1920×1080; xem trước ở thư viện / Studio dựng composition theo nó) */
  width?: number;
  height?: number;
  component: React.ComponentType<Record<string, unknown>>;
  schema: PropField[];
  /** Thẻ màu của thư viện tài nguyên */
  accent?: string;
  /** Chèn thời lượng nguồn của clip (khung) vào prop này — component thành phẩm dùng `duration`/`dur` để tính mờ dần khi ra,
   *  khi clip kéo dài / cắt ngắn thì mờ dần dời theo, thay vì đóng băng ở thời lượng gốc */
  durationProp?: string;
  /** Video xem trước của thư viện tài nguyên (đường dẫn dưới public/; mặc định dùng Player lặp thời gian thực) */
  preview?: string;
  /** Mô tả một câu (tooltip của thư viện tài nguyên) */
  summary?: string;
  /** Mô tả một câu bằng tiếng Anh (do gen-index sinh cho thẻ demo) */
  summaryEn?: string;
}

/** Thư viện thẻ (demo / thẻ gốc) thống nhất biên soạn theo 30fps: durationInFrames và nhịp bên trong đều lấy nó làm chuẩn.
 *  Khi fps dự án khác, store.addClip quy đổi độ dài clip theo clipDefaultsFor và đổi tốc độ ngược lại, tốc độ phát không đổi */
export const CARD_FPS = 30;

/** Fps biên soạn của thẻ (mặc định CARD_FPS) */
export const cardFps = (card: CardDef) => card.sourceFps ?? CARD_FPS;

/** Độ dài nguồn của thẻ ở fps dự án (khung): thẻ realtime đổi độ dài mặc định theo chuẩn 30fps thành số khung của dự án;
 *  khung nguồn của thẻ frames chính là khung của nó (đổi tốc độ biểu đạt bằng speed) */
export const sourceLength = (card: CardDef, projectFps: number) =>
  card.timing === "realtime"
    ? Math.max(2, Math.round((card.durationInFrames * projectFps) / cardFps(card)))
    : card.durationInFrames;

/** Đơn vị đo của clip.inOffset: điểm cắt đầu của thẻ frames là **khung nguồn của thẻ** (Freeze frame = inOffset + f×speed,
 *  kéo trái trên timeline / tách cũng quy đổi theo speed ra khung nguồn), điểm cắt đầu của thẻ media realtime chính là trimBefore (khung dự án).
 *  Khi bảng thuộc tính / huy hiệu timeline đổi sang giây thì phải chia cho fps này, nếu không khi fps thẻ ≠ fps dự án thì cả hiển thị lẫn nhập liệu đều sai */
export const inOffsetFps = (card: CardDef | undefined, projectFps: number) =>
  !card || card.timing === "realtime" ? projectFps : cardFps(card);

/** Thời lượng / tốc độ mặc định của clip mới: `sourceFrames` (mặc định là thời lượng gốc của thẻ) tính theo fps thẻ.
 *  Thẻ frames: thời lượng × (fps dự án / fps thẻ), speed = fps thẻ / fps dự án, nhịp đồng hồ thật của animation từng khung trong thẻ không đổi
 *  (lưu ý Freeze không đổi useVideoConfig().fps, nếu trong thẻ dùng spring({fps}) v.v. tính thời gian theo giây thì nhịp vẫn lệch theo fps dự án,
 *  bảng thuộc tính sẽ nhắc); thẻ realtime: quy đổi thời lượng, speed luôn bằng 1 */
export const clipDefaultsFor = (card: CardDef, projectFps: number, sourceFrames = card.durationInFrames) => {
  const scale = projectFps / cardFps(card);
  const realtime = card.timing === "realtime";
  return {
    duration: Math.max(2, Math.round(sourceFrames * scale)),
    speed: realtime || scale === 1 ? 1 : 1 / scale,
  };
};

export const defaultsOf = (card: CardDef): Record<string, unknown> =>
  Object.fromEntries(card.schema.map((f) => [f.key, f.default]));

export const cardSize = (card: CardDef) => ({
  width: card.width ?? 1920,
  height: card.height ?? 1080,
});
