// Khung xung kích lệch bản in (riso-misregistration-hit) — ngay lúc tiêu đề đập dừng thì tách thành hai "bản in" đơn sắc
// (mix-blend-mode: multiply chồng lên giấy), như in riso bị lệch bản; hai bản lệch ngược chiều (x là chính, y một chút)
// theo dao động tắt dần offset = A·cos(ωt)·exp(-t/τ) rung hai nhịp, frame 72 cắt cứng về khớp bản, kèm xung scale 4f để thu cảnh.
//
// Thiết kế lại lần hai (poster biểu diễn riso hai màu · hồng huỳnh quang × xanh):
// - Bảng màu custom: giấy báo tái chế #f3eee2 + hai màu mực riso — hồng huỳnh quang FLUO #ff4fa3 và xanh BLUE #1f5fc4.
//   Khi hai bản khớp, multiply chồng thành màu mực tím đậm (cùng một nét chữ, hai bản trùng nhau), khi lệch thì một bên hồng một bên xanh thành viền màu — đúng viền xơ riso kinh điển.
// - Bố cục: poster lưới Thuỵ Sĩ (poster riso quảng bá của brand mẫu). Hai dòng chữ đen 300px canh trái "CRAFT IT / LOUD." đè lên bên phải
//   một mặt trời halftone lớn (bản hồng, đường kính chấm nhỏ dần theo khoảng cách ly tâm = halftone thật), phần ghi bản in ở trên, ba cột thông tin điểm bán ở dưới (bản xanh). Chỉ tiêu đề hai bản mới lệch,
//   các phần tử nền giữ khớp bản (cả khung hình vỡ hết sẽ đọc thành lỗi chứ không phải in ấn).
// - Nhịp: mở đầu mặt trời như được con lăn mực lăn lên giấy (lau vào từ trên xuống 0–16f), cột thông tin hạ vị trí lệch nhịp → tiêu đề 8f ease-in đập vào
//   → cùng frame trúng thì tách bản + cả trang một nhịp khựng 1.2% → 44f dao động tắt dần → 72f cắt cứng về khớp bản + con dấu tròn "ON REGISTER" đóng xuống
//   (tâm con dấu là biểu tượng brand mẫu bản đơn sắc — BRAND.md quy định in đơn sắc dùng bản mono, in một màu xanh)
//   → 44f hold sạch (đẩy máy rất chậm).
//
// Bảng thời gian (30fps, tổng 120f):
//   0–18    chuẩn bị: giấy, phần ghi bản in có ngay ở frame 1; mặt trời con lăn mực lau vào 0–16f; cột thông tin dưới nâng lên lệch nhịp 4–18f
//   20–28   động tác chính: tiêu đề đập vào từ ngoài khung bên phải ease-in(cubic) (nhoè hướng theo vận tốc), trúng ở 28f
//   28–71   dư chấn: hai bản dao động tắt dần ngược chiều (chu kỳ 18f, τ 60f, trước 72f vẫn còn ~11px sai lệch của một bản)
//   72–76   khớp bản: cắt cứng về 0 + 4f scale 1.03→1; con dấu tròn đóng xuống ở 72f (scale 1.5→1, 4f)
//   76–120  hold 44f: máy smooth đẩy rất chậm 1.000→1.012 (~110f hội tụ), đoạn cuối từng frame gần như giống hệt
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, Grain, SpeedBlur, Vignette, bezier, mix, ramp, velocity } from '../../_fixtures/Polish';
import { BRAND, MARK_PATHS } from '../../_fixtures/Brand';

export const RISO_MISREGISTRATION_HIT_DURATION = 120;

const HIT = 28; // frame trúng khi đập dừng
const SNAP = 72; // frame hai bản khớp lại làm một
const AX = 20; // biên độ lệch x của một bản (hai bản ngược chiều → tổng tách ~40px; với chữ lớn 300px mới cảm nhận được)
const AY = 8; // biên độ lệch y của một bản (một chút, giống như không khớp bản hơn)
const OMEGA = (2 * Math.PI) / 18; // chu kỳ dao động 18f, rung hai nhịp rưỡi trong 44f
const TAU = 60; // tắt dần chậm: trước frame 72 vẫn còn sai lệch thấy được, bị cắt cứng về 0 "phạch" một cái

