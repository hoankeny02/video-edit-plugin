import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, staticFile } from "remotion";
import type { CardDef } from "./types";

// —— Thẻ media: tệp video / ảnh / âm thanh lên track trực tiếp (public/ của dự án video thành phẩm và thư viện SFX của repo đều dùng chúng) ——
// Thẻ video/âm thanh kind:"video"/"audio": cắt đầu = trimBefore, đổi tốc độ = playbackRate (không được bọc Freeze, sẽ chặn đứng phát gốc)

const VideoClip: React.FC<{
  file?: string;
  fit?: string;
  muted?: boolean;
  volume?: number;
  inOffset?: number;
  speed?: number;
}> = ({ file = "", fit = "contain", muted = false, volume = 1, inOffset = 0, speed = 1 }) => {
  if (!file) return null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo
        src={staticFile(file)}
        trimBefore={Math.round(inOffset)}
        playbackRate={speed}
        muted={muted}
        volume={volume}
        style={{ width: "100%", height: "100%", objectFit: fit as React.CSSProperties["objectFit"] }}
      />
    </AbsoluteFill>
  );
};

export const videoClipCard: CardDef = {
  id: "video-clip",
  name: "Video tài nguyên",
  category: "Tài nguyên",
  kind: "video",
  timing: "realtime",
  durationInFrames: 150,
  accent: "#30d158",
  component: VideoClip as React.ComponentType<Record<string, unknown>>,
  schema: [
    { type: "text", key: "file", label: "Tệp (dưới public/)", default: "" },
    {
      type: "select", key: "fit", label: "Vừa khung", default: "contain",
      options: [
        { value: "contain", label: "Hiện đầy đủ" },
        { value: "cover", label: "Phủ kín, cắt bớt" },
      ],
    },
    { type: "boolean", key: "muted", label: "Tắt tiếng", default: false },
    { type: "slider", key: "volume", label: "Âm lượng", default: 1, min: 0, max: 1, step: 0.01 },
  ],
};

const ImageClip: React.FC<{ file?: string; fit?: string }> = ({ file = "", fit = "contain" }) => {
  if (!file) return null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img
        src={staticFile(file)}
        style={{ width: "100%", height: "100%", objectFit: fit as React.CSSProperties["objectFit"] }}
      />
    </AbsoluteFill>
  );
};

export const imageClipCard: CardDef = {
  id: "image-clip",
  name: "Ảnh tài nguyên",
  category: "Tài nguyên",
  timing: "realtime",
  durationInFrames: 90,
  accent: "#64d2ff",
  component: ImageClip as React.ComponentType<Record<string, unknown>>,
  schema: [
    { type: "text", key: "file", label: "Tệp (dưới public/)", default: "" },
    {
      type: "select", key: "fit", label: "Vừa khung", default: "contain",
      options: [
        { value: "contain", label: "Hiện đầy đủ" },
        { value: "cover", label: "Phủ kín, cắt bớt" },
      ],
    },
  ],
};

/** Thẻ âm thanh (dùng chung cho BGM / SFX): cắt đầu = trimBefore, đổi tốc độ = playbackRate, cắt và đổi tốc độ không bị mất tiếng */
const AudioClip: React.FC<{ file?: string; volume?: number; inOffset?: number; speed?: number }> =
  ({ file = "", volume = 1, inOffset = 0, speed = 1 }) => {
    if (!file) return null;
    return (
      <Audio
        src={staticFile(file)}
        volume={volume}
        trimBefore={Math.round(inOffset)}
        playbackRate={speed}
      />
    );
  };

export const audioClipCard: CardDef = {
  id: "audio-clip",
  name: "Âm thanh",
  category: "Âm thanh",
  kind: "audio",
  timing: "realtime",
  durationInFrames: 90,
  accent: "#ff9f0a",
  component: AudioClip as React.ComponentType<Record<string, unknown>>,
  schema: [
    { type: "text", key: "file", label: "Tệp (dưới public/)", default: "" },
    { type: "slider", key: "volume", label: "Âm lượng", default: 1, min: 0, max: 1, step: 0.01 },
  ],
};
