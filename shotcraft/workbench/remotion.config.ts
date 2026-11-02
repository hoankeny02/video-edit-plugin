// Cấu hình đóng gói cho Remotion CLI (Studio / xuất render): giữ cùng chiến lược @proj/@demos với vite.config.ts.
// Chưa liên kết dự án video thành phẩm thì tự rơi về bản hạ chuẩn proj-stub; symlinks:false để symlink được phân giải theo
// đường dẫn ảo, import trần rơi về node_modules của dự án này (tránh hai bản react/remotion).
import { existsSync } from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

const proj = path.resolve(
  process.cwd(),
  existsSync(path.resolve(process.cwd(), "proj", "workbench.ts")) ? "proj" : "proj-stub",
);

Config.overrideWebpackConfig((c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    symlinks: false,
    alias: {
      ...(c.resolve?.alias ?? {}),
      "@proj": proj,
      "@demos": path.resolve(process.cwd(), "demosrc"),
    },
  },
}));

// Cùng chuẩn với template/remotion.config.ts: khung jpeg, ANGLE GL (cảnh three/WebGL cần nó), đồng thời 4
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(4);
