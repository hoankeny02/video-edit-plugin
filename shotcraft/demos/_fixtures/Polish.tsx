// Polish: tiện ích chất lượng bề mặt (Phase 0) — các công cụ nhỏ để hoàn thiện demo cho "cảm giác thành phẩm": easing bezier,
// hạt phim, vignette, bóng mềm hai lớp / đường kẻ mảnh / highlight bên trong, motion blur có hướng tính theo tốc độ,
// nền gradient ánh sáng mềm. Tất cả là hàm thuần của props / frame, render xác định (không dùng Math.random / Date).
// Chỉ phụ thuộc remotion + react; thành phần dùng chung tuỳ chọn — khi copy demo thì mang theo cả file này và sửa đường dẫn import.
import React from 'react';
import { useCurrentFrame } from 'remotion';

// ───────────────────────── Easing ─────────────────────────

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

// cubic-bezier(x1,y1,x2,y2) → (t)=>number, cùng nghĩa với CSS; giải bằng Newton-Raphson, thất bại thì quay về chia đôi.
// x1/x2 phải nằm trong [0,1]; y có thể vượt biên (làm anticipation/overshoot). Đầu vào t tự kẹp về [0,1].
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === y1 && x2 === y2) return (t: number) => clamp01(t);
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-7) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0, hi = 1;
    u = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};

// Bộ easing đặt tên sẵn (vào cảnh snappy / đổi vị trí smooth / ra cảnh exit / chuẩn bị anticip / vượt quá overshoot)
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1), // ease-out mạnh (≈ expo-out): vào cảnh, đẩy nhanh rồi hạ xuống
  out: bezier(0.22, 1, 0.36, 1), // ease-out mềm hơn một chút (≈ quint-out): phần tử phụ vào cảnh, đi theo
  smooth: bezier(0.65, 0, 0.35, 1), // in-out đối xứng: đổi vị trí, camera pan
  swift: bezier(0.4, 0, 0.2, 1), // in-out bất đối xứng (xuất phát hơi nhanh, điểm hạ rất mềm): dịch chuyển thông dụng
  exit: bezier(0.7, 0, 0.84, 0), // ease-in mạnh (≈ quart-in): ra cảnh, văng ra khỏi khung
  anticip: bezier(0.5, -0.32, 0.25, 1), // kéo ngược ~5% rồi mới lao ra: chuẩn bị trước chuyển động lớn
  overshoot: bezier(0.34, 1.45, 0.64, 1), // vượt quá ~8% rồi hạ lại: bật ra, đặt xuống
  linear: (t: number) => clamp01(t),
};

// Tiến độ theo đoạn: frame được chuẩn hoá trong [start, start+dur] → easing, ngoài khoảng thì kẹp lại (nguyên thủy trục thời gian của mọi động hiệu)
export const ramp = (frame: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) =>
  ease(clamp01((frame - start) / Math.max(1e-6, dur)));

// Pha trộn tuyến tính a→b (t không bị kẹp, dùng với giá trị vượt biên của overshoot/anticip)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Tốc độ số (dịch chuyển mỗi frame): sai phân trung tâm f(frame+0.5) - f(frame-0.5). Dùng để cấp tốc độ cho SpeedBlur
export const velocity = (f: (frame: number) => number, frame: number) => f(frame + 0.5) - f(frame - 0.5);

// ───────────────────────── Font ─────────────────────────

export const FONT = {
  sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
  mono: '"SF Mono", "JetBrains Mono", Menlo, monospace',
};

// Cho giãn chữ (em) theo cỡ chữ: tiêu đề lớn siết lại, chữ thân bài siết nhẹ, chữ nhỏ nới ra; caps=true (toàn chữ hoa) thì nới thêm một bậc
export const tracking = (size: number, caps = false) => {
  const base = size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -0.008 : 0.01;
  return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
};

// ───────────────────────── Chất liệu bề mặt ─────────────────────────

const rgb = (hex: string) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(f, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
const r1 = (x: number) => Math.round(x * 10) / 10;

// Bóng mềm hai lớp: bóng tiếp xúc gần mặt đất (nhỏ và đặc, nhạt dần khi nâng lên) + bóng môi trường xa (lớn và mờ, to và đậm dần khi nâng lên).
// elevation ≈ số pixel vật thể cách mặt đất (0 sát đất / 4 thẻ đặt yên / 16 lơ lửng / 48+ bay lên); color dùng màu tối có sắc độ.
export const softShadow = (elevation: number, opts: { color?: string; strength?: number } = {}) => {
  const e = Math.max(0, elevation);
  const c = rgb(opts.color ?? '#10121a');
  const s = opts.strength ?? 1;
  const contactA = (0.12 * s) / (1 + e / 24);
  const ambientA = (0.08 + (Math.min(e, 64) / 64) * 0.22) * s;
  return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), ` +
    `0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
};

