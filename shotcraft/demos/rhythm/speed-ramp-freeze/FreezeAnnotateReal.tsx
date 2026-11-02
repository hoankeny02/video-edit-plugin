// freeze-annotate định hình chú thích — thẻ thật trong dòng chảy đang chuyển động bỗng định hình, bút dạ khoanh thẻ mục tiêu + mũi tên nêu ý, rã đông chạy tiếp.
//
// Thiết kế lại lần 2 (“tạm dừng duyệt” · porcelain sứ trắng + bút dạ xanh cobalt):
// - look = porcelain (sân khấu trắng lạnh · nhấn xanh cobalt). Nhân vật chính vẫn là dòng thẻ dự án thật của sản phẩm (kết cấu ảnh chụp 2x, Q1);
//   thẻ đứng trên bục trắng lạnh, sân khấu có đèn trên cao và bóng tiếp đất, không còn là ảnh chụp trang trải phẳng.
// - Định hình phải “như nhấn tạm dừng”: frame 45 cắt một cái về độ dốc 0 — chớp trắng màn trập 3f, cả khung hình phủ bốn góc khung ngắm cobalt (bật vào 8f),
//   timecode góc trên trái chạy chữ từ “● LIVE 00:00:01:14” tới “❚❚ PAUSED” rồi dừng; các thẻ khác giảm bão hòa + mờ đi, thẻ mục tiêu được nhấc lên.
// - Chú thích là một bộ bút dạ cobalt: một nét khoanh siêu elip (1.08 vòng, thu nét không khép, feTurbulence rung kiểu vẽ tay) vẽ xong trong 10f →
//   mũi tên cung 6f + đầu mũi tên 3f → ghi chú chữ đậm 68px ở trên phải “Ship this first.” nổi lên từ dưới đường + gạch chân vẽ tay →
//   một dòng ký tên ghi chú. 8f trước khi rã đông mực mờ đi, nhưng để lại ở góc trên phải thẻ mục tiêu một chiếc đinh ghim bình luận “1” rời cảnh cùng thẻ — chú thích “được lưu lại”.
// - Rã đông: ease-in khởi đầu (smootherstep), hành trình một thẻ 22f cho kịp (độ dốc trung bình >1 để bù thời gian đã dừng),
//   đoạn nhanh làm blur có hướng theo hướng tốc độ, lúc chốt thẻ kế tiếp dừng ở giữa màn hình, thẻ mục tiêu mang đinh ghim ở lại bên trái.
//
// Bảng thời gian (30fps, tổng 158f):
//   0–45    chảy 1× (26px/f, hơi blur), timecode chạy chữ — frame đầu tiên của cảnh mở đã chuyển động
//   45      định hình (cắt tức thì, không ease vào): chớp trắng màn trập 45–48, khung ngắm bật vào 45–53, timecode đổi PAUSED
//   45–55   nhấc thẻ mục tiêu, các thẻ khác giảm bão hòa mờ đi
//   54–64   khoanh một nét (10f); 64–70 cán mũi tên, 70–73 đầu mũi tên
//   66–78   ghi chú nổi lên; 78–88 gạch chân; 84–96 ký tên
//   96–108  hold (đọc)
//   104–112 mực mờ đi, khung ngắm thu lại; đinh ghim ghim vào góc thẻ từ 104
//   112–134 rã đông: ease-in khởi đầu → phanh dừng, hành trình một thẻ (đỉnh ≈55px/f, độ dốc trung bình >1)
//   134–158 hold 24f: đứng yên chốt, thẻ mục tiêu mang đinh ghim bình luận dừng ở bên trái
import React, { useId } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import layout from '../../_textures/live-layout.json';
import { EASE, FONT, SpeedBlur, mix, ramp, velocity } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, springAt, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const FREEZEANNOTATE_DUR = 158;

const L = LOOKS.porcelain;
const INK = L.accent; // bút dạ xanh cobalt

const CARD_W = 600;
const GAP = 52;
const PITCH = CARD_W + GAP;
const RAIL = layout.projects.cards;
const TARGET_K = 5;
const TARGET_FILE = 'card9.png'; // nano-lab: automated research loop
const SHIFT = RAIL.findIndex((c) => c.file === TARGET_FILE) - TARGET_K;
const fileOf = (k: number) => RAIL[(((k + SHIFT) % RAIL.length) + RAIL.length) % RAIL.length].file;
const cardH = (file: string) => (file === 'card1.png' || file === 'card2.png' ? (CARD_W * 576) / 716 : (CARD_W * 624) / 716);
const RAIL_TOP = 336;
const PX = 26; // dịch chuyển ray mỗi frame nguồn (px)

