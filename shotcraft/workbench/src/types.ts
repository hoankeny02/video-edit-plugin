/** Mô hình dữ liệu dự án: Project → Track → Clip. Mọi đại lượng thời gian tính theo khung của timeline (mặc định 30fps). */

export interface ClipData {
  id: string;
  cardId: string;
  /** Điểm bắt đầu trên timeline (khung) */
  start: number;
  /** Độ dài chiếm trên timeline (khung) — có thể ngắn hơn / dài hơn thời lượng gốc của thẻ (cắt / đóng băng kéo dài) */
  duration: number;
  /** Điểm cắt đầu: bắt đầu phát từ khung thứ mấy của tài nguyên thẻ (khung nguồn), điều khiển thời điểm vào của chuyển động */
  inOffset: number;
  /** Hệ số đổi tốc độ: mỗi 1 khung timeline đi qua, thời gian nguồn tiến speed khung */
  speed: number;
  /** Độ mờ lớp 0–1 */
  opacity: number;
  /** Tỉ lệ co giãn cả lớp */
  scale: number;
  /** Dịch chuyển lớp (px, hệ toạ độ composition) */
  x: number;
  y: number;
  /** Ghi đè thuộc tính riêng của thẻ (giá trị mặc định lấy từ schema của thẻ) */
  props: Record<string, unknown>;
  /** Nhãn tuỳ chỉnh hiện trên track thời gian (mặc định hiện tên thẻ) — cảnh / SFX khi nhập video thành phẩm dùng nó để ghi chú */
  label?: string;
}

export interface TrackData {
  id: string;
  name: string;
  hidden?: boolean;
  clips: ClipData[];
}

export interface ProjectData {
  /** Visual preset; absent means the manifest's default, preserving older JSON. */
  themeId?: string;
  themeColors?: Record<string, string>;
  name: string;
  fps: number;
  width: number;
  height: number;
  /** Màu nền sân khấu (background của AbsoluteFill trong dự án video thành phẩm; mặc định gần đen) */
  background?: string;
  /** Nhập từ danh sách video thành phẩm nào (name + total của danh sách) — `?import=project` dùng nó để xét có cần nhập lại không */
  source?: string;
  tracks: TrackData[];
}

let seq = 0;
export const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Khung kết thúc chính xác của nội dung (clip muộn nhất kết thúc; dùng khi xuất video thành phẩm, không kèm dư) */
export const projectEndFrame = (project: ProjectData): number => {
  let end = 0;
  for (const t of project.tracks)
    for (const c of t.clips) end = Math.max(end, c.start + c.duration);
  return end;
};

/** Tổng thời lượng dự án (khung): clip muộn nhất kết thúc + dư 1s, tối thiểu 5s (dùng cho xem trước khi chỉnh sửa; quy đổi theo fps dự án) */
export const projectDuration = (project: ProjectData): number =>
  Math.max(5 * project.fps, projectEndFrame(project) + project.fps);
