import type { CardDef } from "./types";
import { DEMO_MODULES } from "./demo-index";
import { DEMO_CATEGORIES, DEMO_META } from "./demoMeta";

/** Thư viện chuyển động của thẻ cảnh quay: demos/<loại>/<thẻ>/<Stem>.tsx được nối vào toàn bộ (scripts/gen-index.mjs sinh chỉ mục tĩnh).
 *  Điều kiện nối cùng chuẩn với assets/scripts/smoke-render-demos.py: tệp đồng thời export `<Stem>: React.FC`
 *  và hằng thời lượng `*_DURATION` / `*_DUR`. Demo được điều khiển bằng hằng số ở đầu tệp, không nhận props, nên schema rỗng —
 *  sau khi lên track thì cắt / đổi tốc độ / đóng băng / biến đổi lớp được; muốn chỉnh từng thuộc tính thì đưa hằng CONFIG thành props + schema
 *  (mẫu xem references/workbench.md).
 *  Các thẻ dòng motion-lab (DesignStage + useT) chuẩn hoá thời gian theo độ dài Sequence: kéo dài clip = animation chậm lại;
 *  các thẻ còn lại chạy theo khung tuyệt đối: clip vượt thời lượng gốc thì khung cuối đóng băng. */
export const DEMO_CARDS: CardDef[] = DEMO_MODULES.map((m) => {
  const meta = DEMO_META[m.stem];
  return {
    id: `demo:${m.stem}`,
    name: meta?.name ?? m.stem,
    nameEn: meta?.nameEn ?? m.stem,
    category: meta?.category ?? "Thư viện chuyển động",
    durationInFrames: Math.max(2, Math.round(m.duration)),
    component: m.component,
    schema: [],
    accent: "#c58a2a",
    preview: meta?.preview ? `cardpreviews/${meta.preview}` : undefined,
    summary: meta?.summary,
    summaryEn: meta?.summaryEn,
  };
});

export { DEMO_CATEGORIES };
