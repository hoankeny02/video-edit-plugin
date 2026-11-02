#!/usr/bin/env node
// Sinh chỉ mục tĩnh và danh sách trên máy này (tất cả không đưa vào repo; hook prepare của npm install và hook trước dev/build/studio đều chạy):
//   src/cards/demo-index.ts   chỉ mục tĩnh các component demo của thẻ cảnh quay trong demos/ (tương thích cả webpack/Vite — Remotion CLI không nhận import.meta.glob)
//   src/cards/legacy-index.ts chỉ mục tương thích dự án cũ cho các demo đã gỡ (không vào thư viện tài nguyên)
//   src/cards/demoMeta.ts     demo → tên / danh mục / video xem trước (sinh từ thư mục thẻ và tên demo)
//   src/mediaManifest.ts      danh sách tài nguyên trong public/ (gồm SFX Freesound do dự án tải) + thư viện BGM
//   src/projMeta.ts           metadata của dự án video thành phẩm đã liên kết
// Đồng thời bảo đảm các liên kết cấp repo dưới public/ có sẵn:
// bgmlib → assets/audio/bgm, textures/live (dự phòng texture cho demo → demos/_textures).
import {
  existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, statSync, symlinkSync, unlinkSync, writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const wb = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(wb, "..");
const banner = "// Tự động sinh, không sửa tay: node scripts/gen-index.mjs\n";
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// —— Liên kết cấp repo (symlink tương đối, chạy lại không đổi kết quả) ——
const ensureLink = (linkPath, target) => {
  const abs = join(dirname(linkPath), target);
  if (!existsSync(abs)) return false;
  try {
    const st = lstatSync(linkPath);
    if (st.isSymbolicLink()) unlinkSync(linkPath);
    else return true; // tệp/thư mục thật (do dự án video thành phẩm liên kết vào): không động tới
  } catch { /* chưa tồn tại */ }
  mkdirSync(dirname(linkPath), { recursive: true });
  symlinkSync(target, linkPath);
  return true;
};
const publicDir = join(wb, "public");
mkdirSync(publicDir, { recursive: true });
// Remove only the retired repository link, including when its target is gone.
// Never remove a user-owned directory or a link to another collection.
try {
  const oldSfx = join(publicDir, "sfxlib");
  if (lstatSync(oldSfx).isSymbolicLink() && readlinkSync(oldSfx) === "../../assets/audio/sfx") unlinkSync(oldSfx);
} catch (error) { if (error.code !== "ENOENT") throw error; }
ensureLink(join(publicDir, "bgmlib"), "../../assets/audio/bgm");
// Dự phòng texture cho demo: khi dự án video thành phẩm tự có public/textures thì ưu tiên của dự án (không nhét gì vào thư mục dự án)
{
  const tex = join(publicDir, "textures");
  let texIsLink = false;
  try { texIsLink = lstatSync(tex).isSymbolicLink(); } catch { /* không có */ }
  if (!texIsLink && !existsSync(join(tex, "live"))) ensureLink(join(tex, "live"), "../../../demos/_textures");
}

// —— Chỉ mục demo: tệp nào export `<Stem>: React.FC` (component không có props bắt buộc) là được đưa vào ——
// Chuỗi lấy thời lượng: hằng số `*_DURATION|*_DUR` được export (cùng chuẩn với assets/scripts/smoke-render-demos.py, đáng tin nhất)
//   → `NNNf` trong khoá "Thời lượng:" của thẻ cảnh quay (md)
//   → hằng số không export trong tệp `const *DUR*|TOTAL|*END = N` → mặc định 150f (clip có thể cắt/đóng băng thêm, các thẻ họ motion-lab chuẩn hoá theo độ dài clip)
const DUR_PAT = /export const (\w+_DURATION|\w+_DUR)\s*=/;
const MATERIAL_REQUIRED = new Set(["ClipCardLooping"]); // cần tệp mp4 thật, không tự sinh được
const demosDir = join(wb, "demosrc");
const framesIn = (text) => { const m = text && /(\d{2,4})\s*f\b/.exec(text); return m ? Number(m[1]) : 0; };
const cardMdFrames = (category, slug) => {
  try { const md = readFileSync(join(repo, "references/shots", category, `${slug}.md`), "utf8"); const m = /^(?:thoi_luong|Thời lượng):\s*(.*)$/m.exec(md); return framesIn(m?.[1]); } catch { return 0; }
};
const demos = [];
const walkDemos = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith("_") || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { walkDemos(p); continue; }
    if (!e.name.endsWith(".tsx")) continue;
    const stem = e.name.replace(/\.tsx$/, "");
    if (MATERIAL_REQUIRED.has(stem)) continue;
    const src = readFileSync(p, "utf8");
    if (!new RegExp(`export const ${stem}\\s*:\\s*React\\.FC\\s*=`).test(src)) continue;
    const rel = relative(demosDir, p).replace(/\.tsx$/, "").split(sep).join("/");
    const [category, slug] = rel.split("/");
    const m = DUR_PAT.exec(src);
    let durExport = m?.[1];
    let duration = 0;
    let durationSource = "export";
    if (!durExport) {
      duration = cardMdFrames(category, slug); durationSource = "card";
      if (!duration) {
        const im = /^const ([A-Z][A-Z0-9_]*(?:DUR|TOTAL|_END|FRAMES)[A-Z0-9_]*)\s*=\s*(\d+)\s*;/m.exec(src);
        if (im) { duration = Number(im[2]); durationSource = "inline"; }
      }
      if (!duration) { duration = 150; durationSource = "default"; }
    }
    demos.push({ stem, durExport, duration, durationSource, rel, category, slug });
  }
};
walkDemos(demosDir);
{
  const dupes = demos.map((d) => d.stem).filter((s, i, a) => a.indexOf(s) !== i);
  if (dupes.length) throw new Error(`Tên component demo bị trùng (id thẻ dùng tên component, bắt buộc duy nhất): ${[...new Set(dupes)].join(", ")}`);
}
writeFileSync(
  join(wb, "src/cards/demo-index.ts"),
  banner +
    'import type React from "react";\n' +
    demos
      .map((d, i) => `import { ${d.stem} as c${i}${d.durExport ? `, ${d.durExport} as d${i}` : ""} } from "@demos/${d.rel}";`)
      .join("\n") +
    `\n\nexport type DemoModule = {
  stem: string;
  slug: string;
  component: React.ComponentType<Record<string, unknown>>;
  duration: number;
  /** Nguồn thời lượng: export=demo tự export / card=thẻ cảnh quay md / inline=hằng số trong tệp / default=mặc định 150f */
  durationSource: "export" | "card" | "inline" | "default";
};

export const DEMO_MODULES: DemoModule[] = [
` +
    demos
      .map((d, i) => `  { stem: "${d.stem}", slug: "${d.slug}", component: c${i} as unknown as React.ComponentType<Record<string, unknown>>, duration: ${d.durExport ? `d${i}` : d.duration}, durationSource: "${d.durationSource}" },`)
      .join("\n") +
    "\n];\n",
);

