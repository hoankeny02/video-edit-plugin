#!/usr/bin/env node
// Mở Workbench một chạm sau khi bàn giao: liên kết dự án video thành phẩm → sinh chỉ mục → bật dev server → mở trình duyệt và tự nhập.
//
//   node scripts/open.mjs <thư mục dự án video thành phẩm> [--port 5198] [--no-open] [--no-import]
//   node scripts/open.mjs                # không đưa thư mục: dùng lại dự án đã liên kết lần trước
//
// Thư mục dự án video thành phẩm = tầng chứa package.json / remotion.config.ts, mã nguồn nằm ở <thư mục>/src (hoặc <thư mục>/remotion/src).
// Dự án phải cung cấp danh sách src/workbench.ts (cấu trúc xem references/workbench.md) mới tách và nhập được; không có danh sách vẫn mở được,
// chỉ là tab tài nguyên không có nút "nhập video thành phẩm".
// Các liên kết đều là symlink cục bộ của máy (workbench/proj, workbench/public/*), không đưa vào repo.
//
// Quản lý dev server: server do script này bật ghi pid vào .dev.pid. Bí danh @proj được chốt cứng khi vite nạp cấu hình,
// nên "đưa thư mục dự án = liên kết lại" bắt buộc phải khởi động lại server — chỉ khởi động lại tiến trình của mình đã xác minh danh tính; khi cổng bị server khác
// (như npm run dev chạy tay) chiếm thì báo lỗi ngay, không giả vờ "làm mới là xong".
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, readlinkSync, rmdirSync, symlinkSync, unlinkSync, writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const wb = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(`--${k}`);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PORT = Number(opt("port", "5198"));
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1] === "--port"));