// Giá trị border đường kẻ mảnh 1px (cách dùng: border: hairline()); cảnh tối tone='dark' dùng màu trắng độ trong suốt thấp
export const hairline = (alpha = 0.08, tone: 'light' | 'dark' = 'light') =>
  `1px solid ${tone === 'light' ? `rgba(20,22,28,${alpha})` : `rgba(255,255,255,${alpha})`}`;

// Highlight bên trong 1px ở mép trên (đoạn box-shadow, nối với softShadow bằng dấu phẩy): để bảng có "mép trên đón sáng"
export const innerHighlight = (alpha = 0.8) => `inset 0 1px 0 rgba(255,255,255,${alpha})`;

// Bảng tinh xảo làm một lần cho xong: nền + đường kẻ mảnh + bo góc + highlight bên trong + bóng mềm hai lớp (trả về object style, có thể spread ra để ghi đè)
export const surface = (opts: { tone?: 'light' | 'dark'; elevation?: number; radius?: number; background?: string } = {}): React.CSSProperties => {
  const tone = opts.tone ?? 'light';
  const dark = tone === 'dark';
  return {
    background: opts.background ?? (dark ? '#18191e' : '#ffffff'),
    border: hairline(0.08, tone),
    borderRadius: opts.radius ?? 14,
    boxShadow: `${innerHighlight(dark ? 0.06 : 0.85)}, ${softShadow(opts.elevation ?? 4, { strength: dark ? 2.6 : 1, color: dark ? '#000000' : '#10121a' })}`,
  };
};

// ───────────────────────── Lớp chồng ─────────────────────────

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Cache texture hạt: mỗi trong 6 seed feTurbulence có một ảnh data-URI nhỏ liền mạch, Chrome chỉ raster một lần
const grainCache = new Map<string, string>();
const grainTile = (variant: number, tile: number, freq: number) => {
  const key = `${variant}|${tile}|${freq}`;
  const hit = grainCache.get(key);
  if (hit) return hit;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>` +
    `<filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/>` +
    `<feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/>` +
    `<feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer></filter>` +
    `<rect width='100%' height='100%' filter='url(#g)'/></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  grainCache.set(key, url);
  return url;
};

// Hạt phim: lớp nhiễu xám phủ kín phần tử cha (absolute inset 0), cứ mỗi step frame đổi texture và độ lệch một lần (xác định).
// Cảnh sáng opacity 0.04–0.08, cảnh tối 0.06–0.12; blend mặc định overlay (cảnh tối có thể thử 'soft-light' / 'screen').
// Công dụng: chống vệt màu ở gradient diện rộng, cho UI phẳng một chút chất phim. Đặt sau nội dung cần phủ (lớp trên).
export const Grain: React.FC<{
  opacity?: number; step?: number; scale?: number; freq?: number;
  blend?: React.CSSProperties['mixBlendMode']; style?: React.CSSProperties;
}> = ({ opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = 'overlay', style }) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / Math.max(1, step));
  const tile = 256;
  const ox = Math.floor(hash(k * 3 + 1) * tile);
  const oy = Math.floor(hash(k * 7 + 2) * tile);
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', opacity, mixBlendMode: blend,
      backgroundImage: grainTile(k % 6, tile, freq), backgroundSize: `${tile * scale}px ${tile * scale}px`,
      backgroundPosition: `${ox}px ${oy}px`, ...style,
    }} />
  );
};

// Vignette: gradient hướng tâm phủ kín phần tử cha để ép mép tối. strength = độ đục tối đa ở bốn góc (0.2 nhẹ / 0.4 vừa / 0.6 nặng),
// inner = tỉ lệ bán kính vùng trung tâm hoàn toàn trong suốt (0–1), color dùng màu tối có sắc độ chứ không phải đen thuần; cx/cy có thể dời tâm sáng (0–1).
export const Vignette: React.FC<{
  strength?: number; inner?: number; color?: string; cx?: number; cy?: number; style?: React.CSSProperties;
}> = ({ strength = 0.35, inner = 0.5, color = '#0b0c12', cx = 0.5, cy = 0.46, style }) => {
  const c = rgb(color);
  const mid = inner + (1 - inner) * 0.55;
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, ` +
        `rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), ` +
        `radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style,
    }} />
  );
};