// —— Chỉ mục tương thích dự án cũ (đã đóng băng): không tính vào demos / meta / thư viện tài nguyên ——
const legacyDir = join(demosDir, "_legacy");
// Bản RBL đã bỏ demos/_legacy: không có thư mục thì danh sách rỗng.
const legacy = existsSync(join(legacyDir, "manifest.json")) ? JSON.parse(readFileSync(join(legacyDir, "manifest.json"), "utf8")).cards : [];
const legacyStems = new Set();
for (const card of legacy) {
  if (!/^\w+$/.test(card.stem) || !/^[a-z0-9-]+\/[a-z0-9-]+\/\w+$/.test(card.path)
      || !Number.isInteger(card.duration) || card.duration < 2 || legacyStems.has(card.stem))
    throw new Error(`invalid legacy demo definition: ${card.stem}`);
  const src = readFileSync(join(legacyDir, `${card.path}.tsx`), "utf8");
  if (!new RegExp(`export const ${card.stem}\\s*:\\s*React\\.FC\\s*=`).test(src))
    throw new Error(`legacy demo export missing: ${card.stem}`);
  legacyStems.add(card.stem);
}
writeFileSync(
  join(wb, "src/cards/legacy-index.ts"),
  banner + 'import type React from "react";\n' +
    legacy.map((c, i) => `import { ${c.stem} as c${i} } from "@demos/_legacy/${c.path}";`).join("\n") +
    `\n\nexport const LEGACY_DEMO_MODULES: {
  stem: string; name: string; nameEn?: string; category: string; duration: number;
  component: React.ComponentType<Record<string, unknown>>;
}[] = [\n` +
    legacy.map((c, i) => `  { ...${JSON.stringify({ stem: c.stem, name: c.name, nameEn: c.nameEn, category: c.category, duration: c.duration })}, component: c${i} as unknown as React.ComponentType<Record<string, unknown>> },`).join("\n") +
    "\n];\n",
);

// —— Metadata demo: bản RBL không còn gallery / bản dịch, tên lấy từ slug thẻ và tên component ——
const meta = {};
for (const d of demos) {
  const name = `${d.slug} · ${d.stem}`;
  meta[d.stem] = {
    name,
    nameEn: name,
    card: d.slug,
    category: d.category,
    categoryKey: d.category,
    styleKey: undefined,
    preview: undefined,
    summary: undefined,
    summaryEn: undefined,
  };
}
const categoryEn = Object.fromEntries([...new Set(demos.map((d) => d.category))].map((k) => [k, k]));
const categories = [...new Set(demos.map((d) => d.category))];
writeFileSync(
  join(wb, "src/cards/demoMeta.ts"),
  banner +
    "// Tên component demo → tên / thẻ cảnh quay chứa nó / danh mục / video xem trước / mô tả một câu\n" +
    `export type DemoMeta = { name: string; nameEn: string; card: string; category: string; categoryKey: string; styleKey?: string; preview?: string; summary?: string; summaryEn?: string };\n` +
    `export const DEMO_META: Record<string, DemoMeta> = ${JSON.stringify(meta, null, 2)};\n\n` +
    `/** Danh mục (theo thứ tự quét), chỉ gồm danh mục có demo */\nexport const DEMO_CATEGORIES: string[] = ${JSON.stringify(categories)};\n` +
    `/** Tên danh mục → tên tiếng Anh (gộp vào từ điển i18n, giao diện tiếng Anh hiển thị danh mục theo đây) */\nexport const DEMO_CATEGORY_EN: Record<string, string> = ${JSON.stringify(categoryEn)};\n`,
);

