// spotlight-sweep-reveal — Đèn rọi quét chữ: tiêu đề gần như không thấy trong cảnh tối, bị một chiếc đèn rọi đung đưa quét sáng, ánh sáng tới đâu thì sáng tới đó.
//
// Thiết kế lại lần hai (đêm công diễn nhà hát · màn nhung):
// - look = custom "velvet": màn nhung đen đỏ rượu + đèn rọi trắng ấm dây tóc vonfram + điểm nhấn vàng champagne (màu nhà hát thư viện không có).
//   Tiêu đề là chữ serif 220px "Craft the shot." (câu ngắn của brand mẫu, trộn roman + italic, cảm giác poster nhà hát),
//   sáng hết thì thu về wordmark brand mẫu — đêm công chiếu của một video promo.
// - Ánh sáng có vật lý: đầu đèn ở ngay phía trên ngoài khung; đèn rọi như quả lắc — vệt sáng đung đưa dọc một cung lõm xuống (tâm thấp nhất), hai lượt qua lại rồi giảm chấn thu lại,
//   x và vận tốc cùng về 0 dừng ngay giữa (không phải sin thuần phanh gấp). Vệt sáng rọi tới đâu, chữ ở đó (bản sao bản sáng + quầng mềm) và
//   nếp gấp màn (nhung bản sáng) cùng được lộ ra — thứ thường trực trong cảnh tối chỉ có bóng chữ 0.07 và tấm màn gần như không thấy.
// - Bật đèn có "vonfram làm nóng" chớp hai cái (bảng chớp xác định); sau khi dừng vững, vòng sáng như iris của đèn rọi mở ra phủ kín cả dòng tiêu đề =
//   sáng hết rồi đóng khung (khuếch tán out-cubic, chùm sáng tan linear, tiền lệ tách rời), sau đó giữ một lớp màn ấm ánh sáng đỉnh + bụi trôi trong chùm sáng để hold sống.
// - Không gian: màn (viễn cảnh, nếp gấp dọc) → tiêu đề (trung cảnh) → sàn miệng sân khấu (cận cảnh, mép sân khấu highlight + vệt sáng phản chiếu trên sàn).
//
// Bảng thời gian (30fps, tổng 170f):
//   0–4     cảnh tối: màn và bóng chữ gần như không thấy (frame đầu đã có mép sân khấu và ánh dư của đèn đỉnh)
//   4–10    bật đèn: vonfram làm nóng chớp hai cái rồi ổn định
//   8–121   động tác chính: đèn rọi bắt đầu đung đưa từ bên trái, hai lượt rưỡi qua lại (chu kỳ 50f), 1.5 lượt sau giảm chấn thu lại, dừng ở giữa tại 121f
//   121–141 iris mở: vòng sáng 360→1080px (out-cubic), tiêu đề sáng hết; chùm sáng 20f thu tuyến tính thành ánh đỉnh mềm
//   128–152 bám theo: khoảng chữ eyebrow thu lại, phụ đề và hàng brand hiện dần nổi lên
//   152–170 hold: màn ấm ánh đỉnh + bụi trôi chậm, poster sạch
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, Grain, Vignette, bezier, mix, ramp } from '../../_fixtures/Polish';
import { SERIF, alpha, type } from '../../_fixtures/Look';
import { BrandWordmark } from '../../_fixtures/Brand';

export const SPOTLIGHT_SWEEP_REVEAL_DURATION = 170;

// look tuỳ chỉnh "velvet"
const V = {
  bg0: '#1a0a0d', bg1: '#0f0507', bg2: '#070203',
  velvet: '#5a1622', velvetDeep: '#22080c',
  warm: '#ffe6c2', // trắng ấm vonfram
  ink: '#f8efe2',
  gold: '#e3bd7f',
  ink2: '#c9b39d',
};

const CX = 960;
const CY = 470; // đường giữa tiêu đề
const AMP = 600; // biên độ đung đưa
const PERIOD = 50;
const SWING0 = 8; // bắt đầu đung đưa
const SWING_END = SWING0 + PERIOD * 2.25; // 121: θ từ -π/2 đi tới 4π, sin=0 rơi đúng giữa
const IRIS_END = SWING_END + 20; // 141
const LAMP_Y = -160;
const FLOOR_Y = 868; // mép sân khấu
const R0 = 360; // bán kính vòng sáng giai đoạn đung đưa
const outCubic = bezier(0.215, 0.61, 0.355, 1);

const rnd = (i: number) => {
  const s = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return s - Math.floor(s);
};

// Vị trí vệt sáng: quả lắc. θ từ -π/2 (trái nhất) bắt đầu, lượt qua lại đầu đủ biên, sau đó đường bao smooth thu về 0 (x và vận tốc cùng về 0)
const spotAt = (f: number) => {
  const sf = Math.min(Math.max(f, SWING0), SWING_END);
  const th = -Math.PI / 2 + (2 * Math.PI * (sf - SWING0)) / PERIOD;
  const env = 1 - ramp(sf, SWING0 + PERIOD * 0.75, SWING_END - SWING0 - PERIOD * 0.75, EASE.smooth);
  const u = Math.sin(th) * env; // -1..1
  return { x: CX + AMP * u, y: CY + 26 - 44 * u * u }; // cung lõm: tâm thấp nhất
};