// Motion blur có hướng: bọc vật thể chuyển động vào trong, làm vệt mờ Gauss dọc theo hướng chuyển động theo tốc độ (px/frame); tốc độ ≈ 0 thì không thêm filter (không tốn chi phí).
// Nguyên lý: lớp ngoài xoay về hướng chuyển động → SVG feGaussianBlur chỉ làm mờ theo trục x cục bộ → lớp trong xoay ngược lại để về vị trí cũ, hướng nào cũng đúng.
// Bản thân là lớp phủ kín absolute inset 0 (phần tử con hãy tự định vị tuyệt đối); amount = mức mờ cho mỗi 1px/frame tốc độ (mặc định 0.45),
// max là trần. Dùng velocity() để tính tốc độ từ hàm vị trí; chỉ có hiệu lực ở đoạn nhanh, đừng để bật suốt.
export const SpeedBlur: React.FC<{
  vx: number; vy?: number; amount?: number; max?: number; children: React.ReactNode; style?: React.CSSProperties;
}> = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
  const rid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const speed = Math.hypot(vx, vy);
  const sd = Math.min(max, speed * amount);
  const fill: React.CSSProperties = { position: 'absolute', inset: 0 };
  if (sd < 0.35) return <div style={{ ...fill, ...style }}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  const id = `speedblur-${rid}`;
  return (
    <div style={{ ...fill, ...style }}>
      <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} edgeMode="none" />
        </filter>
      </svg>
      <div style={{ ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` }}>
        <div style={{ ...fill, transform: `rotate(${-deg}deg)` }}>{children}</div>
      </div>
    </div>
  );
};

// Nền ánh sáng mềm: gradient dọc tương phản thấp + một vệt sáng chính mềm (+ ánh dư màu nhấn tuỳ chọn) + vignette + hạt, thay cho nền màu phẳng chết.
// tone sáng/tối; light = vị trí ánh sáng chính (0–1, mặc định lệch trái trên); accent cho một vệt ánh dư sắc độ rất nhạt; drift>0 thì vệt sáng trôi chậm (biên độ px).
export const Backdrop: React.FC<{
  tone?: 'light' | 'dark'; light?: { x: number; y: number }; accent?: string;
  grain?: number; vignette?: number; drift?: number; style?: React.CSSProperties;
}> = ({ tone = 'light', light = { x: 0.32, y: 0.18 }, accent, grain, vignette, drift = 0, style }) => {
  const frame = useCurrentFrame();
  const dark = tone === 'dark';
  const dx = drift * Math.sin(frame / 90);
  const dy = drift * 0.6 * Math.cos(frame / 110);
  const base = dark
    ? 'linear-gradient(180deg, #13151b 0%, #0c0d11 55%, #08090c 100%)'
    : 'linear-gradient(180deg, #f6f6f4 0%, #efefec 55%, #e8e8e4 100%)';
  const glow = dark ? 'rgba(150,160,200,0.16)' : 'rgba(255,255,255,0.95)';
  const lx = `calc(${light.x * 100}% + ${dx.toFixed(2)}px)`;
  const ly = `calc(${light.y * 100}% + ${dy.toFixed(2)}px)`;
  const tint = accent
    ? `radial-gradient(ellipse 55% 60% at ${(1 - light.x) * 100}% ${(1 - light.y * 0.4) * 100}%, rgba(${rgb(accent)},${dark ? 0.14 : 0.07}) 0%, rgba(${rgb(accent)},0) 70%), `
    : '';
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: base, ...style }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: `${tint}radial-gradient(ellipse 62% 70% at ${lx} ${ly}, ${glow} 0%, rgba(255,255,255,0) 72%)`,
      }} />
      <Vignette strength={vignette ?? (dark ? 0.5 : 0.14)} color={dark ? '#000000' : '#2a2c36'} inner={0.45} />
      {(grain ?? (dark ? 0.08 : 0.05)) > 0 && (
        <Grain opacity={grain ?? (dark ? 0.08 : 0.05)} blend={dark ? 'soft-light' : 'overlay'} />
      )}
    </div>
  );
};