const PAPER = '#f3eee2'; // giấy báo tái chế
const FLUO = '#ff4fa3'; // bản hồng huỳnh quang riso
const BLUE = '#1f5fc4'; // bản xanh riso
const inCubic = bezier(0.55, 0.055, 0.675, 0.19);
const SANS = FONT.sans;

// Bản in đơn sắc: cùng nét chữ, đổi được màu, lệch được, multiply chồng lên giấy
const Plate: React.FC<{ color: string; dx: number; dy: number; scale?: number }> = ({ color, dx, dy, scale = 1 }) => (
  <div style={{
    position: 'absolute', left: 120, top: 250,
    transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale})`, transformOrigin: '30% 60%',
    mixBlendMode: 'multiply', color, fontFamily: SANS, fontWeight: 900, fontSize: 300, lineHeight: 0.84,
    letterSpacing: '-0.045em', whiteSpace: 'nowrap',
  }}>
    {/* F và nét ngang đỉnh T ở khoảng chữ −0.045em vừa chạm nhau, khử răng cưa sẽ để lại một khe mảnh như sợi tóc — sau F thu thêm 0.01em cho hai nét chồng lên nhau */}
    <div>CRA<span style={{ marginRight: '-0.01em' }}>F</span>T IT</div>
    <div>LOUD.</div>
  </div>
);

// Mặt trời chấm halftone: bản hồng, chấm xếp theo lưới, đường kính chấm nhỏ dần theo khoảng cách ly tâm (halftone thật, không phải mảng chấm bằng nhau)
const SUN_R = 372;
const SUN_STEP = 22;
const SUN_DOTS = (() => {
  const out: { x: number; y: number; r: number }[] = [];
  const n = Math.ceil(SUN_R / SUN_STEP);
  for (let iy = -n; iy <= n; iy++) {
    for (let ix = -n; ix <= n; ix++) {
      // Góc lưới 45°: hàng lẻ lệch nửa ô
      const x = ix * SUN_STEP + (iy % 2 ? SUN_STEP / 2 : 0);
      const y = iy * SUN_STEP * 0.866;
      const d = Math.hypot(x, y) / SUN_R;
      if (d > 1) continue;
      const tone = 1 - Math.pow(d, 2.4); // tâm đặc, mép đường kính chấm thu về 0 (đường viền là hình tròn, không phải lục giác của lưới)
      const r = (SUN_STEP / 2) * 1.1 * Math.sqrt(tone);
      if (r > 0.9) out.push({ x, y, r });
    }
  }
  return out;
})();

const Sun: React.FC<{ reveal: number }> = ({ reveal }) => (
  <svg width={SUN_R * 2 + 40} height={SUN_R * 2 + 40} viewBox={`${-SUN_R - 20} ${-SUN_R - 20} ${SUN_R * 2 + 40} ${SUN_R * 2 + 40}`}
    style={{
      position: 'absolute', left: 1090, top: 108, mixBlendMode: 'multiply',
      // Con lăn mực lau vào: mặt nạ cạnh cứng từ trên xuống (in ấn là lăn qua một lần, không phải hiện dần)
      clipPath: `inset(0 0 ${((1 - reveal) * 100).toFixed(2)}% 0)`,
    }}>
    <g fill={FLUO}>
      {SUN_DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} />)}
    </g>
  </svg>
);

// Dấu chữ thập khớp bản (dấu căn chỉnh in ấn): neo bố cảnh tĩnh
const RegMark: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - 20, top: y - 20, mixBlendMode: 'multiply' }}>
    <g fill="none" stroke={BLUE} strokeWidth={1.6} opacity={0.75}>
      <circle cx={20} cy={20} r={9} />
      <path d="M20 1 V39 M1 20 H39" />
    </g>
  </svg>
);

// Con dấu tròn: "ON REGISTER" đóng xuống ngay frame khớp bản (bản xanh, chữ vòng + biểu tượng brand mẫu đơn sắc ở tâm; biểu tượng xoay ngược lại 14° để giữ thẳng đứng)
const Stamp: React.FC<{ s: number; o: number }> = ({ s, o }) => (
  <svg width={300} height={300} viewBox="-130 -130 260 260"
    style={{ position: 'absolute', left: 1480, top: 500, mixBlendMode: 'multiply', opacity: o, transform: `rotate(-14deg) scale(${s.toFixed(4)})` }}>
    <defs>
      <path id="rmh-ring" d="M -88 0 A 88 88 0 1 1 88 0 A 88 88 0 1 1 -88 0" />
    </defs>
    <g fill="none" stroke={BLUE} strokeWidth={5}>
      <circle r={122} />
      <circle r={66} strokeWidth={3} />
    </g>
    <text fill={BLUE} style={{ fontFamily: FONT.mono, fontSize: 28, fontWeight: 700 }}>
      <textPath href="#rmh-ring" textLength={540} lengthAdjust="spacing">ON REGISTER ✶ {BRAND.short.toUpperCase()} ✶</textPath>
    </text>
    {/* Khung nội dung biểu tượng x16–120 / y16–112, tâm (68,64); thu về rộng ~66px đặt vào vòng trong r66 */}
    <g transform="rotate(14) scale(0.64) translate(-68 -64)" fill={BLUE}>
      <path d={MARK_PATHS.frame} />
      <path d={MARK_PATHS.cut} />
    </g>
  </svg>
);

// Dịch chuyển đập vào: ngoài khung bên phải 1700px → 0, 8f ease-in(cubic) (tăng tốc đập dừng)
const slideAt = (f: number) => mix(1700, 0, ramp(f, 20, HIT - 20, inCubic));

export const RisoMisregistrationHit: React.FC = () => {
  const frame = useCurrentFrame();

  const split = frame >= HIT && frame < SNAP;
  const slideX = frame < HIT ? slideAt(frame) : 0;
  const vx = frame >= 20 && frame < HIT ? velocity(slideAt, frame) : 0;

  // Đường bao dao động lệch: t tính từ lúc trúng, cosin tắt dần; frame 72 cắt cứng về 0
  const t = frame - HIT;
  const m = split ? Math.cos(OMEGA * t) * Math.exp(-t / TAU) : 0;
  const dx = AX * m;
  const dy = AY * m;

  // Xung khớp bản: từ 72f, 4f scale 1.03 → 1
  const pulse = frame >= SNAP && frame < SNAP + 4 ? 1 + 0.03 * (1 - (frame - SNAP) / 4) : 1;
  // Khựng khi trúng: cả trang 1.2% vào đúng một frame, hạ theo hàm mũ (ngoài cửa sổ 10f chính xác bằng 1)
  const th = frame - HIT;
  const kick = th >= 0 && th < 10 ? 1 + 0.012 * Math.exp(-th / 2.5) : 1;
  // Máy quay: smooth đẩy rất chậm, hội tụ ở 110f
  const cam = 1 + 0.012 * ramp(frame, 0, 110, EASE.smooth);

  // Con dấu tròn: đóng xuống ở 72f, 4f ép từ 1.5 về 1 (ease-out), sau đó đứng yên
  const sp = ramp(frame, SNAP, 4, EASE.out);
  const stampS = frame < SNAP ? 1.5 : mix(1.5, 1, sp);
  const stampO = frame < SNAP ? 0 : Math.min(1, sp * 2.5);

  const sunReveal = ramp(frame, 0, 16, EASE.swift);
  const info = (i: number) => {
    const p = ramp(frame, 4 + i * 4, 14, EASE.snappy);
    return { opacity: p, transform: `translateY(${((1 - p) * 26).toFixed(2)}px)` };
  };

  return (
    <div style={{ width: 1920, height: 1080, background: PAPER, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${(cam * kick).toFixed(5)})`, transformOrigin: '40% 50%' }}>
        {/* Mặt giấy: tâm hơi sáng + sợi giấy tĩnh (multiply) */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 72% 70% at 42% 44%, #f8f4ea 0%, #f3eee2 58%, #e8e1d1 100%)' }} />
        <Grain opacity={0.11} step={100000} scale={2.4} freq={0.55} blend="multiply" />

        <Sun reveal={sunReveal} />

        {/* Phần ghi bản in: dấu chữ thập khớp bản bốn góc + thanh trên (bản xanh) */}
        <RegMark x={64} y={64} />
        <RegMark x={1856} y={64} />
        <RegMark x={64} y={1016} />
        <RegMark x={1856} y={1016} />
        <div style={{
          position: 'absolute', left: 120, right: 120, top: 104, display: 'flex', justifyContent: 'space-between',
          fontFamily: FONT.mono, fontSize: 26, fontWeight: 600, letterSpacing: '0.12em', color: BLUE, mixBlendMode: 'multiply',
          opacity: ramp(frame, 0, 10, EASE.out),
        }}>
          <span>{BRAND.name.toUpperCase()} — Nº 07</span>
          <span>TWO-COLOUR RISO · 1 OF 300</span>
        </div>
        <div style={{ position: 'absolute', left: 120, right: 120, top: 150, height: 4, background: BLUE, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: `scaleX(${ramp(frame, 0, 18, EASE.snappy).toFixed(4)})` }} />

        {/* Thông tin biểu diễn ba cột ở dưới (bản xanh) */}
        <div style={{ position: 'absolute', left: 120, right: 120, top: 878, height: 4, background: BLUE, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: `scaleX(${ramp(frame, 2, 18, EASE.snappy).toFixed(4)})` }} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 906, display: 'grid', gridTemplateColumns: '1.25fr 1fr 1fr', gap: 48, color: BLUE, mixBlendMode: 'multiply' }}>
          {[
            ['SHOT RECIPE CARDS', 'Cinematic product films'],
            ['ONE PROMPT', 'To a finished promo'],
            ['BUILT ON REMOTION', 'For Claude Code & Codex'],
          ].map(([a, b], i) => (
            <div key={i} style={info(i)}>
              <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 850, letterSpacing: '-0.01em', lineHeight: 1.1 }}>{a}</div>
              <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 450, letterSpacing: '-0.01em', lineHeight: 1.35, marginTop: 6 }}>{b}</div>
            </div>
          ))}
        </div>

        {/* Đập vào: hai bản trùng nhau (trạng thái khớp bản) bay ngang cả khối, kèm nhoè chuyển động theo hướng */}
        {frame >= 20 && frame < HIT && (
          <SpeedBlur vx={vx} amount={0.09} max={34}>
            <div style={{ position: 'absolute', inset: 0, transform: `translateX(${slideX.toFixed(1)}px)` }}>
              <Plate color={FLUO} dx={0} dy={0} />
              <Plate color={BLUE} dx={0} dy={0} />
            </div>
          </SpeedBlur>
        )}

        {/* Hai bản lệch: bản hồng và bản xanh lệch ngược chiều, multiply chồng ra "bóng đôi in chồng"; sau khi khớp bản hai bản về 0 trùng thành tím đậm */}
        {frame >= HIT && (
          <>
            <Plate color={FLUO} dx={-dx} dy={dy} scale={pulse} />
            <Plate color={BLUE} dx={dx} dy={-dy} scale={pulse} />
          </>
        )}

        <Stamp s={stampS} o={stampO} />
      </div>

      {/* Hạt mực: nhiễu mịn screen làm khối mực có những chấm trắng không đều kiểu riso (tĩnh) + vignette nâu ấm */}
      <Grain opacity={0.2} step={100000} freq={1.25} blend="screen" />
      <Vignette strength={0.13} inner={0.55} color="#5a4a32" />
    </div>
  );
};
