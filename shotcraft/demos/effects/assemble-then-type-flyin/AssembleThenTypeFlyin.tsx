// assemble-then-type-flyin — Khung xương trước, chữ sau: trang "tự mọc ra"
//
// Thiết kế lại lần hai (cảnh tối than chì · vàng phim · trang ra mắt):
// - look = graphite (cảnh tối gần đơn sắc, accent2 vàng phim làm màu nhấn duy nhất). Khung hình sau khi thành hình là trang ra mắt của brand mẫu:
//   thanh điều hướng kính (biểu tượng brand mẫu + wordmark brand mẫu), tiêu đề lớn serif 112px "Frame motion. / Craft the shot."
//   (shot. là chữ nghiêng màu vàng), câu mô tả, CTA vàng + nút phụ viền nét, ba khối chỉ số; bên phải là một thẻ "bàn chỉnh màu" 640×760
//   (nửa trên là một khung hình phim, nửa dưới là ba bánh xe màu LIFT / GAMMA / GAIN).
// - Thủ pháp hai đoạn không đổi, tách chiều riêng:
//   ① Đoạn khung xương 6–50f: 10 mảnh khung xương không chữ (khung, khối màu, đường phân cách, vòng bánh xe màu) bay vào phẳng từ ngoài khung 120–420px,
//      overshoot vượt đà khớp vào + xoay ±7° chỉnh lại, nhoè chuyển động theo hướng tuỳ vận tốc thật; khung hình mở đầu đã có đường tham chiếu bố cục 12 cột.
//   ② Đoạn chữ 58–128f: mỗi ký tự mang dx ±260 / dy ±200 / dz −200→−760 / rotateX/Y/Z ±120–190° theo hạt giống xác định,
//      lật nhào hạ vị trí dưới perspective(900px), xa mờ gần rõ; tiêu đề lớn trước, điều hướng và mô tả sau, cuối cùng là chú thích nhỏ mono.
//      Khoảng cách chữ trong khối tự thích ứng theo số chữ, đảm bảo tất cả hạ vị trí xong trước 128f.
// - Nét kết thúc (tín hiệu "chốt" sau khi hạ vị trí): CTA từ viền nét được cấp điện thành nền đặc màu vàng; khung hình phim từ mảnh xám log phẳng bị một đường
//   lau dọc "chỉnh màu" thành thành phẩm vàng ấm — hô ứng với tiêu đề.
//
// Bảng thời gian (30fps, tổng 168f):
//   0–8     đường tham chiếu bố cục vào vị trí (frame 1 đã có hình)
//   6–50    khung xương bay vào (10 mảnh, khoảng cách cất cánh dày trước thưa sau)
//   50–58   dừng nửa nhịp: khung xương đủ rồi, đường tham chiếu nhạt đi (điểm ngắt ngữ nghĩa giữa hai đoạn)
//   58–128  chữ 3D hạ vị trí từng ký tự (chữ lớn 58/66 → điều hướng/mô tả 76–92 → chỉ số 96–102 → chú thích nhỏ 104–114)
//   118–146 CTA cấp điện, khung hình phim lau chỉnh màu (124–146), điểm điều khiển bánh xe màu đồng bộ từ trung tính đẩy sang vị trí lệch màu
//   128–168 hold (40f): cả trang đẩy lại gần rất chậm 1.5%
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, ramp } from '../../_fixtures/Polish';
import { LOOKS, SERIF, Stage, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const ASSEMBLE_THEN_TYPE_FLYIN_DURATION = 168;

const L = LOOKS.graphite;
const GOLD = L.accent2;

const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── Mảnh khung xương (không chữ): from = dịch chuyển điểm bay vào, rot = xoay ban đầu, at = frame cất cánh ─────────────
type Shell = { from: [number, number]; rot: number; at: number };
const SHELL_DUR = 16;
const SH: Record<string, Shell> = {
  nav: { from: [0, -180], rot: 0, at: 6 },
  card: { from: [420, 40], rot: 6, at: 10 },
  logo: { from: [-220, -80], rot: -7, at: 15 },
  wheels: { from: [260, 220], rot: 5, at: 19 },
  divider: { from: [-320, 0], rot: 0, at: 23 },
  cta: { from: [-160, 200], rot: -5, at: 27 },
  ghost: { from: [120, 220], rot: 4, at: 31 },
  stat1: { from: [-240, 260], rot: -6, at: 35 },
  stat2: { from: [0, 300], rot: 3, at: 39 },
  stat3: { from: [220, 280], rot: 6, at: 44 },
};

// ───────────── Khối chữ: hạ vị trí 3D từng ký tự ─────────────
type Seg = { s: string; color?: string; italic?: boolean };
type Block = { x: number; y: number; start: number; style: React.CSSProperties; segs: Seg[]; w?: number; align?: 'center' | 'right' };
const MONO = FONT.mono;
const BLOCKS: Block[] = [
  { x: 120, y: 298, start: 58, style: { fontFamily: SERIF, fontSize: 112, fontWeight: 400, letterSpacing: '-0.025em', color: L.ink, lineHeight: 1 }, segs: [{ s: 'Frame motion.' }] },
  { x: 120, y: 424, start: 66, style: { fontFamily: SERIF, fontSize: 112, fontWeight: 400, letterSpacing: '-0.025em', color: L.ink, lineHeight: 1, fontStyle: 'italic' }, segs: [{ s: 'Craft the ' }, { s: 'shot.', color: GOLD }] },
  { x: 196, y: 82, start: 76, style: { ...type(34, 700), fontFamily: BRAND.font, letterSpacing: '0.03em', color: L.ink }, segs: [{ s: BRAND.name }] },
  { x: 1104, y: 86, start: 79, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: 'Shots' }] },
  { x: 1224, y: 86, start: 80, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: 'Workbench' }] },
  { x: 1414, y: 86, start: 81, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: 'Gallery' }] },
  { x: 1574, y: 86, w: 202, align: 'center', start: 84, style: { ...type(28, 650), color: L.ink }, segs: [{ s: 'Install' }] },
  { x: 120, y: 246, start: 86, style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: '0.12em', color: GOLD }, segs: [{ s: 'AGENT SKILL · BUILT ON REMOTION' }] },
  { x: 120, y: 604, start: 88, style: { ...type(36, 400), color: L.ink2 }, segs: [{ s: 'Cinematic product videos, crafted by your agent.' }] },
  { x: 120, y: 719, w: 320, align: 'center', start: 92, style: { ...type(32, 650), color: '#16120a' }, segs: [{ s: 'Make a promo' }] },
  { x: 466, y: 719, w: 320, align: 'center', start: 95, style: { ...type(32, 550), color: L.ink }, segs: [{ s: 'Watch the reel' }] },
  { x: 150, y: 862, start: 96, style: { ...type(56, 750), color: L.ink }, segs: [{ s: '1 prompt' }] },
  { x: 488, y: 862, start: 99, style: { ...type(56, 750), color: L.ink }, segs: [{ s: '2.5D' }] },
  { x: 826, y: 862, start: 102, style: { ...type(56, 750), color: L.ink }, segs: [{ s: '30 fps' }] },
  { x: 150, y: 934, start: 104, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.12em', color: L.ink3 }, segs: [{ s: 'TO A FULL PROMO' }] },
  { x: 488, y: 934, start: 106, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.12em', color: L.ink3 }, segs: [{ s: 'CAMERA MOVES' }] },
  { x: 826, y: 934, start: 108, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.12em', color: L.ink3 }, segs: [{ s: 'BEAT-SYNCED CUTS' }] },
  { x: 1196, y: 252, start: 110, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.1em', color: alpha('#ffffff', 0.85) }, segs: [{ s: 'SHOT 04 · DOLLY IN' }] },
  { x: 1160, y: 908, w: 213, align: 'center', start: 112, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.14em', color: L.ink2 }, segs: [{ s: 'LIFT' }] },
  { x: 1373, y: 908, w: 214, align: 'center', start: 113, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.14em', color: L.ink2 }, segs: [{ s: 'GAMMA' }] },
  { x: 1587, y: 908, w: 213, align: 'center', start: 114, style: { fontFamily: MONO, fontSize: 22, letterSpacing: '0.14em', color: L.ink2 }, segs: [{ s: 'GAIN' }] },
];
const TEXT_END = 128; // giới hạn trên frame hạ vị trí của ký tự cuối mỗi khối
const CHAR_DUR = 16;

type CharP = { dx: number; dy: number; dz: number; rx: number; ry: number; rz: number };
let seedK = 0;
const CHAR_PARAMS: CharP[][][] = BLOCKS.map((b) =>
  b.segs.map((sg) =>
    Array.from(sg.s, () => {
      const k = seedK++;
      return {
        dx: (rand(k) - 0.5) * 520, dy: (rand(k + 50) - 0.5) * 400, dz: -200 - rand(k + 99) * 560,
        rx: (rand(k + 7) - 0.5) * 340, ry: (rand(k + 13) - 0.5) * 380, rz: (rand(k + 23) - 0.5) * 240,
      };
    }),
  ),
);

const FlyBlock: React.FC<{ b: Block; bi: number; frame: number }> = ({ b, bi, frame }) => {
  const n = CHAR_PARAMS[bi].reduce((a, s) => a + s.length, 0);
  const step = Math.min(1.6, Math.max(0.35, (TEXT_END - b.start - CHAR_DUR) / n));
  let ci = 0;
  return (
    <div style={{
      position: 'absolute', left: b.x, top: b.y, width: b.w, textAlign: b.align, whiteSpace: 'nowrap', ...b.style,
    }}>
      {b.segs.map((sg, si) => (
        <span key={si} style={{ color: sg.color, fontStyle: sg.italic ? 'italic' : undefined }}>
          {Array.from(sg.s, (ch, k) => {
            const c = CHAR_PARAMS[bi][si][k];
            const ft = b.start + ci++ * step;
            const a = ramp(frame, ft, CHAR_DUR, EASE.snappy);
            const far = (1 - a) * (1 - a);
            const blur = far * (1 + (-c.dz / 760) * 7);
            const glyph = ch === ' ' ? ' ' : ch; // khoảng trắng nhét thành khoảng trắng không ngắt dòng, nếu không span rỗng inline-block có độ rộng về 0
            return (
              <span key={k} style={{
                display: 'inline-block', opacity: a > 0 ? Math.min(1, a * 1.8) : 0,
                filter: a > 0 && a < 1 && blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : undefined,
                transform: a >= 1 ? 'none' :
                  `perspective(900px) translate3d(${((1 - a) * c.dx).toFixed(1)}px,${((1 - a) * c.dy).toFixed(1)}px,${((1 - a) * c.dz).toFixed(1)}px) ` +
                  `rotateX(${((1 - a) * c.rx).toFixed(1)}deg) rotateY(${((1 - a) * c.ry).toFixed(1)}deg) rotateZ(${((1 - a) * c.rz).toFixed(1)}deg)`,
              }}>
                {glyph}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

// Chất liệu bảng: tối có sắc độ + viền trắng độ trong suốt thấp + highlight trong ở trên + hai lớp bóng mềm
const PANEL: React.CSSProperties = {
  background: 'linear-gradient(180deg, #1d1e22 0%, #16171a 100%)',
  border: '1px solid rgba(255,255,255,0.09)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 4px rgba(0,0,0,0.5), 0 30px 60px -24px rgba(0,0,0,0.85)',
};

// Khung hình phim: bầu trời hoàng hôn + mặt trời treo thấp + ba lớp bóng núi + phản chiếu mặt nước (gradient thuần / SVG, graded điều khiển mảnh xám log ↔ thành phẩm)
const FilmStill: React.FC<{ graded: boolean }> = ({ graded }) => (
  <div style={{
    position: 'absolute', inset: 0,
    filter: graded ? 'saturate(1.15) contrast(1.08)' : 'saturate(0.12) contrast(0.62) brightness(1.18)',
    background: 'linear-gradient(180deg, #1c2a3a 0%, #6b5a5a 38%, #e09a52 60%, #f2c27a 66%, #3a2a22 67%, #1a1410 100%)',
  }}>
    <div style={{ position: 'absolute', left: 300, top: 196, width: 120, height: 120, borderRadius: 60, background: 'radial-gradient(circle, #fff1cf 0%, #ffd58a 45%, rgba(255,190,110,0) 72%)' }} />
    <svg width={640} height={500} viewBox="0 0 640 500" style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d="M0 300 L80 262 L150 284 L240 236 L330 276 L420 244 L520 280 L640 250 L640 340 L0 340 Z" fill="#7a5040" opacity={0.7} />
      <path d="M0 322 L110 292 L210 314 L300 286 L400 318 L500 296 L640 318 L640 340 L0 340 Z" fill="#4a3028" />
      <rect x={0} y={334} width={640} height={166} fill={`url(#water${graded ? 'g' : 'l'})`} />
      <defs>
        <linearGradient id={`water${graded ? 'g' : 'l'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c47a3c" />
          <stop offset="0.25" stopColor="#4a3226" />
          <stop offset="1" stopColor="#120d0a" />
        </linearGradient>
      </defs>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={338 - i * 6} y={346 + i * 18} width={44 + i * 12} height={3} rx={1.5} fill="#ffd9a0" opacity={0.55 - i * 0.07} />
      ))}
    </svg>
  </div>
);

const Wheel: React.FC<{ cx: number; hue: string; dot: [number, number]; k: number }> = ({ cx, hue, dot, k }) => (
  <div style={{ position: 'absolute', left: cx - 74, top: 0, width: 148, height: 148 }}>
    <div style={{
      position: 'absolute', inset: 0, borderRadius: '50%',
      background: `conic-gradient(from 90deg, #c95a5a, #c9b25a, #5ac97a, #5ab2c9, #6a5ac9, #c95ab2, #c95a5a)`, opacity: 0.55,
      WebkitMaskImage: 'radial-gradient(circle, transparent 54%, #000 56%, #000 70%, transparent 71%)',
      maskImage: 'radial-gradient(circle, transparent 54%, #000 56%, #000 70%, transparent 71%)',
    }} />
    <div style={{ position: 'absolute', inset: 26, borderRadius: '50%', background: 'radial-gradient(circle, #2a2b30 0%, #1a1b1f 100%)', border: '1px solid rgba(255,255,255,0.08)' }} />
    <div style={{ position: 'absolute', left: 74 + dot[0] * k - 9, top: 74 + dot[1] * k - 9, width: 18, height: 18, borderRadius: 9, background: hue, boxShadow: `0 0 0 3px rgba(0,0,0,0.5), 0 0 12px ${hue}` }} />
  </div>
);

export const AssembleThenTypeFlyin: React.FC = () => {
  const frame = useCurrentFrame();

  const shellAt = (s: Shell, f: number) => {
    const a = ramp(f, s.at, SHELL_DUR, EASE.overshoot);
    return { x: (1 - a) * s.from[0], y: (1 - a) * s.from[1], r: (1 - ramp(f, s.at, SHELL_DUR + 4, EASE.snappy)) * s.rot };
  };
  const shelled = (s: Shell, style: React.CSSProperties, children?: React.ReactNode) => {
    if (frame < s.at) return null;
    const p = shellAt(s, frame);
    const p0 = shellAt(s, frame - 0.5);
    const p1 = shellAt(s, frame + 0.5);
    const op = Math.min(1, ramp(frame, s.at, 6, EASE.out) * 1.2);
    return (
      <SpeedBlur vx={p1.x - p0.x} vy={p1.y - p0.y} amount={0.32} max={18}>
        <div style={{ position: 'absolute', opacity: op, transform: `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.r.toFixed(2)}deg)`, ...style }}>
          {children}
        </div>
      </SpeedBlur>
    );
  };

  const guides = 1 - 0.75 * ramp(frame, 48, 14, EASE.out);
  const ctaOn = ramp(frame, 118, 14, EASE.out);
  const wipe = ramp(frame, 124, 22, EASE.swift); // lau chỉnh màu khung hình phim 0→1 (trái→phải)
  const push = 1 + 0.015 * ramp(frame, 120, 48, EASE.smooth);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: FONT.sans, background: L.bg[2] }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.05 }} fill={{ x: 0.85, y: 0.55 }} intensity={0.75} breathe={0.3}>
        {/* Đường tham chiếu bố cục 12 cột: frame 1 đã có, khung xương đủ thì nhạt đi */}
        <div style={{ position: 'absolute', inset: 0, opacity: guides }}>
          {Array.from({ length: 13 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: 120 + i * 140, top: 0, width: 1, height: 1080, background: 'rgba(255,255,255,0.045)' }} />
          ))}
          {[64, 220, 600, 840, 990].map((y) => (
            <div key={y} style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 1, background: 'rgba(255,255,255,0.04)' }} />
          ))}
        </div>
      </Stage>

      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: '50% 50%' }}>
        {/* ── Đoạn khung xương ── */}
        {shelled(SH.nav, { ...PANEL, left: 120, top: 64, width: 1680, height: 80, borderRadius: 24, background: 'linear-gradient(180deg, rgba(40,41,46,0.75), rgba(26,27,30,0.75))' },
          <div style={{
            position: 'absolute', right: 12, top: 12, width: 202, height: 56, borderRadius: 16, boxSizing: 'border-box',
            border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.05)',
          }} />,
        )}
        {shelled(SH.logo, { left: 140, top: 84, width: 40, height: 40 },
          // Biểu tượng brand (brand mẫu): bay vào như một mảnh khung xương không chữ, bản chữ trắng nền tối
          <BrandMark size={40} tone="dark" />,
        )}
        {shelled(SH.card, { ...PANEL, left: 1160, top: 220, width: 640, height: 760, borderRadius: 30, overflow: 'hidden' }, <>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 500, overflow: 'hidden' }}>
            <FilmStill graded={false} />
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)` }}>
              <FilmStill graded />
            </div>
            {wipe > 0 && wipe < 1 && (
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: wipe * 640 - 1, width: 2, background: GOLD, boxShadow: `0 0 18px ${alpha(GOLD, 0.9)}` }} />
            )}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120, background: 'linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))' }} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 500, width: 640, height: 1, background: 'rgba(255,255,255,0.08)' }} />
        </>)}
        {shelled(SH.wheels, { left: 1160, top: 744, width: 640, height: 150 }, <>
          {/* Điểm điều khiển bánh xe màu: mảnh xám log thì ở giữa (trung tính), lúc lau chỉnh màu đồng bộ đẩy sang vị trí lệch màu riêng của từng cái */}
          <Wheel cx={106} hue="#7fb2ff" dot={[-16, 22]} k={wipe} />
          <Wheel cx={320} hue="#f2d9a8" dot={[12, -10]} k={wipe} />
          <Wheel cx={534} hue={GOLD} dot={[24, -20]} k={wipe} />
        </>)}
        {shelled(SH.divider, { left: 120, top: 572, width: 980, height: 1, background: `linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0))` })}
        {shelled(SH.cta, {
          left: 120, top: 700, width: 320, height: 80, borderRadius: 40, boxSizing: 'border-box',
          border: `1.5px solid ${alpha(GOLD, 0.5 + 0.5 * ctaOn)}`,
          background: `linear-gradient(180deg, ${alpha('#f0d6a2', 0.06 + 0.94 * ctaOn)}, ${alpha(GOLD, 0.04 + 0.96 * ctaOn)})`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,${(0.1 + 0.35 * ctaOn).toFixed(2)}), 0 16px 40px -14px ${alpha(GOLD, 0.55 * ctaOn)}`,
        })}
        {shelled(SH.ghost, { left: 466, top: 700, width: 320, height: 80, borderRadius: 40, boxSizing: 'border-box', border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.03)' })}
        {(['stat1', 'stat2', 'stat3'] as const).map((k, i) =>
          <React.Fragment key={k}>{shelled(SH[k], { ...PANEL, left: 120 + i * 338, top: 836, width: 314, height: 144, borderRadius: 22 })}</React.Fragment>,
        )}

        {/* ── Đoạn chữ: lật 3D hạ vị trí từng ký tự ── */}
        {BLOCKS.map((b, bi) => {
          const text = bi === 9 ? { ...b, style: { ...b.style, color: ctaOn > 0.5 ? '#16120a' : '#f0d6a2' } } : b; // chữ CTA theo cấp điện từ vàng chuyển sang tối
          return <FlyBlock key={bi} b={text} bi={bi} frame={frame} />;
        })}
      </div>
    </div>
  );
};