const isLink = (p) => { try { return lstatSync(p).isSymbolicLink(); } catch { return false; } };
const rmLink = (p) => { if (isLink(p)) unlinkSync(p); };
const log = (s) => console.log(`[workbench] ${s}`);
const die = (s, code = 1) => { console.error(`[workbench] ${s}`); process.exit(code); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// —— 1. Xác định dự án video thành phẩm ——
const relink = !!positional[0];
let projectDir = relink ? resolve(positional[0]) : null;
const projLink = join(wb, "proj");
if (!relink) {
  if (!isLink(projLink)) die("Cách dùng: node scripts/open.mjs <thư mục dự án video thành phẩm> (lần đầu bắt buộc đưa thư mục)", 2);
  projectDir = dirname(resolve(wb, readlinkSync(projLink)));
  if (existsSync(join(projectDir, "..", "package.json")) && !existsSync(join(projectDir, "package.json"))) projectDir = dirname(projectDir);
  log(`Dùng lại dự án đã liên kết lần trước: ${projectDir}`);
} else {
  if (!existsSync(projectDir)) die(`Thư mục dự án không tồn tại: ${projectDir}`, 2);
  const candidates = [join(projectDir, "src"), join(projectDir, "remotion", "src")];
  const srcDir = candidates.find((d) => existsSync(d) && readdirSync(d).some((f) => /^(Root|index|entry|workbench)\.tsx?$/.test(f)));
  if (!srcDir) die(`Không tìm thấy thư mục mã nguồn Remotion dưới ${projectDir} (src/ hoặc remotion/src/ phải chứa Root.tsx / index.ts)`, 2);
  const projRoot = dirname(srcDir); // tầng chứa package.json / public
  const publicSrc = join(projRoot, "public");

  // —— 2. Liên kết src → proj, public/* → public/* ——
  rmLink(projLink);
  symlinkSync(srcDir, projLink);
  const pub = join(wb, "public");
  mkdirSync(pub, { recursive: true });
  // Xoá các liên kết do video trước để lại (chỉ xoá symlink và thư mục dự phòng textures/ do ta tạo, không động tới tệp thật)
  for (const e of readdirSync(pub)) {
    const p = join(pub, e);
    if (isLink(p)) unlinkSync(p);
    else if (e === "textures" && !isLink(p)) {
      const inner = readdirSync(p);
      if (inner.every((f) => isLink(join(p, f)))) { for (const f of inner) unlinkSync(join(p, f)); rmdirSync(p); }
    }
  }
  let n = 0;
  if (existsSync(publicSrc)) {
    for (const e of readdirSync(publicSrc)) {
      if (e.startsWith(".")) continue;
      symlinkSync(join(publicSrc, e), join(pub, e));
      n++;
    }
  }
  log(`Đã liên kết ${srcDir} → proj, public/ ${n} mục`);
  const manifest = ["workbench.ts", "workbench.tsx"].some((f) => existsSync(join(srcDir, f)));
  if (!manifest) log("⚠ Dự án không có danh sách src/workbench.ts: mở được Workbench nhưng không tách và nhập được video này (cách viết xem references/workbench.md)");
}

// —— 3. Phụ thuộc và chỉ mục ——
if (!existsSync(join(wb, "node_modules"))) {
  log("Lần đầu dùng, đang cài phụ thuộc…");
  const r = spawnSync("npm", ["install", "--ignore-scripts"], { cwd: wb, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
{
  const r = spawnSync(process.execPath, [join(wb, "scripts", "gen-index.mjs")], { cwd: wb, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

// —— 4. dev server ——
const url = `http://localhost:${PORT}/`;
const alive = async () => { try { const r = await fetch(url, { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; } };
const viteBin = join(wb, "node_modules", "vite", "bin", "vite.js");
const pidFile = join(wb, ".dev.pid");
const readPid = () => { try { const n = Number(readFileSync(pidFile, "utf8").trim()); return Number.isInteger(n) && n > 1 ? n : null; } catch { return null; } };
const pidAlive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
/** Xác minh danh tính tiến trình: dòng lệnh phải là vite của Workbench này và cùng cổng — pid có thể bị hệ thống dùng lại, "còn sống" thôi chưa đủ */
const isOurVite = (pid) => {
  if (process.platform === "win32") return false; // không có ps; thà không giết
  const r = spawnSync("ps", ["-o", "command=", "-p", String(pid)], { encoding: "utf8" });
  if (r.status !== 0) return false;
  const cmd = r.stdout.trim();
  return cmd.includes(viteBin) && cmd.includes(`--port ${PORT}`);
};

let managed = null; // pid của server do mình bật (đã xác minh danh tính)
{
  const pid = readPid();
  if (pid !== null) {
    if (!pidAlive(pid)) { unlinkSync(pidFile); log(`Tiến trình ${pid} trong .dev.pid không còn, đã dọn`); }
    else if (!isOurVite(pid)) { unlinkSync(pidFile); log(`Tiến trình ${pid} trong .dev.pid không phải vite của Workbench này (pid có thể bị dùng lại), bỏ qua và dọn`); }
    else managed = pid;
  }
}

if (relink) {
  // Liên kết lại: bí danh @proj chốt cứng khi nạp cấu hình vite, chỉ khởi động lại server của mình
  if (managed) {
    try { process.kill(managed); log(`Khởi động lại dev server (pid cũ ${managed})`); } catch { /* vừa thoát */ }
    unlinkSync(pidFile);
    const t0 = Date.now();
    while ((await alive()) && Date.now() - t0 < 10_000) await sleep(300);
  }
  if (await alive()) {
    die(
      `Cổng ${PORT} có một dev server không phải do script này bật (như npm run dev chạy tay). ` +
        `Bí danh @proj đã chốt cứng khi nó khởi động, làm mới sẽ không nạp dự án mới — hãy dừng nó rồi chạy lại, hoặc thêm --port <cổng khác>.`,
    );
  }
}

if (await alive()) {
  log(`dev server đã chạy ở ${url} (chỉ mục đã sinh lại, làm mới trình duyệt là được)`);
} else {
  const logFile = join(wb, ".dev.log");
  const fd = openSync(logFile, "a");
  const child = spawn(process.execPath, [viteBin, "--port", String(PORT), "--strictPort"], {
    cwd: wb, detached: true, stdio: ["ignore", fd, fd],
  });
  child.unref();
  writeFileSync(pidFile, String(child.pid));
  log(`Bật dev server (pid ${child.pid}, nhật ký ${logFile})…`);
  const t0 = Date.now();
  while (!(await alive())) {
    if (Date.now() - t0 > 90_000) die(`dev server không lên sau 90s, xem ${logFile}`);
    if (!pidAlive(child.pid)) die(`dev server thoát ngay khi khởi động (cổng ${PORT} bị chiếm?), xem ${logFile}`);
    await sleep(500);
  }
  log(`dev server sẵn sàng: ${url}`);
}

// —— 5. Mở trình duyệt (?import=project: khi bản lưu không phải bản video thành phẩm này thì tự nhập theo danh sách) ——
const openUrl = url + (flag("no-import") ? "" : "?import=project");
if (!flag("no-open")) {
  const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "start" : "xdg-open";
  spawn(cmd, [openUrl], { stdio: "ignore", detached: true, shell: process.platform === "win32" }).unref();
}
console.log(`\nWorkbench: ${openUrl}\nDừng dev server: kill $(cat ${pidFile})\n`);
