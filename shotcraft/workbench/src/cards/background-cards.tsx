import React from "react";
import { AbsoluteFill } from "remotion";
import type { CardDef } from "./types";

// —— Nền có sẵn: nền tĩnh trải ở track dưới cùng. Component không phụ thuộc useCurrentFrame, ảnh thu nhỏ thư viện render nguyên trạng được ——
// Giá trị màu lấy từ mẫu Ink Press (nền giấy #f2eee6 / đen mực) và nền tối họ synapse #0a0908.

const Solid: React.FC<{ color?: string }> = ({ color = "#f2eee6" }) => (
  <AbsoluteFill style={{ background: color }} />
);

const solidCard = (id: string, name: string, color: string, accent: string): CardDef => ({
  id,
  name,
  category: "Nền",
  durationInFrames: 300,
  accent,
  component: Solid as React.ComponentType<Record<string, unknown>>,
  schema: [{ type: "color", key: "color", label: "Màu nền", default: color }],
});

/** Nền giấy ấm + vệt sáng ở giữa (radial làm sáng giống PaperTitleCard) */
const Paper: React.FC<{ color?: string; glow?: number }> = ({ color = "#f2eee6", glow = 0.85 }) => (
  <AbsoluteFill
    style={{
      background: color,
      backgroundImage: `radial-gradient(1100px 750px at 50% 42%, rgba(255,252,244,${glow}), transparent 65%)`,
    }}
  />
);

export const BG_CARDS: CardDef[] = [
  solidCard("bg-paper", "Nền giấy · trắng ấm", "#f2eee6", "#e6dfd0"),
  solidCard("bg-white", "Trắng tinh", "#ffffff", "#e8e8ea"),
  solidCard("bg-ink", "Đen mực", "#0a0908", "#3a3a3f"),
  {
    id: "bg-paper-glow",
    name: "Nền giấy · sáng giữa",
    category: "Nền",
    durationInFrames: 300,
    accent: "#e6dfd0",
    component: Paper as React.ComponentType<Record<string, unknown>>,
    schema: [
      { type: "color", key: "color", label: "Màu nền", default: "#f2eee6" },
      { type: "slider", key: "glow", label: "Độ mạnh vệt sáng", default: 0.85, min: 0, max: 1, step: 0.05 },
    ],
  },
];
