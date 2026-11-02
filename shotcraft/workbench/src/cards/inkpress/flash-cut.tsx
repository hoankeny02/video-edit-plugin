import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { CardDef } from "../types";

// Chuyển cảnh chớp trắng ấm — bản tham số hoá (nguồn template/src/aifl/FlashCut.tsx)
// Bloom trắng ấm 5f mỗi bên vắt qua điểm cắt cứng: đỉnh ở 40% (FIXED); mở độ mờ đỉnh và màu ấm.

interface Props {
  peak?: number;
  color?: string;
  duration?: number;
}

const FlashCut: React.FC<Props> = ({ peak = 0.85, color = "#fff8eb", duration = 10 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, duration * 0.4, duration], [0, peak, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: o,
        background: `radial-gradient(ellipse at 50% 45%, ${color}, ${color}8c 55%, transparent 80%)`,
      }}
    />
  );
};

export const flashCutCard: CardDef = {
  id: "inkpress-flash-cut",
  name: "Chuyển cảnh chớp trắng ấm",
  category: "Workbench",
  durationInFrames: 10,
  accent: "#f7c948",
  durationProp: "duration",
  component: FlashCut as React.ComponentType<Record<string, unknown>>,
  summary: "Đặt trước điểm cắt cứng 5 khung, vắt qua mỗi bên 5 khung; chỉ che đường nối, không dùng làm hiệu ứng sáng trang trí",
  schema: [
    { type: "slider", key: "peak", label: "Độ mờ đỉnh", default: 0.85, min: 0.2, max: 1, step: 0.05 },
    { type: "color", key: "color", label: "Màu trắng ấm", default: "#fff8eb" },
  ],
};
