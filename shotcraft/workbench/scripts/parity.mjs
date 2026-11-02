#!/usr/bin/env node
// So sánh từng khung giữa kết quả nhập và bản gốc: chứng minh "tách theo danh sách rồi ghép lại" không làm đổi hình.
//
//   node scripts/parity.mjs [--frames 150,240,470,1000] [--tolerance 2]
//
// Render PNG cùng một khung của ProjImported (dự án Workbench vừa nhập từ danh sách, chưa sửa) và ProjOriginal (Main của chính dự án video thành phẩm)
// vào .parity/, dùng PIL so từng pixel (tỉ lệ pixel có chênh mỗi kênh > tolerance).
// Điều kiện: đã `node scripts/open.mjs <dự án>` liên kết video thành phẩm, danh sách có cung cấp `original`, máy có python/python3 + Pillow.
// Đóng gói một lần, render nhiều khung (remotion still mỗi lần đều đóng gói lại, 8 khung phải chạy tám lần bundle).
// Mã thoát: 0 tất cả khớp; 1 có khung khác biệt; 2 không kết luận được (thiếu điều kiện / chưa chạy so sánh) — tuyệt đối không báo xanh giả.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, cpSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const wb = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const FRAMES = opt("frames", "150,240,470,1000").split(",").map(Number);
const TOL = Number(opt("tolerance", "2"));

if (!existsSync(join(wb, "proj", "workbench.ts"))) {
  console.error("Chưa liên kết dự án video thành phẩm có danh sách: trước hết chạy node scripts/open.mjs <thư mục dự án>");
  process.exit(2);
}
// Kiểm tra phụ thuộc so sánh trước, đừng render xong cả đống khung mới phát hiện không so được (trên Windows thường là python chứ không phải python3)
const pythonCommands = process.platform === "win32" ? ["python", "python3"] : ["python3", "python"];
const python = pythonCommands.find((c) => spawnSync(c, ["-c", "import PIL"], { encoding: "utf8" }).status === 0);
if (!python) {
  console.error("parity cần python + Pillow để so pixel: pip install pillow");
  process.exit(2);
}

// Máy chủ tĩnh của Remotion từ chối symlink: như luồng xuất, trước hết dereference và đồng bộ vào .render-public
const out = join(wb, ".parity");
mkdirSync(out, { recursive: true });
const renderPublic = join(wb, ".render-public");
try {
  rmSync(renderPublic, { recursive: true, force: true });
  mkdirSync(renderPublic, { recursive: true });
  cpSync(join(wb, "public"), renderPublic, {
    recursive: true,
    dereference: true,
    filter: (src) => !/[\\/]cardpreviews$/.test(src),
  });
} catch (e) {
  console.error("Đồng bộ tài nguyên thất bại (không dereference được public/):", e);
  process.exit(2);
}

console.log("bundling…");
const serveUrl = await bundle({
  entryPoint: join(wb, "src/remotion/index.ts"),
  publicDir: renderPublic,
  // Cùng bí danh với remotion.config.ts (API lập trình không đọc remotion.config.ts)
  webpackOverride: (c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      symlinks: false,
      alias: { ...(c.resolve?.alias ?? {}), "@proj": join(wb, "proj"), "@demos": join(wb, "demosrc") },
    },
  }),
});

const render = async (id, frame) => {
  const composition = await selectComposition({ serveUrl, id, inputProps: {} });
  const output = join(out, `${id}-f${frame}.png`);
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", chromiumOptions: { gl: "angle" } });
  return output;
};

const PY_DIFF = `
import sys
from PIL import Image, ImageChops
a = Image.open(sys.argv[1]).convert("RGB"); b = Image.open(sys.argv[2]).convert("RGB")
if a.size != b.size:
    print("SIZE", a.size, b.size); sys.exit(3)
d = ImageChops.difference(a, b)
px = d.getdata(); tol = int(sys.argv[3])
bad = sum(1 for p in px if max(p) > tol)
print(bad, a.size[0] * a.size[1], max(max(p) for p in px))
`;

const results = []; // { f, verdict: "same" | "diff" | "inconclusive", detail }
for (const f of FRAMES) {
  const [a, b] = await Promise.all([render("ProjImported", f), render("ProjOriginal", f)]);
  const py = spawnSync(python, ["-c", PY_DIFF, a, b, String(TOL)], { encoding: "utf8" });
  if (py.status !== 0) {
    const detail = (py.stdout + py.stderr).trim().split("\n").pop() ?? "";
    results.push({ f, verdict: "inconclusive", detail });
    console.log(`f${f}: ? So sánh chưa hoàn tất (${detail || `python mã thoát ${py.status}`})`);
    continue;
  }
  const [bad, total, maxd] = py.stdout.trim().split(/\s+/).map(Number);
  if (![bad, total, maxd].every(Number.isFinite) || total <= 0) {
    results.push({ f, verdict: "inconclusive", detail: `Đầu ra so sánh không phân tích được: ${py.stdout.trim()}` });
    console.log(`f${f}: ? Đầu ra so sánh không phân tích được`);
    continue;
  }
  const ratio = bad / total;
  const same = ratio < 0.001; // chênh pixel dưới một phần nghìn coi là khớp (nhiễu khử răng cưa / raster font)
  results.push({ f, verdict: same ? "same" : "diff", detail: `${bad}/${total}` });
  console.log(`f${f}: ${same ? "✓ khớp" : "✗ có khác biệt"}  pixel khác ${bad}/${total} (${(ratio * 100).toFixed(3)}%), chênh kênh lớn nhất ${maxd}`);
}

const diff = results.filter((r) => r.verdict === "diff");
const inconclusive = results.filter((r) => r.verdict === "inconclusive");
if (inconclusive.length) {
  console.log(`\n${inconclusive.length}/${results.length} khung chưa so sánh được, kết luận không thành lập (không phải "khớp"). PNG xem ${out}`);
  process.exit(2);
}
if (diff.length) {
  console.log(`\n${diff.length}/${results.length} khung có khác biệt, PNG xem ${out}`);
  process.exit(1);
}
console.log(`\n${results.length} khung đều khớp, PNG xem ${out}`);
