import { create } from "zustand";
import { DEMO_CATEGORY_EN } from "./cards/demoMeta";
import type { CardDef } from "./cards/types";

/** Ngôn ngữ giao diện Workbench. Bản RBL chỉ có tiếng Anh.
 *  Cách làm: localStorage nhớ lựa chọn; ngôn ngữ chỉ ảnh hưởng phần hiển thị, không ghi đè dữ liệu dự án.
 *
 *  Hai loại chuỗi, hai cơ chế:
 *  - Giao diện chrome (nút / gợi ý / hộp thoại / tiêu đề panel): `t(key)` tra bảng STRINGS, khoá tên ổn định.
 *  - Nhãn nội dung (tên thẻ / tên trường schema / danh mục / tên track / nhãn cảnh trong danh sách video thành phẩm):
 *    thẻ và danh sách viết nguyên văn, khi hiển thị `tx(text)` tra từ điển LABELS; không tra được thì hiện nguyên văn.
 *    Danh sách do dự án video thành phẩm tự viết, không bắt buộc song ngữ.
 *    Tên và mô tả của thẻ demo (nameEn / summaryEn) do gen-index sinh ra. */
export type Locale = "en";
// Bản RBL: chỉ hiện giao diện tiếng Anh.
export const LOCALES: { id: Locale; label: string }[] = [
  { id: "en", label: "English" },
];
const STORAGE_KEY = "shotcraft-workbench-locale";

const readSaved = (): Locale => "en";
/** Chỉ do App của Workbench gọi (useEffect): Remotion Studio / bundle render cũng nạp module này, nên không được sửa trang ở đây */
export const applyLocaleToDocument = (l: Locale) => {
  document.documentElement.lang = l;
  document.title = STRINGS[l]["app.title"];
};

export const useLocale = create<{ locale: Locale; setLocale: (l: Locale) => void }>((set) => ({
  locale: readSaved(),
  setLocale: (l) => {
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* chế độ riêng tư, v.v.: chỉ có tác dụng trong phiên này */ }
    set({ locale: l });
  },
}));

