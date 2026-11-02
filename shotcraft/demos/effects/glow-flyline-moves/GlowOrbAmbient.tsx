// glow-orb-ambient — Quầng sáng thở trong cảnh tối — ba quầng sáng lớn trôi hữu cơ, viền thẻ giữa toả sáng theo quầng sáng gần nhất tiến lại.
//
// Thiết kế lại lần hai (thuỷ triều biển sâu · thẻ kính mờ):
// - look = custom "abyss": nền đen biển sâu ngả cyan, ba quầng sáng = cyan thuỷ triều (ánh sáng chính) / xanh biển sâu / một quầng san hô nhỏ (điểm nhấn ấm duy nhất).
//   Quầng sáng không còn là khối xám blur(100px) mà là gradient xuyên tâm nhiều tầng 1200 / 1000 / 760px (chồng screen, không dùng blur thời gian thực).
// - Nhân vật chính là một thẻ kính mờ 1100×600 (backdrop blur + tăng bão hoà): khi quầng sáng trôi qua sau thẻ, màu thật sự thấm qua kính
//   nhuộm lên mặt thẻ — thẻ và quầng sáng "quen biết" nhau chứ không chỉ nhờ phát sáng ngoài. Quầng sáng ngoài lấy màu và khoảng cách của quầng sáng gần nhất, ngoài ra có một đường
//   viền định hướng mảnh như sợi tóc, góc xoay theo quầng sáng chủ đạo, chỉ sáng ở phía được chiếu.
// - Nội dung là thẻ xem trước video thành phẩm của brand mẫu (vòng brand được thay từ app hỗ trợ giấc ngủ "Nocta"): biểu tượng brand mẫu + wordmark, tiêu đề 160px
//   "Launch film", mô tả điểm bán 36px, 64 thanh sóng âm phập phồng chậm theo thuỷ triều + thời gian còn lại 64px monospace (mỗi giây nhảy một lần) —
//   khung hình đang thở, nhưng toàn là chuyển động chậm.
// - Nhịp: vào nhanh, thở dài, thu chậm. Thẻ nâng lên từ mờ sang rõ ở 8–34f (snappy), chữ bám theo từng dòng; quầng sáng và sóng âm dùng chung một
//   "thời gian thuỷ triều", hội tụ giảm tốc out-sine ở 115–145f (độ dốc ban đầu = 1, vận tốc liên tục), sau đó đứng yên thật sự 25f.
//
// Bảng thời gian (30fps, tổng 170f):
//   0–24     quầng sáng sáng lên từ chỗ tối (frame 1 đã có ánh mờ)
//   8–34     thẻ nâng lên: translateY 48→0, scale 0.96→1, hiện dần
//   18–56    chữ trong thẻ: tiêu đề lộ blur từng chữ (từ 18f) → mô tả (32f) → thanh sóng âm mọc từ trái sang phải (36–60f)
//   0–115    trôi tốc độ bình thường (chu kỳ 96–150f xen kẽ không đều, tổng biên độ ≥ 260px)
//   115–145  thời gian thuỷ triều hội tụ out-sine rồi đóng băng; máy đẩy rất chậm 1→1.03 dừng cùng lúc
//   145–170  đứng yên thật sự hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, Grain, Vignette, ramp } from '../../_fixtures/Polish';
import { TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const GLOW_ORB_AMBIENT_DURATION = 170; // ~5.7s: sáng lên → trôi → hội tụ 115–145f → 25f cuối đứng yên thật sự

// look tuỳ chỉnh "abyss": đen xanh cyan biển sâu + cyan thuỷ triều / xanh biển sâu / san hô
const C = {
  bg: ['#071a1e', '#041114', '#02090b'],
  ink: '#eefaf7', ink2: '#a3c2bd', ink3: '#5f807b',
  teal: '#1fd1b2', blue: '#2f6bff', coral: '#ff7059',
};

const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2 + 10;
const CARD_W = 1100;
const CARD_H = 600;

const h = (n: number) => {
  const s = Math.sin(n * 127.3) * 43758.5453;
  return s - Math.floor(s);
};
const TAU = Math.PI * 2;

type Orb = { size: number; peak: number; c: string; bx: number; by: number; p1: number; p2: number; ax: number; ay: number; seed: number };
const ORBS: Orb[] = [
  { size: 1200, peak: 0.55, c: C.teal, bx: 560, by: 360, p1: 118, p2: 150, ax: 300, ay: 200, seed: 1 },
  { size: 1000, peak: 0.5, c: C.blue, bx: 1420, by: 660, p1: 132, p2: 96, ax: 280, ay: 190, seed: 2 },
  { size: 760, peak: 0.42, c: C.coral, bx: 1240, by: 220, p1: 104, p2: 142, ax: 300, ay: 160, seed: 3 },
];

const orbPos = (o: Orb, t: number) => {
  const f1 = h(o.seed * 7 + 1) * TAU, f2 = h(o.seed * 7 + 2) * TAU, f3 = h(o.seed * 7 + 3) * TAU, f4 = h(o.seed * 7 + 4) * TAU;
  return {
    x: o.bx + o.ax * (0.62 * Math.sin((TAU * t) / o.p1 + f1) + 0.38 * Math.sin((TAU * t) / o.p2 + f2)),
    y: o.by + o.ay * (0.6 * Math.sin((TAU * t) / o.p2 + f3) + 0.4 * Math.sin((TAU * t) / o.p1 + f4)),
  };
};

// Thời gian thuỷ triều: 0–115 cùng tốc độ với frame; 115–145 giảm tốc out-sine (A = 60/π để độ dốc ban đầu = 1, vận tốc liên tục); sau đó đóng băng
const T0 = 115, TS = 30;
const tide = (f: number) => (f <= T0 ? f : T0 + (2 * TS / Math.PI) * Math.sin((Math.PI / 2) * Math.min(1, (f - T0) / TS)));

// Chiều cao thanh sóng âm (hàm thuần của thời gian thuỷ triều → khi hội tụ cùng dừng)
const BARS = 64;
const barH = (i: number, t: number) => {
  const x = i / (BARS - 1);
  const env = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, x * 1.05)) ** 0.8;
  const w = 0.5 + 0.28 * Math.sin(i * 0.42 + t / 9) + 0.16 * Math.sin(i * 1.13 - t / 14) + 0.06 * Math.sin(i * 2.7 + t / 5);
  return Math.max(0.08, env * w);
};


