import type React from "react";
import type { CardDef } from "./types";
import type { ManifestUnit, WorkbenchManifest } from "./manifest";
import { UNIT_KINDS, groupUnits, unitsOf } from "./manifest";
import { WORKBENCH as RAW } from "@proj/workbench";
export { unitsOf } from "./manifest";
export type { UnitKind } from "./manifest";

/** Danh sách của dự án video thành phẩm đã liên kết (null khi chưa liên kết / dự án không viết workbench.ts) */
export const MANIFEST: WorkbenchManifest | null = (RAW ?? null) as WorkbenchManifest | null;

const KIND_LABEL = { shot: "Cảnh", transition: "Chuyển cảnh", caption: "Phụ đề", overlay: "Lớp phủ" } as const;
const KIND_ACCENT: Record<keyof typeof KIND_LABEL, string> = {
  shot: "#4c9aff",
  transition: "#f7c948",
  caption: "#34c759",
  overlay: "#8e8e93",
};

/** Thẻ đơn vị thành phẩm + id thẻ ứng với mỗi đơn vị (cho trình nhập dùng). Việc gom nhóm đến từ manifest.groupUnits —
 *  cùng một cấu trúc với băm nội dung, bảo đảm "bản lưu chưa hết hạn" tương đương "cardId trong bản lưu vẫn trỏ tới cùng một nhóm đơn vị" */
const build = (m: WorkbenchManifest | null) => {
  const cards: CardDef[] = [];
  const cardIdOfUnit = m ? groupUnits(m) : new Map<ManifestUnit, string>();
  if (!m) return { cards, cardIdOfUnit };
  for (const kind of UNIT_KINDS) {
    const byCard = new Map<string, ManifestUnit[]>();
    for (const u of unitsOf(m, kind)) {
      const id = cardIdOfUnit.get(u)!;
      const g = byCard.get(id);
      if (g) g.push(u);
      else byCard.set(id, [u]);
    }
    for (const [id, units] of byCard) {
      const first = units[0];
      const name =
        units.find((u) => u.cardName)?.cardName ??
        (units.length > 1 ? `${KIND_LABEL[kind]} · ${componentName(first.component)}` : (first.label ?? first.id));
      cards.push({
        id,
        name,
        category: "Đơn vị thành phẩm",
        durationInFrames: Math.max(2, first.duration),
        // Đơn vị thành phẩm được biên theo fps của chính video thành phẩm (không phải 30fps của thư viện thẻ)
        sourceFps: m.fps,
        width: m.width,
        height: m.height,
        component: first.component,
        themeKey: first.themeKey,
        schema: first.schema ?? [],
        durationProp: first.durationProp,
        accent: first.accent ?? KIND_ACCENT[kind],
      });
    }
  }
  return { cards, cardIdOfUnit };
};

const componentName = (c: React.ComponentType<Record<string, unknown>>) =>
  (c as { displayName?: string }).displayName ?? c.name ?? "Component";

const built = build(MANIFEST);
export const PROJECT_CARDS: CardDef[] = built.cards;
export const cardIdOfUnit = (u: ManifestUnit) => built.cardIdOfUnit.get(u)!;

/** Toàn bộ composition gốc của video thành phẩm (danh sách có thể cung cấp tuỳ chọn), Studio đăng ký thành ProjOriginal để đối chiếu từng khung */
export const ORIGINAL = MANIFEST?.original ?? null;