// —— Danh sách tài nguyên: quét public/ (tài nguyên của dự án video thành phẩm được nối vào qua symlink; cardpreviews / bgmlib liệt kê riêng) ——
const KIND = {
  ".mp4": "video", ".webm": "video", ".mov": "video",
  ".png": "image", ".jpg": "image", ".jpeg": "image", ".webp": "image", ".gif": "image", ".svg": "image",
  ".wav": "audio", ".mp3": "audio", ".m4a": "audio", ".aac": "audio", ".ogg": "audio", ".flac": "audio",
};
const SKIP_TOP = new Set(["cardpreviews", "bgmlib", "legacy-textures"]);
const media = [];
const walk = (dir, rel) => {
  let ents;
  try { ents = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents.sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    const r = rel ? `${rel}/${e.name}` : e.name;
    let st;
    try { st = statSync(p); } catch { continue; } // symlink hỏng: bỏ qua (statSync đi theo liên kết)
    if (st.isDirectory()) { if (!rel && SKIP_TOP.has(e.name)) continue; walk(p, r); }
    else {
      const kind = KIND[extname(e.name).toLowerCase()];
      if (kind) media.push({ file: r, dir: rel, name: e.name, kind });
    }
  }
};
walk(publicDir, "");
const listAudio = (sub) => {
  const out = [];
  const base = join(publicDir, sub);
  if (!existsSync(base)) return out;
  const push = (rel, cat) => {
    const name = rel.split("/").pop();
    if (KIND[extname(name).toLowerCase()] === "audio") out.push({ file: `${sub}/${rel}`, cat, name: name.replace(/\.[^.]+$/, "") });
  };
  for (const e of readdirSync(base, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith(".")) continue;
    let isDir = false;
    try { isDir = statSync(join(base, e.name)).isDirectory(); } catch { continue; }
    if (isDir) {
      for (const f of readdirSync(join(base, e.name)).sort()) if (!f.startsWith(".")) push(`${e.name}/${f}`, e.name);
    } else push(e.name, "");
  }
  return out;
};
const bgmLib = listAudio("bgmlib");
writeFileSync(
  join(wb, "src/mediaManifest.ts"),
  banner +
    "// Danh sách tài nguyên public/ của dự án video thành phẩm: sinh bằng cách quét các liên kết dưới public/ trên máy này (không đưa vào repo)\n" +
    'export type MediaItem = { file: string; dir: string; name: string; kind: "video" | "image" | "audio" };\n' +
    `export const MEDIA_ITEMS: MediaItem[] = ${JSON.stringify(media, null, 2)};\n\n` +
    "export type LibAudio = { file: string; cat: string; name: string };\n" +
    "/** BGM dự phòng của repo assets/audio/bgm/ (liên kết public/bgmlib) */\n" +
    `export const BGM_LIB: LibAudio[] = ${JSON.stringify(bgmLib, null, 2)};\n`,
);

// —— Metadata dự án video thành phẩm đã liên kết ——
const projLink = join(wb, "proj");
const projLinked = existsSync(projLink);
let projDir = "";
let hasManifest = false;
if (projLinked) {
  try { projDir = dirname(realpathSync(projLink)); } catch { projDir = ""; }
  hasManifest = existsSync(join(projLink, "workbench.ts")) || existsSync(join(projLink, "workbench.tsx"));
}
writeFileSync(
  join(wb, "src/projMeta.ts"),
  banner +
    "// Dự án video thành phẩm đã liên kết: sinh theo liên kết proj trên máy này (không đưa vào repo)\n" +
    `export const PROJ_LINKED = ${projLinked};\n` +
    `/** Thư mục gốc dự án video thành phẩm (cha của src/; chưa liên kết thì rỗng) */\nexport const PROJ_DIR = ${JSON.stringify(projDir)};\n` +
    `/** Dự án có cung cấp danh sách src/workbench.ts không (không có thì chỉ dùng làm thư viện tài nguyên, không dùng được nhập tách) */\nexport const PROJ_HAS_MANIFEST = ${hasManifest};\n`,
);

const srcCount = demos.reduce((a, d) => ((a[d.durationSource] = (a[d.durationSource] ?? 0) + 1), a), {});
console.log(
  `gen-index: ${demos.length} thẻ demo (${Object.values(meta).filter((m) => m.preview).length} thẻ có video xem trước; nguồn thời lượng ${JSON.stringify(srcCount)})` +
    `, ${media.length} tài nguyên dự án (gồm âm thanh dự án), BGM ${bgmLib.length}` +
    `, video thành phẩm ${projLinked ? `${projDir}${hasManifest ? "" : " (không có danh sách workbench.ts)"}` : "chưa liên kết"}`,
);
