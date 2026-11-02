// vertical-word-roll-blur-cycle — Word Roll: bánh xe cuộn dọc các mục từ (bản chốt của motion-lab chuyển sang Remotion thuần)
// Khẩu hiệu (câu bán hàng của brand mẫu "Crafted for ___") nửa sau dùng bánh xe cuộn dọc xoay vòng Launches→Demos→Promos→Every Shot: từ ở giữa rõ và lên màu, các hàng kế bên xám nhạt kèm
// blur dọc (độ sâu trường ảnh của bánh xe), mỗi bước outQuint nhanh đầu chậm sau kèm vọt nhẹ, khoảnh khắc chốt thì từ ở giữa nhuộm từ xám sang màu nhấn.
// Chất cảm: blur đổi thành Gauss dọc thật (SVG feGaussianBlur chỉ theo trục y, nét ngang không nhoè), khi quay lại chồng thêm một lớp motion blur dọc theo
// tốc độ bánh xe (đứng yên bằng 0); hàng càng xa tâm càng bị ép dẹt nhẹ theo mặt cong của trục cuộn; mép trên dưới của cửa sổ mờ dần bằng viền mềm,
// không còn cắt cứng; nền có quầng sáng mềm + hạt.
// Toạ độ thiết kế 480×270 (DesignStage phóng to đúng tỉ lệ), các giá trị trong bảng thông số được hiệu chuẩn theo hệ toạ độ này.
import React from 'react';
import { DesignStage, E, seg, useT } from '../../_fixtures/Motion';
import { Backdrop, FONT, Grain } from '../../_fixtures/Polish';

export const VERTICAL_WORD_ROLL_BLUR_CYCLE_DURATION = 150; // 5000ms @30fps

const ROW = 44;
const WORDS = ['Launches', 'Demos', 'Promos', 'Every Shot'];
// 3 lần đổi từ, mỗi lần 0.11 (≈0.55s)
const STEPS = [0.16, 0.36, 0.56];

const ACCENT = '#5b63d3';
const ACCENT_DIM = '#B9B9BE';
const INK = '#17181c';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// Màu thập lục phân trộn theo k (tương đương mixHex của effect.js gốc)
const mixHex = (a: string, b: string, k: number) => {
  k = clamp01(k);
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

// Tiến độ bánh xe p: mỗi bước 0.7·outQuint + 0.3·outBack (nhanh đầu chậm sau rất chậm + vọt nhẹ rồi hạ xuống)
const reelAt = (t: number) => {
  let p = 0;
  for (const s of STEPS) {
    const u = seg(t, s, s + 0.11);
    p += 0.7 * E.outQuint(u) + 0.3 * E.outBack(u);
  }
  return p;
};
const DT = 0.5 / (VERTICAL_WORD_ROLL_BLUR_CYCLE_DURATION - 1); // t ứng với nửa frame

export const VerticalWordRollBlurCycle: React.FC = () => {
  const t = useT();
  const p = reelAt(t);
  // Tốc độ bánh xe (hàng/frame) → motion blur dọc (px thiết kế), đứng yên bằng 0
  const speed = Math.abs(reelAt(t + DT) - reelAt(t - DT));
  const motionBlur = Math.min(4, speed * ROW * 0.22);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
    <DesignStage bg="#F4F4F2">
      <Backdrop tone="light" light={{ x: 0.5, y: 0.3 }} accent={ACCENT} vignette={0.12} grain={0} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT.sans,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            // Cả nhóm fade-out lúc kết thúc
            opacity: 1 - seg(t, 0.9, 0.985) * 0.999,
          }}
        >
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: INK,
              letterSpacing: -0.5,
            }}
          >
            Crafted for
          </div>
          {/* Cửa sổ cao ba hàng, cột bánh xe trượt trong đó, hàng giữa = hàng thứ hai; mép trên dưới mờ dần bằng viền mềm */}
          <div
            style={{
              position: 'relative',
              height: ROW * 3,
              width: 190,
              overflow: 'hidden',
              WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
              maskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: `translateY(${ROW - p * ROW}px)`,
              }}
            >
              {WORDS.map((w, i) => {
                const d = Math.abs(i - p);
                // Blur dọc của hàng kề: trong vòng 1 hàng từ tâm tuyến tính 0→3px, xa hơn 3→5px; khi quay chồng thêm motion blur
                const blur = (d < 1 ? 3 * d : 3 + 2 * Math.min(d - 1, 1)) + motionBlur;
                const op = d < 1 ? 1 - 0.65 * d : Math.max(0.1, 0.35 - 0.23 * (d - 1));
                // Mặt cong của trục cuộn: càng xa tâm càng dẹt (tối đa 14%)
                const squash = 1 - 0.14 * Math.min(1, d / 1.4);
                const fid = `vroll-${i}`;
                return (
                  <div key={w} style={{ position: 'relative', height: ROW }}>
                    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                      <filter id={fid} x="-10%" y="-120%" width="120%" height="340%" colorInterpolationFilters="sRGB">
                        <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
                      </filter>
                    </svg>
                    <div
                      style={{
                        height: ROW,
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: 30,
                        fontWeight: 800,
                        letterSpacing: -0.5,
                        whiteSpace: 'nowrap', // Từ cuối "Every Shot" có dấu cách, cấm xuống dòng
                        filter: blur > 0.05 ? `url(#${fid})` : undefined,
                        opacity: op,
                        transform: `scaleY(${squash.toFixed(4)})`,
                        // Nhuộm màu khi chốt: từ giữa xám→màu nhấn (d càng nhỏ càng nhiều màu)
                        color: mixHex(ACCENT_DIM, ACCENT, clamp01(1 - d * 2.4)),
                      }}
                    >
                      {w}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DesignStage>
    {/* Hạt đặt ngoài vùng chứa toạ độ thiết kế, lấy mẫu theo pixel của video thành phẩm, không dày lên theo phóng đại 4× */}
    <Grain opacity={0.05} />
    </div>
  );
};