const FREEZE = 45;
const THAW = 112;
const LAND = 134;
const THAW_SRC = PITCH / PX; // hành trình frame nguồn của một thẻ ở đoạn rã đông (thẻ mục tiêu mang đinh ghim dừng ở bên trái, ở lại trong poster frame cuối)

// remap: độ dốc chảy 1 → độ dốc định hình 0 (cắt tức thì) → rã đông smootherstep (ease-in khởi đầu, độ dốc đỉnh ≈2.1, chốt về 0)
const srcAt = (f: number) => {
  if (f <= FREEZE) return Math.max(0, f);
  if (f <= THAW) return FREEZE;
  const t = Math.min(1, (f - THAW) / (LAND - THAW));
  return FREEZE + THAW_SRC * t * t * t * (t * (6 * t - 15) + 10);
};
// Lúc định hình tâm thẻ mục tiêu rơi giữa màn hình
const OFFSET = 960 - (TARGET_K * PITCH + CARD_W / 2) + FREEZE * PX;
const railX = (f: number) => OFFSET - srcAt(f) * PX;

// Kích thước hiển thị thẻ mục tiêu → hình học khoanh (lúc định hình thẻ được nhấc −16px, phóng to 3%)
const TARGET_H = cardH(TARGET_FILE);
const CX = 960;
const CY = RAIL_TOP + TARGET_H / 2 - 16;
const RX = 1.2 * (CARD_W / 2) * 1.03;
const RY = 1.22 * (TARGET_H / 2) * 1.03;
const SE = 2 / 3; // tham số mũ siêu elip 2/n (n=3)

