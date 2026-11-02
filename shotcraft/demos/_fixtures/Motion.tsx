// Motion: các thành phần chung của động hiệu — rút ra từ vòng ươm motion-lab, dùng chung cho 48 thẻ:
// bảng easing E / tiến độ theo đoạn seg / nội suy lerp / giả ngẫu nhiên xác định rand + DesignStage (khung toạ độ thiết kế).
// Toàn bộ là hàm thuần, điều khiển bằng useCurrentFrame, đáp ứng yêu cầu render xác định của Remotion.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export const E = {
  linear: (t: number) => t,
  inQuad: (t: number) => t * t,
  outQuad: (t: number) => t * (2 - t),
  inOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  inCubic: (t: number) => t * t * t,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t: number) => 1 - Math.pow(1 - t, 4),
  outQuint: (t: number) => 1 - Math.pow(1 - t, 5),
  inQuart: (t: number) => t * t * t * t,
  outExpo: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: (t: number) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
  outBack: (t: number, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  inBack: (t: number, s = 1.70158) => (s + 1) * t * t * t - s * t * t,
  outElastic: (t: number) =>
    t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
  spring: (t: number, bounce = 0.25) => {
    const w = 8 + 8 * (1 - bounce);
    return 1 - Math.exp(-6 * t) * Math.cos(w * t * bounce * 2.2);
  },
};

export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

// Tiến độ theo đoạn: t được chuẩn hoá trong [t0,t1] rồi đưa qua ease, ngoài khoảng thì kẹp lại — nguyên thủy trục thời gian của mọi động hiệu
export const seg = (t: number, t0: number, t1: number, ease: (x: number) => number = E.linear) =>
  ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));

// Giả ngẫu nhiên xác định (tương đương random(seed) của Remotion, cùng seed thì lặp lại được giữa các frame/lần render)
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Tiến độ chuẩn hoá toàn video t∈[0,1]: frame cuối đúng bằng 1 (khớp từng frame với phép ánh xạ t khi render bản mẫu)
export const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return Math.min(1, frame / Math.max(1, durationInFrames - 1));
};

// Khung toạ độ thiết kế: nội dung vẽ theo w×h (mặc định 480×270), phóng to đồng tỉ lệ cho đầy độ phân giải composition.
// Các bảng tham số của động hiệu họ motion-lab đều được chuẩn theo hệ toạ độ này, khi đổi tỉ lệ thì giữ nguyên số liệu.
// raster='zoom': phóng to bằng CSS zoom (phóng ở giai đoạn layout, glyph được raster theo kích thước đích, tương đương
// quy trình chụp DPR=4 ban đầu). Mặc định là transform scale (phóng ở giai đoạn composite). Với cảnh có nhiều chữ cỡ nhỏ,
// hai quy trình cho hình dạng glyph khác nhau thấy được; khi cần khớp bản mẫu gốc thì chọn zoom.
export const DesignStage: React.FC<{
  w?: number;
  h?: number;
  bg?: string;
  raster?: 'scale' | 'zoom';
  children: React.ReactNode;
}> = ({ w = 480, h = 270, bg, raster = 'scale', children }) => {
  const { width } = useVideoConfig();
  const scale = width / w;
  return (
    <AbsoluteFill style={{ background: bg ?? '#000', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: h,
          overflow: 'hidden',
          ...(raster === 'zoom'
            ? { zoom: scale }
            : { transform: `scale(${scale})`, transformOrigin: 'top left' }),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
