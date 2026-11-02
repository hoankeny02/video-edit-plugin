import { createRef } from "react";
import type { PlayerRef } from "@remotion/player";

/** Handle Player dùng chung toàn cục: seek trên timeline / phím tắt điều khiển phát đều đi qua đây */
export const playerRef = createRef<PlayerRef>();

export const seekTo = (frame: number) => {
  playerRef.current?.seekTo(Math.max(0, Math.round(frame)));
};

export const togglePlay = () => {
  const p = playerRef.current;
  if (!p) return;
  if (p.isPlaying()) p.pause();
  else p.play();
};
