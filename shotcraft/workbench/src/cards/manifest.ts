import type React from "react";
import type { PropField } from "./types";

/** Danh sách nối dự án video thành phẩm — dự án viết `export const WORKBENCH: WorkbenchManifest` trong `src/workbench.ts`,
 *  Workbench dựa vào đó tách video thành phẩm thành các clip nhiều track (cảnh / chuyển cảnh / phụ đề / lớp phủ / SFX / nhạc).
 *  Cấu trúc chỉ gồm dữ liệu thuần + tham chiếu component, tệp dự án không cần import tệp này (tương thích cấu trúc là đủ).
 *  Mọi đại lượng thời gian đều dùng **khung tuyệt đối**, tương ứng từng cái một với <Sequence from durationInFrames> trong Main.tsx. */

export type ManifestUnit = {
  /** Key into a theme's unitDefaults; omitted for components without theme support. */
  themeKey?: string;
  /** id duy nhất (id cảnh / số thứ tự chuyển cảnh…), sau khi nhập trở thành một phần của nhãn clip */
  id: string;
  /** Tên hiển thị trên track thời gian (mặc định là id) */
  label?: string;
  /** Khung bắt đầu tuyệt đối */
  from: number;
  /** Số khung */
  duration: number;
  component: React.ComponentType<Record<string, unknown>>;
  /** props thực tế truyền vào trong video thành phẩm (= giá trị ban đầu của thuộc tính clip) */
  props?: Record<string, unknown>;
  /** Thuộc tính chỉnh được; mặc định rỗng = đơn vị đó chỉ động được thời gian / tốc độ / lớp */
  schema?: PropField[];
  /** Tên prop nhận thời lượng nguồn của clip (như "duration" / "dur"), xem CardDef.durationProp */
  durationProp?: string;
  /** Các đơn vị dùng chung một thẻ viết cùng cardId (như bốn thẻ chữ đều là PaperTitleCard); mặc định gom theo tham chiếu component */
  cardId?: string;
  /** Tên thẻ (hiển thị ở thư viện, các đơn vị cùng cardId lấy giá trị không rỗng đầu tiên) */
  cardName?: string;
  accent?: string;
};

export type ManifestAudio = {
  from: number;
  /** Số khung; mặc định 90 (khớp độ dài mặc định của SFX Sequence trong Main.tsx) */
  duration?: number;
  /** Đường dẫn dưới public/, như "audio/whoosh-big.mp3" */
  src: string;
  volume: number;
  label?: string;
};

export type WorkbenchManifest = {
  /** Optional visual presets. Existing manifests require no changes. */
  themes?: ManifestTheme[];
  defaultTheme?: string;
  /** Prop injected into themed components in both preview and export. */
  themeProp?: string;
  paletteProp?: string;
  name: string;
  fps: number;
  width: number;
  height: number;
  /** Tổng số khung của video thành phẩm */
  total: number;
  /** Màu nền sân khấu (background của AbsoluteFill ngoài cùng trong Main) */
  background?: string;
  /** Số phiên bản (tuỳ chọn). Nếu đưa thì dùng làm căn cứ "đây có phải cùng một bản video thành phẩm không"; không đưa thì dùng băm nội dung danh sách
   *  (lịch thời gian / label / props / cấu trúc nhóm đơn vị→thẻ / displayName của component / bảng SFX), đổi bất kỳ chỗ nào đều tính là bản mới */
  revision?: string;
  shots: ManifestUnit[];
  /** Lớp chuyển cảnh (chớp trắng / vệt sáng…) */
  transitions?: ManifestUnit[];
  /** Phụ đề / thanh thuyết minh */
  captions?: ManifestUnit[];
  /** Lớp phủ thường trực cả video (lưới / tối góc / watermark…) */
  overlays?: ManifestUnit[];
  sfx?: ManifestAudio[];
  bgm?: ManifestAudio[];
  /** Thứ tự z của các lớp chồng (từ trên xuống dưới); mặc định transitions > captions > overlays, khớp mẫu Ink Press */
  order?: ("transitions" | "captions" | "overlays")[];
  /** Composition gốc của video thành phẩm (cả Main) — Studio đăng ký thành ProjOriginal để đối chiếu từng khung với kết quả nhập */
  original?: React.ComponentType<Record<string, unknown>>;
};

export type ManifestTheme = {
  palette?: Record<string, string>;
  id: string;
  /** Nên viết dạng "A · B": Workbench lấy nửa sau; tên một đoạn thì tra từ điển i18n, không tra được thì hiện nguyên văn */
  label: string;
  background?: string;
  unitDefaults?: Record<string, Record<string, unknown>>;
};