export const GlowOrbAmbient: React.FC = () => {
  const f = useCurrentFrame();
  const t = tide(f);

  const orbIn = 0.35 + 0.65 * ramp(f, 0, 24, EASE.out);
  const cardIn = ramp(f, 8, 26, EASE.snappy);
  const cam = 1 + 0.03 * ramp(f, 0, 145, EASE.smooth);

  const pos = ORBS.map((o) => orbPos(o, t));

  // Viền thẻ: khoảng cách quầng sáng gần nhất → cường độ phát sáng (lấy max có trọng số theo đỉnh); quầng sáng chủ đạo quyết định hướng và màu của viền
  let glowK = 0, lead = 0;
  ORBS.forEach((o, i) => {
    const d = Math.hypot(pos[i].x - CX, pos[i].y - CY);
    const p = Math.min(1, Math.max(0, (760 - d) / 520));
    const g = p * (o.peak / 0.55);
    if (g > glowK) { glowK = g; lead = i; }
  });
  const leadC = ORBS[lead].c;
  const lp = pos[lead];
  const ang = (Math.atan2(lp.x - CX, -(lp.y - CY)) * 180) / Math.PI;
  const gAng = (ang + 180).toFixed(1); // gradient 0% rơi ở phía hướng về ánh sáng

  // Thời gian còn lại: mỗi giây nhảy một lần (một video ra mắt ~45s, sau khi hội tụ dừng ở 00:38)
  const secs = 42 - Math.floor(Math.min(f, 145) / 30);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  const barsIn = (i: number) => ramp(f, 36 + i * 0.36, 14, EASE.snappy);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg[0]} 0%, ${C.bg[1]} 55%, ${C.bg[2]} 100%)`, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${CX}px ${CY}px` }}>
        {/* Quầng sáng: gradient xuyên tâm nhiều tầng (không blur thời gian thực), chồng screen */}
        {ORBS.map((o, i) => (
          <div key={i} style={{
            position: 'absolute', left: pos[i].x - o.size / 2, top: pos[i].y - o.size / 2, width: o.size, height: o.size, borderRadius: '50%',
            background: `radial-gradient(circle closest-side, ${alpha(o.c, o.peak)} 0%, ${alpha(o.c, o.peak * 0.62)} 22%, ${alpha(o.c, o.peak * 0.3)} 48%, ${alpha(o.c, o.peak * 0.1)} 72%, ${alpha(o.c, 0)} 100%)`,
            opacity: orbIn, mixBlendMode: 'screen',
          }} />
        ))}
        {/* Chấm lưới nhỏ nền xa (đẩy cùng máy quay, cho chiều sâu một điểm tham chiếu) */}
        <div style={{
          position: 'absolute', inset: -40, opacity: 0.5,
          backgroundImage: `radial-gradient(circle, ${alpha('#cffff4', 0.12)} 1.2px, transparent 1.6px)`, backgroundSize: '40px 40px',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)', maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)',
        }} />

        {/* Nhân vật chính: thẻ kính mờ */}
        <div style={{
          position: 'absolute', left: CX - CARD_W / 2, top: CY - CARD_H / 2, width: CARD_W, height: CARD_H, borderRadius: 44,
          // Lưu ý: tổ tiên của thẻ kính không được có filter / opacity<1 (sẽ thành backdrop root, trong kính không thấy quầng sáng) —
          // độ trong suốt khi vào đặt ở chính lớp kính, lớp ngoài chỉ làm transform
          transform: `translateY(${(1 - cardIn) * 48}px) scale(${0.96 + 0.04 * cardIn})`,
          boxShadow: `0 0 ${(90 * glowK).toFixed(1)}px ${(8 * glowK).toFixed(1)}px ${alpha(leadC, 0.32 * glowK)}, 0 50px 120px -30px rgba(0,0,0,0.85)`,
        }}>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 44, overflow: 'hidden', opacity: Math.min(1, cardIn * 1.3),
            background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.035) 45%, rgba(255,255,255,0.05) 100%)',
            backdropFilter: 'blur(44px) saturate(1.5)', WebkitBackdropFilter: 'blur(44px) saturate(1.5)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1.5px 0 rgba(255,255,255,0.18)',
          }}>
            {/* Ánh dư thẻ được chiếu sáng: phía hướng quầng sáng chủ đạo */}
            <div style={{ position: 'absolute', inset: 0, opacity: 0.7 * glowK, background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.16)} 0%, ${alpha(leadC, 0)} 55%)` }} />

            {/* Thanh trên */}
            <div style={{ position: 'absolute', left: 64, right: 64, top: 56, display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(f, 14, 14, EASE.out) }}>
              <BrandMark size={56} tone="dark" />
              <div style={{ ...type(36, 650), fontFamily: BRAND.font, letterSpacing: '0.03em', color: C.ink }}>{BRAND.name}</div>
              <div style={{
                marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 40,
                background: 'rgba(255,255,255,0.07)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)', ...type(32, 550), color: C.ink2,
              }}>
                <div style={{ width: 12, height: 12, borderRadius: 6, background: C.teal, boxShadow: `0 0 12px ${C.teal}` }} />
                Now playing
              </div>
            </div>

            {/* Tiêu đề + mô tả */}
            <div style={{ position: 'absolute', left: 60, top: 150 }}>
              <TextReveal text="Launch film" by="char" variant="blur" start={18} each={20} gap={2.2} style={{ ...type(160, 650), letterSpacing: '-0.045em', color: C.ink }} />
            </div>
            <div style={{ position: 'absolute', left: 66, top: 334 }}>
              <TextReveal text="Beat-synced cuts · film-grade SFX" by="word" variant="blur" start={32} each={16} gap={2.5} style={{ ...type(36, 450), color: C.ink2 }} />
            </div>

            {/* Thanh sóng âm + thời gian còn lại */}
            <div style={{ position: 'absolute', left: 66, bottom: 64, width: 700, height: 96, display: 'flex', alignItems: 'center', gap: 5 }}>
              {Array.from({ length: BARS }, (_, i) => {
                const k = barsIn(i);
                const played = i < 22;
                return (
                  <div key={i} style={{
                    width: 6, height: Math.max(6, 96 * barH(i, t) * k), borderRadius: 3,
                    background: played ? C.ink : alpha(C.ink, 0.28), opacity: k,
                  }} />
                );
              })}
            </div>
            <div style={{ position: 'absolute', right: 64, bottom: 58, textAlign: 'right', opacity: ramp(f, 40, 16, EASE.out) }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 64, fontWeight: 500, color: C.ink, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                {mm}:{ss}
              </div>
              <div style={{ ...type(28, 500, { caps: true }), letterSpacing: '0.14em', color: C.ink3, marginTop: 12 }}>Remaining</div>
            </div>
          </div>
          {/* Viền định hướng: viền gradient mảnh như sợi tóc, chỉ sáng ở phía hướng quầng sáng chủ đạo */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 44, padding: 1.5, boxSizing: 'border-box', pointerEvents: 'none', opacity: cardIn,
            background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.2 + 0.75 * glowK)} 0%, rgba(255,255,255,${(0.14 * glowK).toFixed(3)}) 35%, rgba(255,255,255,0) 62%)`,
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude',
          }} />
        </div>
      </AbsoluteFill>
      <Vignette strength={0.5} inner={0.4} color="#010506" />
      <Grain opacity={0.1} blend="soft-light" />
    </AbsoluteFill>
  );
};