// —— Giao diện chrome ——
const EN = {
  "app.title": "ShotCraft Workbench · Motion Workbench",
  "lang.title": "Interface language",

  "undo": "↩ Undo",
  "undo.title": "Undo (⌘Z)",
  "redo": "↪ Redo",
  "redo.title": "Redo (⇧⌘Z)",
  "export.film": "Export video",
  "export.title": "Render the current project to MP4 with Remotion (saved to workbench/exports/)",
  "export.running": "Exporting {pct}%",
  "export.done": "✓ Exported · Show file",
  "export.revealTitle": "Show the exported MP4 in Finder",
  "export.again": "Export again",
  "export.failedRetry": "Export failed · Retry",
  "export.startFailed": "Export failed to start",
  "exportJson": "Export JSON",
  "import": "Import",
  "import.invalid": "Import failed: not a valid project JSON",
  "reset": "Reset demo",
  "reset.confirm": "Reset to the demo project? Current content will be replaced (undoable).",
  "split.library": "Drag to resize the library",
  "split.inspector": "Drag to resize the properties panel",
  "split.timeline": "Drag to resize the timeline",

  "tl.split": "✂ Split",
  "tl.split.title": "Split the selected clip at the playhead (S)",
  "tl.dup": "⧉ Duplicate",
  "tl.dup.title": "Duplicate the selected clip (⌘D)",
  "tl.del": "🗑 Delete",
  "tl.del.title": "Delete the selected clip (Delete)",
  "tl.addTrack": "+ Track",
  "tl.addTrack.title": "Add a track (on top)",
  "tl.fit": "⤢ Fit",
  "tl.fit.title": "Zoom to fit all content",
  "tl.zoom": "Zoom",
  "tl.reorder.title": "Drag up or down to reorder tracks (upper tracks cover lower ones)",
  "tl.showTrack": "Show track",
  "tl.hideTrack": "Hide track",
  "tl.deleteTrack": "Delete track",
  "tl.deleteTrack.confirm": "Delete track “{name}” and its {n} clips?",

  "insp.title": "Properties",
  "insp.empty1": "Select a clip on the timeline",
  "insp.empty2": "to edit its text, colors,",
  "insp.empty3": "animation timing, speed and layer.",
  "insp.shortcuts1": "Shortcuts: Space play · S split",
  "insp.shortcuts2": "Delete remove · ⌘Z undo · ⌘D duplicate",
  "insp.contentStyle": "Content & style",
  "insp.timing": "Timing & speed",
  "insp.start": "Start",
  "insp.duration": "Duration",
  "insp.speed": "Speed",
  "insp.inPoint": "In point",
  "insp.restore": "↺ Original duration",
  "insp.restore.title": "Restore the card’s original duration (scaled by the current speed)",
  "insp.fpsMismatch":
    "This card is timed at {src}fps and the project runs at {fps}fps: its duration was converted and speed set to {ratio}× to keep the rhythm. If the card times itself with useVideoConfig().fps (spring etc.), timing still drifts by {inv}×.",
  "insp.layer": "Layer",
  "insp.opacity": "Opacity",
  "insp.scale": "Scale",
  "insp.x": "Offset X",
  "insp.y": "Offset Y",
  "insp.deleteClip": "Delete clip",

  "lib.tab.media": "Media",
  "lib.tab.cards": "Motion",
  "lib.tab.sfx": "Sound",
  "lib.tab.themes": "Themes",
  "lib.cellHint": "Click to preview, drag onto the timeline",
  "lib.tunable": " · tunable",
  "lib.importFilm": "⇣ Import film: {name}",
  "lib.importFilm.title":
    "Split the film by its src/workbench.ts manifest into shot / transition / caption / overlay / SFX / music tracks (undoable)\n{dir}",
  "lib.linkedNoManifest":
    "Linked {dir}, but the project has no src/workbench.ts manifest, so it can’t be split for import (see references/workbench.md)",
  "lib.notLinked": "No film project linked. In workbench/ run: node scripts/open.mjs <project dir>",
  "lib.filmUnits": "Film units (add another copy)",
  "lib.mediaFiles": "Media files (project public/)",
  "lib.video": "Video",
  "lib.image": "Image",
  "lib.projectAudio": "Project audio (public/)",
  "lib.usedIn": "Used ×{n}",
  "lib.unused": "Unused",
  "lib.bgm": "BGM options (assets/audio/bgm)",
  "lib.freesound": "Find sounds on Freesound ↗",
  "lib.freesoundHint": "Ask the agent to download selected sounds into this film. They appear under Project audio after reopening the workbench.",
  "lib.foot.themes": "Theme switches are undoable · saved with the project",
  "lib.foot.cards": "{n} motion cards ({m} tunable)",
  "lib.foot.sfx": " · project audio {n}",
  "lib.foot.units": " · film units {n}",
  "lib.foot.hint": "Click to preview · drag onto the timeline",

  "prev.audioCard": "🔊 Audio card",
  "prev.tag": "Preview",
  "prev.dragHint": "Drag media onto the timeline to add it",
  "prev.back": "✕ Back to project",
  "prev.toStart": "Go to start",
  "prev.playPause": "Play / Pause (Space)",
  "prev.loop": "Loop",

  "theme.aria": "Film theme",
  "theme.presets": "Presets",
  "theme.hint": "Pick a style, then adjust the colors.",
  "theme.none": "This project provides no themes yet.",
  "theme.mine": "My themes",
  "theme.delete.aria": "Delete {name}",
  "theme.deleted": "Deleted “{name}”",
  "theme.applied": "Applied “{name}”",
  "theme.editor": "Replace colors",
  "theme.reset": "Reset preset",
  "theme.name.aria": "Palette name",
  "theme.name.placeholder": "Palette name (optional)",
  "theme.save": "Save palette",
  "theme.import": "Import palette",
  "theme.export": "Export palette",
  "theme.file.aria": "Import palette file",
  "theme.limit": "50 palettes saved. Delete unused ones first.",
  "theme.saved": "Saved “{name}” (this browser only).",
  "theme.saveFailed": "Save failed: browser storage is unavailable. Export the palette as a backup.",
  "theme.exported": "Palette exported as JSON.",
  "theme.tooBig": "Palette file must be under 64 KB.",
  "theme.imported": "Imported and applied. Click “Save palette” to add it to My themes.",
  "theme.importFailed": "Import failed.",
  "theme.customized": "Customized · ",
  "theme.clickHint": "Click a swatch or type a HEX · ",
  "theme.switchResets": "switching presets resets the palette",
  "theme.note": "Applies to preview and export, undoable. Per-clip color edits take precedence.",
  "theme.paperNote": "The paper theme keeps its original screenshots. Pick another preset to edit the full palette.",
  "theme.noPalette": "Shown here once the project provides an editable palette.",
  "theme.pick.aria": "{label} color picker",
  "theme.hex.aria": "{label} hex value",
  "theme.field.page": "Background",
  "theme.field.surface": "Card",
  "theme.field.text": "Text",
  "theme.field.muted": "Secondary text",
  "theme.field.accent": "Accent",
  "theme.field.field": "Light fill",
  "theme.field.border": "Border",

  "palette.custom": "Custom",
  "palette.needTheme": "Select a theme that supports palettes first.",
  "palette.tooBig": "Palette file is too large; choose a JSON under 64 KB.",
  "palette.badJson": "The file is not valid JSON.",
  "palette.badFormat": "Palette file format is invalid.",
  "palette.badVersion": "Choose a palette JSON exported by ShotCraft (version 1).",
  "palette.badTheme": "This project doesn’t support the palette’s base theme.",
  "palette.noColors": "The palette has no colors field.",
  "palette.badColors": "All color fields are required and must use #RRGGBB.",

  "track.transitions": "Transitions",
  "track.captions": "Captions",
  "track.overlays": "Overlays",
  "track.shots": "Shots",
  "track.music": "Music",
  "track.sfx": "SFX",
  "track.background": "Background",
  "track.new": "Track {n}",

  "demo.name": "Untitled project",
} as const;