// Một nét bút dạ khoanh: bắt đầu từ trên trái, theo chiều kim đồng hồ 1.08 vòng, bán kính co vào 4% theo hành trình (thu nét không khép, như vẽ tay)
const circlePath = (() => {
  const N = 140;
  const a0 = -2.3;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = a0 + u * Math.PI * 2 * 1.08;
    const k = 1 - 0.04 * u;
    const c = Math.cos(a), sn = Math.sin(a);
    const px = Math.sign(c) * Math.pow(Math.abs(c), SE) * RX * k;
    const py = Math.sign(sn) * Math.pow(Math.abs(sn), SE) * RY * k;
    pts.push(`${(CX + px).toFixed(1)} ${(CY + py).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
})();

// Timecode (30fps): dừng sau khi định hình
const timecode = (f: number) => {
  const total = 30 * 72 + Math.floor(srcAt(f)); // bắt đầu từ 00:00:01:12
  const ff = total % 30;
  const ss = Math.floor(total / 30) % 60;
  const mm = Math.floor(total / 1800) % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `00:${p(mm)}:${p(ss)}:${p(ff)}`;
};

// Bốn góc khung ngắm
const Bracket: React.FC<{ x: number; y: number; sx: 1 | -1; sy: 1 | -1; s: number }> = ({ x, y, sx, sy, s }) => (
  <div
    style={{
      position: 'absolute',
      left: sx === 1 ? x : x - 64,
      top: sy === 1 ? y : y - 64,
      width: 64,
      height: 64,
      borderLeft: sx === 1 ? `4px solid ${INK}` : undefined,
      borderRight: sx === -1 ? `4px solid ${INK}` : undefined,
      borderTop: sy === 1 ? `4px solid ${INK}` : undefined,
      borderBottom: sy === -1 ? `4px solid ${INK}` : undefined,
      transform: `translate(${(-sx * (1 - s) * 40).toFixed(1)}px, ${(-sy * (1 - s) * 40).toFixed(1)}px)`,
      opacity: Math.min(1, s * 1.5),
    }}
  />
);

export const FreezeAnnotateReal: React.FC = () => {
  const frame = useCurrentFrame();
  const roughId = `rough-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const x0 = railX(frame);
  const v = velocity(railX, frame);
  const frozen = frame >= FREEZE && frame < THAW;
  const blurV = frozen ? 0 : Math.sign(v) * Math.max(0, Math.abs(v) - 8);

  // Tập trung khi định hình: 10f nhấc thẻ mục tiêu, làm mờ các thẻ khác; khôi phục trước khi rã đông
  const focus = ramp(frame, FREEZE, 10, EASE.snappy) * (1 - ramp(frame, THAW - 8, 12, EASE.swift));
  const flash = frame >= FREEZE ? 1 - ramp(frame, FREEZE, 4, EASE.out) : 0;
  const frameIn = frame >= FREEZE ? springAt(frame, FREEZE, { damping: 16, stiffness: 260 }) : 0;
  const frameOut = ramp(frame, 104, 8, EASE.exit);
  const bracket = frameIn * (1 - frameOut);

  // Thời gian biểu khoanh
  const draw = ramp(frame, 54, 10, EASE.swift);
  const shaft = ramp(frame, 64, 6, EASE.out);
  const head = ramp(frame, 70, 3, EASE.out);
  const under = ramp(frame, 78, 10, EASE.swift);
  const sign = ramp(frame, 84, 12, EASE.out);
  const fade = 1 - ramp(frame, 104, 8, EASE.out);
  const showInk = frame >= 54 && fade > 0.001;

  // Đinh ghim: khi mực mờ đi thì ghim vào góc trên phải thẻ mục tiêu, rời cảnh cùng thẻ
  const pin = frame >= 104 ? springAt(frame, 104, { damping: 13, stiffness: 240 }) : 0;

  // Mũi tên: ghi chú trên phải → mép trên phải của vòng khoanh
  const ax0 = 1296, ay0 = 262;
  const ax1 = CX + RX * 0.72, ay1 = CY - RY * 0.78;
  const qx = ax1 + 30, qy = ay0 + 4;
  const arrowD = `M ${ax0} ${ay0} Q ${qx} ${qy} ${ax1} ${ay1}`;
  const ang = Math.atan2(ay1 - qy, ax1 - qx);
  const wing = (s: number) =>
    `M ${ax1.toFixed(1)} ${ay1.toFixed(1)} L ${(ax1 - Math.cos(ang + s * 0.5) * 34).toFixed(1)} ${(ay1 - Math.sin(ang + s * 0.5) * 34).toFixed(1)}`;

  const cards: React.ReactNode[] = [];
  for (let k = 0; k < 14; k++) {
    const left = x0 + k * PITCH;
    if (left > 1980 || left + CARD_W < -60) continue;
    const file = fileOf(k);
    const isT = k === TARGET_K;
    const h = cardH(file);
    const lift = isT ? focus : 0;
    cards.push(
      <div
        key={k}
        style={{
          position: 'absolute',
          left: k * PITCH,
          top: 0,
          width: CARD_W,
          height: h,
          transform: isT ? `translateY(${(-16 * lift).toFixed(2)}px) scale(${(1 + 0.03 * lift).toFixed(4)})` : undefined,
          opacity: isT ? 1 : 1 - 0.5 * focus,
          filter: !isT && focus > 0.01 ? `saturate(${(1 - 0.9 * focus).toFixed(3)})` : undefined,
          zIndex: isT ? 2 : 1,
        }}
      >
        {/* Hai lớp bóng mềm: bóng tiếp xúc + bóng môi trường (đậm và lớn hơn khi nhấc lên) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 16,
            boxShadow: `0 2px 4px ${alpha(L.shadow, 0.08)}, 0 ${(24 + 26 * lift).toFixed(0)}px ${(60 + 40 * lift).toFixed(0)}px -18px ${alpha(L.shadow, 0.22 + 0.14 * lift)}`,
          }}
        />
        <Img
          src={staticFile(`textures/live/${file}`)}
          style={{ position: 'relative', width: '100%', height: '100%', display: 'block', borderRadius: 16 }}
        />
        {isT && pin > 0.001 && (
          <div
            style={{
              position: 'absolute',
              right: -22,
              top: -22,
              width: 52,
              height: 52,
              borderRadius: '26px 26px 26px 6px',
              background: INK,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${pin.toFixed(4)})`,
              transformOrigin: '0% 100%',
              boxShadow: `0 8px 20px -6px ${alpha(INK, 0.6)}`,
              ...type(26, 750),
            }}
          >
            1
          </div>
        )}
      </div>,
    );
  }

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden', fontFamily: FONT.sans }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.1 }} fill={{ x: 0.5, y: 1.0 }} horizon={0.86} />
      {/* Mặt đất bục: một dải tiếp đất xám lạnh rất nhạt, để thẻ “đứng trên bục” */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: RAIL_TOP + TARGET_H + 26,
          height: 120,
          background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${alpha(L.shadow, 0.08)} 0%, ${alpha(L.shadow, 0)} 70%)`,
        }}
      />

      {/* Ray */}
      <SpeedBlur vx={blurV} amount={0.3} max={26}>
        <div style={{ position: 'absolute', left: 0, top: RAIL_TOP, transform: `translateX(${x0.toFixed(2)}px)` }}>{cards}</div>
      </SpeedBlur>

      {/* Trên trái: timecode (định hình là dừng) */}
      <div style={{ position: 'absolute', left: 96, top: 96, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 18px',
            borderRadius: 12,
            background: frozen ? INK : alpha(L.ink, 0.06),
            color: frozen ? '#fff' : L.ink2,
            ...type(24, 750, { mono: true }),
            letterSpacing: '0.12em',
          }}
        >
          {frozen ? (
            <span style={{ display: 'flex', gap: 5 }}>
              <span style={{ width: 6, height: 20, background: '#fff', borderRadius: 1 }} />
              <span style={{ width: 6, height: 20, background: '#fff', borderRadius: 1 }} />
            </span>
          ) : (
            <span style={{ width: 12, height: 12, borderRadius: 6, background: '#e5484d' }} />
          )}
          {frozen ? 'PAUSED' : 'LIVE'}
        </div>
        <span style={{ ...type(30, 600, { mono: true }), color: frozen ? INK : L.ink2 }}>{timecode(frame)}</span>
      </div>
      {/* Trên phải: wordmark brand mẫu + số buổi duyệt (rời cảnh khi định hình, nhường chỗ cho ghi chú) */}
      <div style={{ position: 'absolute', right: 96, top: 96, display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - focus }}>
        <BrandMark size={44} tone="light" />
        <span style={{ ...type(32, 700), fontFamily: BRAND.font, letterSpacing: '0.02em', color: L.ink }}>{BRAND.name}</span>
        <span style={{ ...type(30, 450), color: L.ink3 }}>Shot review</span>
      </div>

      {/* Mực: vòng khoanh + mũi tên + gạch chân */}
      {showInk && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: fade, mixBlendMode: 'multiply' }}>
          <defs>
            <filter id={roughId}>
              <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="11" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="6" />
            </filter>
          </defs>
          <g filter={`url(#${roughId})`} fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" opacity={0.92}>
            <path d={circlePath} strokeWidth={11} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} transform={`rotate(-3 ${CX} ${CY})`} />
            {shaft > 0 && <path d={arrowD} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - shaft} />}
            {head > 0 && (
              <>
                <path d={wing(1)} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - head} />
                <path d={wing(-1)} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - head} />
              </>
            )}
            {under > 0 && (
              <path
                d="M 1318 214 C 1430 206 1590 210 1728 202"
                strokeWidth={8}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - under}
              />
            )}
          </g>
        </svg>
      )}

      {/* Ghi chú: chữ đậm xanh cobalt, nổi lên từ dưới đường; một dòng ký tên */}
      {showInk && frame >= 66 && (
        <div style={{ position: 'absolute', left: 1318, top: 112, opacity: fade, transform: 'rotate(-2deg)', transformOrigin: '0% 100%' }}>
          <div style={{ ...type(68, 820), color: INK, whiteSpace: 'nowrap' }}>
            <TextReveal text="Ship this first." by="word" variant="rise" start={66} each={14} gap={3} />
          </div>
        </div>
      )}
      {showInk && sign > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 1322,
            top: 240,
            opacity: sign * fade,
            transform: `translateY(${mix(10, 0, sign).toFixed(2)}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            ...type(30, 550),
            color: L.ink2,
          }}
        >
          <span style={{ width: 34, height: 34, borderRadius: 17, background: `linear-gradient(135deg, #8aa4ff, ${INK})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(18, 750) }}>
            M
          </span>
          Marco · design review
        </div>
      )}

      {/* Khung ngắm bốn góc (chỉ xuất hiện khi định hình) */}
      {bracket > 0.001 && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <Bracket x={48} y={48} sx={1} sy={1} s={bracket} />
          <Bracket x={1872} y={48} sx={-1} sy={1} s={bracket} />
          <Bracket x={48} y={1032} sx={1} sy={-1} s={bracket} />
          <Bracket x={1872} y={1032} sx={-1} sy={-1} s={bracket} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 64,
              textAlign: 'center',
              opacity: bracket,
              ...type(22, 700, { mono: true }),
              letterSpacing: '0.24em',
              color: alpha(INK, 0.8),
            }}
          >
            FRAME HELD · 0 FPS
          </div>
        </AbsoluteFill>
      )}

      {/* Chớp trắng màn trập */}
      {flash > 0.001 && <AbsoluteFill style={{ background: '#ffffff', opacity: 0.7 * flash, pointerEvents: 'none' }} />}
    </AbsoluteFill>
  );
};