// Vonfram làm nóng chớp (4–10f)
const FLICKER = [0, 0.55, 0.15, 0.8, 0.45, 1];
const lampOn = (f: number) => (f < 4 ? 0 : f >= 10 ? 1 : FLICKER[Math.min(5, f - 4)]);

const Title: React.FC<{ color: string; style?: React.CSSProperties }> = ({ color, style }) => (
  <div
    style={{
      position: 'absolute', left: 0, right: 0, top: CY - 130, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center',
      ...style,
    }}
  >
    <div style={{ fontFamily: SERIF, fontSize: 220, fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1, color, whiteSpace: 'nowrap' }}>
      Craft the <span style={{ fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.02em' }}>shot.</span>
    </div>
  </div>
);

// Màn nhung: nếp gấp dọc không đều rộng (chồng ba nhóm chu kỳ) + thanh treo phía trên tối, mép dưới hơi sáng
const CURTAIN =
  `repeating-linear-gradient(90deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0) 46px, rgba(255,210,200,0.10) 70px, rgba(0,0,0,0) 96px, rgba(0,0,0,0.55) 132px),` +
  `repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0.3) 210px, rgba(0,0,0,0) 330px),` +
  `linear-gradient(180deg, ${V.velvetDeep} 0%, ${V.velvet} 55%, #43101a 100%)`;

const Curtain: React.FC<{ opacity: number; style?: React.CSSProperties }> = ({ opacity, style }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: FLOOR_Y, backgroundImage: CURTAIN, opacity, ...style }} />
);