export type StringKey = keyof typeof EN;

export const STRINGS: Record<Locale, Record<StringKey, string>> = { en: EN };

const fill = (s: string, params?: Record<string, string | number>) =>
  params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m)) : s;

/** Chuỗi giao diện (dùng được cả ngoài component: đọc ngôn ngữ hiện tại, không đăng ký theo dõi) */
export const t = (key: StringKey, params?: Record<string, string | number>): string =>
  fill(STRINGS[useLocale.getState().locale][key] ?? EN[key], params);

/** Dùng trong component: đăng ký theo dõi đổi ngôn ngữ, đổi xong thì render lại */
export const useT = () => {
  useLocale((s) => s.locale);
  return t;
};

// —— Từ điển nhãn nội dung ——
// Khoá là nguyên văn viết trong thẻ / danh sách; nhãn ghép bằng " · " được tra theo từng đoạn. Không tra được thì hiện nguyên văn.
const LABELS: Record<string, string> = {
  ...DEMO_CATEGORY_EN,
};
const NUMBERED = /^(.*\S) (\d+)$/;

const translateSegment = (s: string): string => {
  const hit = LABELS[s];
  if (hit) return hit;
  const m = NUMBERED.exec(s);
  const prefix = m && LABELS[m[1]];
  if (prefix) return `${prefix} ${m[2]}`;
  return s;
};

/** Hiển thị nhãn nội dung: tra từ điển, không tra được thì trả nguyên văn. Nhãn ghép " · " được dịch từng đoạn. */
export const tx = (s: string | undefined | null): string => {
  if (!s) return "";
  const whole = translateSegment(s);
  if (whole !== s || !s.includes(" · ")) return whole;
  return s.split(" · ").map((seg) => translateSegment(seg)).join(" · ");
};
export const useTx = () => {
  useLocale((s) => s.locale);
  return tx;
};

/** Tên / mô tả thẻ: thẻ demo có tên tiếng Anh (nameEn) và mô tả (summaryEn) do gen-index sinh, còn lại tra từ điển */
export const cardName = (card: Pick<CardDef, "name" | "nameEn">): string => {
  if (card.nameEn) return card.nameEn;
  return tx(card.name);
};
export const cardSummary = (card: Pick<CardDef, "summary" | "summaryEn">): string | undefined =>
  card.summaryEn ?? (card.summary ? tx(card.summary) : undefined);

/** Tên preset chủ đề viết dạng "A · B": lấy đoạn sau (tiếng Anh); tên một đoạn thì tra từ điển */
export const themeLabel = (label: string): string => {
  const parts = label.split(" · ");
  if (parts.length === 2) return parts[1];
  return tx(label);
};
