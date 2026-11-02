import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, cpSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// @proj = mã nguồn dự án video thành phẩm bên ngoài (nối vào qua symlink workbench/proj trên máy này, không đưa vào repo; scripts/open.mjs lo việc liên kết).
// Chưa liên kết thì tự rơi về bản hạ chuẩn proj-stub: dự án vẫn build và chạy được, tab tài nguyên hiện gợi ý kết nối.
// @demos = demos/ của repo (symlink tương đối demosrc, đưa vào repo) — mã nguồn demo của 158 thẻ cảnh quay dùng thẳng làm thư viện chuyển động.
// preserveSymlinks để cả hai phân giải theo đường dẫn ảo, import trần 'react'/'remotion' của chúng
// rơi về node_modules của dự án này (tránh hai bản); src/proj.d.ts để tsc không kiểm tra mã nguồn bên ngoài.
const root = fileURLToPath(new URL(".", import.meta.url));
// Dự án đã liên kết nhưng chưa viết danh sách src/workbench.ts thì cũng lùi về stub (Workbench chỉ import đúng một module @proj/workbench)
const proj = existsSync(path.join(root, "proj", "workbench.ts")) ? "proj" : "proj-stub";

/** Xuất video thành phẩm: dev server bật Remotion CLI để render,
 *  frontend POST /api/export gửi JSON dự án, rồi thăm dò GET /api/export/:id để lấy tiến độ. */
type ExportJob = {
  status: "running" | "done" | "error";
  progress: number; // 0..1
  output: string; // đường dẫn đầu ra tương đối so với workbench
  lastLine: string;
  logTail: string[];
};

