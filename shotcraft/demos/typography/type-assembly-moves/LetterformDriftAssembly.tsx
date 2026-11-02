// Hình chữ trôi rồi khép lại (letterform-drift-assembly) — vào cảnh kiểu mở đầu Stranger Things.
// Tên thương hiệu "Brand" (BRAND.short, tên rút gọn của brand mẫu) tách thành 9 ký tự: mỗi ký tự trôi vào từ một hướng khác nhau (vector ngẫu nhiên seeded h(i),
// biên độ ±260–360px) kèm blur 8px + opacity 0.35 trôi chậm vào, lệch pha về đúng vị trí
// (delay i×3f, hành trình 45f, Easing.out(cubic)). Mỗi ký tự lúc khoá chỗ có một lần
// "xung đậm lên": màu chữ ink→#000→ink + viền 0→3px→0 (8f) — trên nền trắng
// không dùng phát sáng mà dùng đậm lên (tiền lệ của thư viện). Sau khi hợp thể, cả từ scale 1→1.04→1 thở khép lại
// (tiền lệ: 1.02 quá yếu, tăng lên 1.04).
// Keyframe: 0–24 từng ký tự lệch pha xuất phát → ký tự i [i*3, i*3+45] trôi vào về chỗ →
// từ frame khoá i*3+45 xung đậm lên 8f (ký tự cuối 69–77) → 80–104 cả từ thở →
// 104–150 đứng yên hoàn toàn (46f, không có filter từng frame).
//
// Nâng chất cảm: bỏ tiêu đề debug; Backdrop quầng sáng mềm; system SF stack 700, mực gần đen có sắc độ;
// khi trôi vào, ngoài dịch chuyển/blur/opacity còn buộc cùng đường p vào xoay (±24°→0) và scale chiều sâu (1.22→1),
// chữ như bay về mặt chữ từ không gian trước ống kính chứ không phải trượt phẳng; sau khi hợp thể, bên dưới mặt chữ nổi lên một lớp bóng đổ rất nhạt.
// Bổ sung thời lượng xuất 150f (workbench gốc suy ra 56f nên render dừng giữa chừng).
import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, ramp } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

export const LETTERFORM_DRIFT_ASSEMBLY_DURATION = 150;

const h = (n: number) => {
  const s = Math.sin(n * 127.3) * 43758.5453;
  return s - Math.floor(s);
};

const WORD = BRAND.short; // 'Thương hiệu' — mở đầu kiểu title sequence rơi vào tên thương hiệu
const TRAVEL = 45; // Số frame hành trình trôi vào của mỗi ký tự
const STAG = 3; // Khoảng lệch pha
const INK = [23, 24, 28]; // G.ink1 #17181c

export const LetterformDriftAssembly: React.FC = () => {
  const frame = useCurrentFrame();
  const chars = WORD.split('');
  const lastLock = (chars.length - 1) * STAG + TRAVEL; // 69

  // Cả từ thu về thở: 80–92 phóng lên 1.04, 92–104 hạ xuống, sau đó luôn là 1 → frame xác định
  const breath =
    frame < 92
      ? interpolate(frame, [80, 92], [1, 1.04], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(frame, [92, 104], [1.04, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });
  // Bóng đổ sau khi hợp thể
  const ground = ramp(frame, lastLock - 6, 30, EASE.out);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden' }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.32 }} accent="#5b63d3" grain={0.05} vignette={0.14} />
      {/* Bóng đổ: sau khi hợp thể xuất hiện bóng elip rất nhạt bên dưới mặt chữ */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 520,
          top: 540 + 70,
          width: 1040,
          height: 70,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(20,22,32,0.13), rgba(20,22,32,0) 70%)',
          opacity: ground,
          transform: `scale(${breath})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${breath})`,
        }}
      >
        {chars.map((c, i) => {
          const start = i * STAG;
          const lock = start + TRAVEL;
          // Tiến độ trôi vào (dịch chuyển / blur / opacity / xoay / chiều sâu dùng chung một đường p)
          const p = interpolate(frame, [start, lock], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          });
          // Vector xuất phát seeded: hướng h(i), biên độ 260–360px
          const ang = h(i + 1) * Math.PI * 2;
          const mag = 260 + h(i + 101) * 100;
          const dx = Math.cos(ang) * mag * (1 - p);
          const dy = Math.sin(ang) * mag * (1 - p);
          const rot = (h(i + 201) - 0.5) * 48 * (1 - p);
          const depth = 1 + 0.22 * (1 - p);
          const blur = 8 * (1 - p);
          const op = interpolate(p, [0, 1], [0.35, 1]);
          // Xung đậm lên lúc khoá: lock→lock+8, sóng tam giác 0→1→0
          const pulse =
            frame <= lock || frame >= lock + 8
              ? 0
              : frame < lock + 4
                ? (frame - lock) / 4
                : (lock + 8 - frame) / 4;
          const color = `rgb(${INK.map((v) => Math.round(v * (1 - pulse))).join(',')})`;
          const strokeW = 3 * pulse;
          const settled = p >= 1 && pulse === 0;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT.sans,
                fontWeight: 700,
                fontSize: 148,
                letterSpacing: '0.02em',
                color: settled ? G.ink1 : color,
                display: 'inline-block',
                transform: settled
                  ? undefined
                  : `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${depth.toFixed(4)})`,
                opacity: op,
                filter: blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : undefined,
                WebkitTextStroke: strokeW > 0.01 ? `${strokeW.toFixed(2)}px #000` : undefined,
              }}
            >
              {c}
            </span>
          );
        })}
      </div>
    </div>
  );
};
