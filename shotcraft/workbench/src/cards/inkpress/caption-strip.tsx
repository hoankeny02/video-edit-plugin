import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { CardDef } from "../types";

// Thanh phụ đề thuyết minh · Ink Press — bản tham số hoá (nguồn template/src/aifl/Caption.tsx)
// Chữ nhỏ đơn cách (monospace) theo không gian màn hình + chấm vuông hổ phách, nổi lên vào 8f, mờ dần 8f cuối (FIXED). Mở: nội dung / khoảng cách đáy / cỡ chữ / màu.

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

interface Props {
  text?: string;
  bottom?: number;
  fontSize?: number;
  color?: string;
  accent?: string;
  uppercase?: boolean;
  duration?: number;
}

const CaptionStrip: React.FC<Props> = ({
  text = "SEARCH · FILTER · OPEN",
  bottom = 72,
  fontSize = 22,
  color = "#615c54",
  accent = "#b5651d",
  uppercase = true,
  duration = 60,
}) => {
  const frame = useCurrentFrame();
  const inT = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outT = interpolate(frame, [duration - 8, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 14,
          fontFamily: MONO,
          fontSize,
          letterSpacing: "0.14em",
          textTransform: uppercase ? "uppercase" : "none",
          color,
          opacity: inT * outT,
          transform: `translateY(${(1 - inT) * 8}px)`,
        }}
      >
        <span style={{ width: 6, height: 6, background: accent, display: "inline-block" }} />
        <span>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

export const captionStripCard: CardDef = {
  id: "inkpress-caption",
  name: "Thanh phụ đề thuyết minh",
  category: "Workbench",
  durationInFrames: 60,
  accent: "#34c759",
  durationProp: "duration",
  component: CaptionStrip as React.ComponentType<Record<string, unknown>>,
  summary: "Thanh thuyết minh monospace chạy suốt phía dưới, chấm vuông hổ phách dẫn; nền trong suốt, chồng lên bất kỳ cảnh nào",
  schema: [
    { type: "text", key: "text", label: "Nội dung", default: "SEARCH · FILTER · OPEN" },
    { type: "slider", key: "bottom", label: "Cách đáy", default: 72, min: 20, max: 400, step: 2, unit: "px" },
    { type: "slider", key: "fontSize", label: "Cỡ chữ", default: 22, min: 14, max: 48, step: 1, unit: "px" },
    { type: "color", key: "color", label: "Màu chữ", default: "#615c54" },
    { type: "color", key: "accent", label: "Màu chấm vuông", default: "#b5651d" },
    { type: "boolean", key: "uppercase", label: "Viết hoa toàn bộ", default: true },
  ],
};