const renderExportPlugin = (): Plugin => {
  const jobs = new Map<string, ExportJob>();
  const stripAnsi = (s: string) => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");

  return {
    name: "wb-render-export",
    configureServer(server) {
      // Mỗi tác vụ kết thúc (thành công / thất bại / đồng bộ thất bại) đều xoá ngay tệp props; lúc khởi động dọn phần tồn dư lịch sử
      const exportsDir = path.join(root, "exports");
      if (existsSync(exportsDir)) {
        for (const f of readdirSync(exportsDir)) {
          if (/^\.props-[a-z0-9]+\.json$/.test(f)) rmSync(path.join(exportsDir, f), { force: true });
        }
      }
      server.middlewares.use("/api/export", (req, res) => {
        const send = (code: number, body: unknown) => {
          res.statusCode = code;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        const sub = (req.url ?? "/").split("?")[0];

        // POST /api/export — gửi yêu cầu render
        if (req.method === "POST" && (sub === "/" || sub === "")) {
          if ([...jobs.values()].some((j) => j.status === "running")) {
            send(409, { error: "Đang có một lần render chạy" });
            return;
          }
          let raw = "";
          req.on("data", (c) => (raw += c));
          req.on("end", () => {
            let project: { name?: string };
            try {
              project = JSON.parse(raw).project;
              if (!project) throw new Error("no project");
            } catch {
              send(400, { error: "Thiếu JSON dự án" });
              return;
            }
            const id = Date.now().toString(36);
            const outDir = path.join(root, "exports");
            mkdirSync(outDir, { recursive: true });
            const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
            const safeName =
              (project.name ?? "du-an").replace(/[^\p{L}\p{N}_·-]+/gu, "_").slice(0, 40) || "du-an";
            const output = `exports/${safeName}-${stamp}.mp4`;
            const propsFile = path.join(outDir, `.props-${id}.json`);
            writeFileSync(propsFile, JSON.stringify({ project, renderExact: true }));
            const dropProps = () => rmSync(propsFile, { force: true });

            const job: ExportJob = {
              status: "running",
              progress: 0,
              output,
              lastLine: "Đồng bộ tài nguyên…",
              logTail: [],
            };
            jobs.set(id, job);

            const onChunk = (buf: Buffer) => {
              const lines = stripAnsi(buf.toString()).split(/[\r\n]+/).filter((l) => l.trim());
              for (const line of lines) {
                job.lastLine = line.trim();
                job.logTail = [...job.logTail, line.trim()].slice(-40);
                // Tiến độ của Remotion CLI có dạng "Rendered 123/5544", lấy cặp a/b cuối cùng
                const m = [...line.matchAll(/(\d+)\/(\d+)/g)].pop();
                if (m && Number(m[2]) > 0) job.progress = Number(m[1]) / Number(m[2]);
              }
            };

            // Máy chủ tĩnh của Remotion mặc định từ chối phục vụ symlink (lstat ra symlink là 404 hết),
            // mà dưới public/ toàn là symlink trỏ tới dự án video thành phẩm / thư viện tài nguyên của repo — trước khi render phải dereference và đồng bộ thành
            // thư mục tệp thật, rồi dùng --public-dir trỏ sang. cardpreviews chỉ dùng cho UI, loại ra.
            const renderPublic = path.join(root, ".render-public");
            // Windows không có rsync: dùng fs.cpSync làm "đồng bộ dereference" tương đương (dereference mở symlink)
            const syncErr = (() => {
              try {
                rmSync(renderPublic, { recursive: true, force: true });
                mkdirSync(renderPublic, { recursive: true });
                cpSync(path.join(root, "public"), renderPublic, {
                  recursive: true,
                  dereference: true,
                  filter: (src: string) => path.basename(src) !== "cardpreviews",
                });
                return null;
              } catch (e) {
                return e instanceof Error ? e.message : String(e);
              }
            })();
            if (syncErr) {
              dropProps();
              job.status = "error";
              job.lastLine = `Đồng bộ tài nguyên thất bại (không dereference được public/): ${syncErr}`;
              send(500, { error: job.lastLine });
              return;
            }
            {
              // Trên Windows .bin/remotion là shell script, spawn trực tiếp sẽ ENOENT;
              // thống nhất đi qua node + điểm vào JS của CLI, chạy ổn trên mọi nền tảng.
              const cliEntry = path.join(root, "node_modules", "@remotion", "cli", "remotion-cli.js");
              const child = spawn(
                process.execPath,
                [
                  cliEntry,
                  "render",
                  "src/remotion/index.ts",
                  "Main",
                  output,
                  `--props=${propsFile}`,
                  `--public-dir=${renderPublic}`,
                ],
                { cwd: root },
              );
              child.on("error", (e: Error) => {
                dropProps();
                job.status = "error";
                job.lastLine = `Khởi động tiến trình render thất bại: ${e.message}`;
              });
              child.stdout.on("data", onChunk);
              child.stderr.on("data", onChunk);
              child.on("close", (code) => {
                dropProps(); // Remotion CLI đã đọc xong props khi khởi động, dù thành công hay thất bại cũng không cần nữa
                job.status = code === 0 ? "done" : "error";
                if (code === 0) job.progress = 1;
                else {
                  // Đẩy dòng lỗi nhiều thông tin nhất lên UI (nếu không lastLine thường là dòng cuối của stack)
                  const err = job.logTail.find((l) => l.includes("Error"));
                  if (err) job.lastLine = err;
                }
              });
            }
            send(200, { id });
          });
          return;
        }

        // GET /api/export/:id — xem tiến độ
        const m = sub.match(/^\/([a-z0-9]+)(\/reveal)?$/);
        const job = m ? jobs.get(m[1]) : undefined;
        if (!job) {
          send(404, { error: "Tác vụ không tồn tại" });
          return;
        }
        // POST /api/export/:id/reveal — hiện video thành phẩm trong Finder
        if (req.method === "POST" && m![2]) {
          if (process.platform === "darwin") spawn("open", ["-R", path.join(root, job.output)]);
          send(200, { ok: true });
          return;
        }
        send(200, job);
      });
    },
  };
};

export default defineConfig({
  plugins: [react(), renderExportPlugin()],
  // Cổng 5198 cố định cho Motion Workbench
  server: { port: 5198, strictPort: true },
  resolve: {
    preserveSymlinks: true,
    alias: { "@proj": path.join(root, proj), "@demos": path.join(root, "demosrc") },
  },
  // Dự án ngoài / mã nguồn demo vào qua symlink, bước dựng sẵn phụ thuộc phải nhận ra các import trần của chúng
  optimizeDeps: { include: ["react", "react-dom", "remotion", "@remotion/motion-blur"] },
});