export const SpotlightSweepReveal: React.FC = () => {
  const f = useCurrentFrame();
  const on = lampOn(f);
  const { x, y } = spotAt(f);

  // iris mở + sáng hết (khuếch tán out-cubic); chùm sáng thu thành ánh đỉnh mềm (linear)
  const iris = ramp(f, SWING_END, IRIS_END - SWING_END, outCubic);
  const coneFade = 1 - 0.7 * ramp(f, SWING_END, IRIS_END - SWING_END, EASE.linear);
  const radius = mix(R0, 1080, iris);
  const ry = mix(R0 * 0.92, 480, iris);
  const breathe = 1 + 0.04 * Math.sin(f / 17) * ramp(f, IRIS_END, 20, EASE.smooth);

  const spotMask = `radial-gradient(ellipse ${radius.toFixed(1)}px ${ry.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.35) 72%, transparent 100%)`;
  const maskStyle: React.CSSProperties = { WebkitMaskImage: spotMask, maskImage: spotMask };

  // Chùm sáng: miệng hẹp đầu đèn → hai tiếp điểm trái phải của vệt sáng
  const topHalf = 40;
  const poolHalf = mix(R0 * 1.05, 1300, iris);
  const coneBottom = y + mix(R0 * 0.8, 420, iris);
  const cone = `${CX - topHalf},${LAMP_Y} ${CX + topHalf},${LAMP_Y} ${x + poolHalf},${coneBottom} ${x - poolHalf},${coneBottom}`;

  // Bụi trong chùm sáng: phân bố dọc trục chùm sáng, chậm nổi lên + trôi ngang (xác định)
  const motes = Array.from({ length: 56 }, (_, i) => {
    const u = rnd(i);
    const v = rnd(i + 100) - 0.5;
    const drift = ((f * (0.35 + rnd(i + 200) * 0.5)) % 160) / 160;
    const uu = (u + 1 - drift * 0.4) % 1;
    const yy = mix(LAMP_Y + 120, coneBottom - 40, uu);
    const k = (yy - LAMP_Y) / (coneBottom - LAMP_Y);
    const half = mix(topHalf, poolHalf, k);
    const axisX = mix(CX, x, k);
    const xx = axisX + v * half * 1.6 + Math.sin(f / 23 + i) * 7;
    const r = 0.9 + rnd(i + 300) * 1.8;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (11 + rnd(i + 400) * 9) + i));
    return { xx, yy, r, a: (0.16 + rnd(i + 500) * 0.4) * tw };
  });

  const kicker = ramp(f, SWING_END + 7, 22, EASE.snappy);
  const sub = ramp(f, SWING_END + 13, 22, EASE.snappy);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${V.bg0} 0%, ${V.bg1} 60%, ${V.bg2} 100%)`, overflow: 'hidden', fontFamily: FONT.sans }}>
      {/* Viễn cảnh: màn thường trực cực tối */}
      <Curtain opacity={0.16} />
      {/* Ánh dư đèn đỉnh: một chút ánh ấm lọt ra từ miệng đầu đèn (thường trực, frame đầu đã có) */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 30% 22% at 50% 0%, ${alpha(V.warm, 0.1)} 0%, ${alpha(V.warm, 0)} 100%)` }} />

      {/* Phần màn được chiếu sáng: màn bản sáng, theo mặt nạ vệt sáng */}
      <div style={{ position: 'absolute', inset: 0, opacity: on * breathe, ...maskStyle }}>
        <Curtain opacity={0.95} />
        {/* Nhuộm ánh ấm */}
        <div style={{ position: 'absolute', inset: 0, background: alpha('#ff9a6a', 0.08), mixBlendMode: 'screen' }} />
      </div>

      {/* Sàn miệng sân khấu: cận cảnh */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: FLOOR_Y, bottom: 0, background: 'linear-gradient(180deg, #1c0d0c 0%, #0b0505 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: FLOOR_Y, height: 2, background: `linear-gradient(90deg, transparent, ${alpha(V.warm, 0.14)}, transparent)` }} />
      {/* Vệt sáng trên sàn: mảnh nhỏ nơi đèn rọi rơi xuống mặt sàn */}
      <div
        style={{
          position: 'absolute', inset: 0, opacity: on * coneFade * 0.9,
          background: `radial-gradient(ellipse ${(poolHalf * 0.9).toFixed(0)}px 70px at ${x.toFixed(1)}px ${FLOOR_Y + 60}px, ${alpha(V.warm, 0.22)} 0%, ${alpha(V.warm, 0.06)} 55%, ${alpha(V.warm, 0)} 100%)`,
        }}
      />

      {/* Bóng chữ: 0.07 thường trực trong cảnh tối */}
      <Title color={V.ink} style={{ opacity: 0.07 }} />

      {/* Chùm sáng: thể tích sáng mép mềm + bụi */}
      <div style={{ position: 'absolute', inset: 0, opacity: on * coneFade }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="ssr-beam" x1="0" y1={LAMP_Y} x2="0" y2={coneBottom} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={V.warm} stopOpacity="0.26" />
              <stop offset="0.6" stopColor={V.warm} stopOpacity="0.07" />
              <stop offset="1" stopColor={V.warm} stopOpacity="0" />
            </linearGradient>
            <filter id="ssr-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <clipPath id="ssr-clip">
              <polygon points={cone} />
            </clipPath>
          </defs>
          <polygon points={cone} fill="url(#ssr-beam)" filter="url(#ssr-soft)" />
          <g clipPath="url(#ssr-clip)">
            {motes.map((m, i) => (
              <circle key={i} cx={m.xx} cy={m.yy} r={m.r} fill={V.warm} opacity={m.a} />
            ))}
          </g>
        </svg>
      </div>

      {/* Vệt sáng trên tường: ellipse trắng ấm, lõi cứng hơn một chút + mép mềm dài */}
      <div
        style={{
          position: 'absolute', inset: 0, opacity: on * mix(1, 0.55, iris) * breathe,
          background: `radial-gradient(ellipse ${(radius * 1.2).toFixed(0)}px ${(ry * 1.1).toFixed(0)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${alpha(V.warm, 0.16)} 0%, ${alpha(V.warm, 0.07)} 48%, ${alpha(V.warm, 0)} 100%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Tiêu đề bản sáng: theo mặt nạ vệt sáng; bên dưới lót một lớp quầng mềm cùng mặt nạ (mép chữ được chiếu sáng hơi tràn sáng) */}
      <div style={{ position: 'absolute', inset: 0, opacity: on, ...maskStyle }}>
        <Title color={V.warm} style={{ filter: 'blur(16px)', opacity: 0.5 }} />
        <Title color={V.ink} />
      </div>

      {/* Eyebrow + phụ đề (vào sau khi sáng hết) */}
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: CY - 210, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22,
          opacity: kicker, ...type(24, 650, { caps: true }), letterSpacing: `${mix(0.62, 0.36, kicker).toFixed(3)}em`, color: V.gold,
        }}
      >
        <span style={{ width: mix(0, 70, kicker), height: 1, background: alpha(V.gold, 0.6) }} />
        Tonight · World premiere
        <span style={{ width: mix(0, 70, kicker), height: 1, background: alpha(V.gold, 0.6) }} />
      </div>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: CY + 170, textAlign: 'center',
          opacity: sub, transform: `translateY(${mix(18, 0, sub).toFixed(1)}px)`,
        }}
      >
        <div style={{ ...type(44, 450), color: V.ink2 }}>
          Cinematic product videos, crafted by your agent.
        </div>
        <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', opacity: ramp(f, SWING_END + 22, 18, EASE.out) }}>
          <BrandWordmark size={30} tone="dark" color={V.ink} markScale={1.7} gap={14} />
        </div>
      </div>

      <Vignette strength={0.62} inner={0.36} color="#050102" />
      <Grain opacity={0.09} blend="soft-light" />
    </AbsoluteFill>
  );
};