export const UNIT_KINDS = ["shot", "transition", "caption", "overlay"] as const;
export type UnitKind = (typeof UNIT_KINDS)[number];

export const unitsOf = (m: WorkbenchManifest, kind: UnitKind): ManifestUnit[] =>
  kind === "shot" ? m.shots : (m[`${kind}s`] ?? []);

/** Gom nhóm đơn vị → id thẻ: cardId tường minh được ưu tiên; nếu không thì cùng một **tham chiếu** component dùng chung một thẻ, id thẻ lấy id của đơn vị đầu tiên trong nhóm
 *  (`proj:<kind>:<cardId|id đơn vị đầu>`). projectCards dùng chung bản này để dựng thẻ và để tính băm nội dung bên dưới,
 *  nên những thay đổi chỉ thể hiện ở quan hệ tham chiếu như "một đơn vị đổi component" (đa số component không có displayName) cũng làm đổi băm,
 *  clip trong bản lưu cũ trỏ tới thẻ cũ sẽ không bị tiếp tục dùng rồi render sai component */
export const groupUnits = (m: WorkbenchManifest): Map<ManifestUnit, string> => {
  const out = new Map<ManifestUnit, string>();
  for (const kind of UNIT_KINDS) {
    const groups = new Map<unknown, ManifestUnit[]>();
    for (const u of unitsOf(m, kind)) {
      const k = u.cardId ?? u.component;
      const g = groups.get(k);
      if (g) g.push(u);
      else groups.set(k, [u]);
    }
    // Mỗi nhóm một id. Khi cardId tường minh trùng với "id đơn vị đầu" của nhóm khác, hoặc id đơn vị bị lặp, nhóm xuất hiện sau được thêm hậu tố
    // `~2`/`~3` theo thứ tự (cách đặt tên vẫn là hàm xác định của danh sách, băm ổn định), đồng thời nhắc tác giả đổi id trong console
    const used = new Set<string>();
    for (const units of groups.values()) {
      const base = `proj:${kind}:${units[0].cardId ?? units[0].id}`;
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}~${n}`;
      if (id !== base)
        console.warn(`[workbench] id thẻ trong danh sách bị trùng: ${base} đã bị nhóm đơn vị khác chiếm, nhóm này dùng ${id} — nên đổi id đơn vị hoặc viết cardId tường minh`);
      used.add(id);
      for (const u of units) out.set(u, id);
    }
  }
  return out;
};

/** FNV-1a 32 bit, xuất 8 hex — đủ để xét "nội dung có đổi không", không dùng cho mục đích bảo mật */
const fnv1a = (s: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
};

/** Chuỗi chuẩn hoá phần có thể tuần tự hoá của danh sách — mọi thông tin sẽ bị sao chép vào ClipData hoặc quyết định clip trỏ tới thẻ nào đều nằm trong đó:
 *  thời gian / label / props / durationProp / id thẻ sau khi gom nhóm (xem groupUnits) / bảng âm thanh.
 *  Với component chỉ lấy displayName tường minh (.name bị HMR / nén ghi đè, đưa vào sẽ khiến cùng một bản video thành phẩm bị nhận nhầm là bản mới giữa dev / build,
 *  mất oan thay đổi của người dùng); thay đổi tham chiếu component được thể hiện qua cấu trúc id thẻ */
const canonical = (m: WorkbenchManifest): string => {
  const cardOf = groupUnits(m);
  const unit = (u: ManifestUnit) =>
    [
      cardOf.get(u) ?? "", u.id, u.label ?? "", u.from, u.duration, u.durationProp ?? "",
      (u.component as { displayName?: string }).displayName ?? "", JSON.stringify(u.props ?? {}),
      ...(u.themeKey ? [u.themeKey] : []),
    ].join("|");
  const audio = (kind: string, a: ManifestAudio) => [kind, a.from, a.duration ?? "", a.src, a.volume, a.label ?? ""].join("|");
  return [
    m.name, m.fps, m.width, m.height, m.total, m.background ?? "", (m.order ?? []).join(","),
    ...(m.themes ? [JSON.stringify(m.themes), m.defaultTheme ?? '', m.themeProp ?? ''] : []),
    ...UNIT_KINDS.flatMap((kind) => unitsOf(m, kind).map(unit)),
    ...(m.sfx ?? []).map((a) => audio("sfx", a)),
    ...(m.bgm ?? []).map((a) => audio("bgm", a)),
  ].join("\n");
};

/** Định danh ổn định của "bản video thành phẩm nào": lưu vào ProjectData.source, `?import=project` dùng nó để xét bản lưu có hết hạn không */
export const manifestKey = (m: WorkbenchManifest) =>
  `${m.name}@${m.total}f#${m.revision ?? fnv1a(canonical(m))}`;
