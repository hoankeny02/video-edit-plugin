// magician-card-flourish — ảo thuật gia tung bài: tia sao xanh loé lên, tấm thẻ được “biến” ra từ ánh sáng,
// tự xoay cực nhanh theo đường cung bay về phía camera, đến vị trí là định hình cứng ngay, sau định hình có một lần sheen quét sáng.
//
// Thiết kế lại lần 2 (xanh nửa đêm · thiệp mời họp báo):
// - look = midnight. Tấm thẻ không còn là poster nền trắng chữ nhỏ, mà là một tấm vé công chiếu “Launch Film” của brand mẫu màu xanh hải quân đậm:
//   huy hiệu ở giữa = biểu tượng brand mẫu, đặt trên những vòng tròn đồng tâm mảnh + kim đường chéo “ở lại trên thẻ” của tia sao mở đầu, chữ lớn Launch / Film +
//   số suất chiếu; mặt thẻ có một lớp foil hologram đổi màu theo góc tự xoay (lúc bay thì chảy sáng, định hình là đóng băng). Mặt sau thẻ là huy hiệu + biểu tượng.
// - Bố cục: thẻ rơi ở 1/3 bên trái khung hình (cx=700, chiều cao thẻ ≈ 86% chiều cao khung), bên phải dành cho một nhóm văn án quảng bá của brand mẫu —
//   sau khi định hình mới lộ từng dòng, đoạn hold có nội dung đang chạy, khung hình như một tấm poster mời hoàn chỉnh.
// - Tia sao (người dùng chốt giá trị qua từng vòng, giữ nguyên): chùm tia hình kim chéo dạng X + chấm sáng nhỏ ở giữa/quầng sáng/gai ngắn toả ra, xoay 90° trong 9f.
//   Điểm loé = điểm rơi của thẻ: khán giả trước hết thấy ánh sáng ở đâu, thẻ sẽ được “biến” ra từ đó, vẽ một vòng cung rồi trở lại đây định hình.
// - Bắn ra: slow-in (14% thời gian đầu chỉ đi 6%) → độ dốc nhảy vọt đá ra → cung giảm tốc cubic ease-out;
//   tự xoay quanh trục đường chéo thẻ đúng 13 vòng nguyên, 60% sau tốc độ góc suy giảm theo luỹ thừa 2.4; số vòng nguyên đảm bảo lúc định hình đúng là mặt trước.
// - Định hình = đóng băng toàn bộ, không nảy lại (cảm giác ảo thuật). Khoảnh khắc chốt: một vòng xung sáng xanh toả ra từ mép thẻ (“tách” một cái),
//   đèn nền sau thẻ sáng lên, đèn chính sân khấu từ tối lên sáng; 8f sau một dải sheen chéo quét qua một lần (cắt vào góc bo, Q4).
//
// Bảng thời gian (30fps, tổng 156f):
//   0–9     tia sao loé lên (9f, sáng dần 2.5f → chớp nhẹ → co sụp, xoay 90°); sân khấu tối đi chỉ còn một chút ánh sáng lạnh
//   9–57    bay 48f: slow-in 7f → bắn ra → cung giảm tốc; CameraMotionBlur chỉ bọc đoạn bay
//   57      định hình cứng; xung sáng 57–79, đèn nền và đèn sân khấu sáng lên 53–85
//   65–91   sheen quét sáng một lần (26f)
//   62–100  văn án bên phải: dòng mày khoảng cách chữ thu lại 63 → tiêu đề hai dòng nổi lên 67/74 → phụ văn từng từ 86
//   104–156 hold: đèn nền thở cực chậm, bụi lơ lửng trôi, ~1.7s cuối là một tấm poster mời hoàn chỉnh
import React, { useId } from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { EASE, FONT, ramp } from '../../_fixtures/Polish';
import { Dust, LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

const L = LOOKS.midnight;

const CARD_W = 380;
const CARD_H = 540;
// Trục đường chéo (hướng đường chéo của chính tấm thẻ, đã chuẩn hoá)
const AX = CARD_W / Math.hypot(CARD_W, CARD_H);
const AY = CARD_H / Math.hypot(CARD_W, CARD_H);

// — Trục thời gian (30fps / 156 frame) —
export const MAGICIAN_CARD_FLOURISH_DURATION = 156;
const TAKEOFF = 9; // hiệu ứng ánh sáng mở đầu 0.3s (9f) rồi thẻ mới cất cánh
const FLASH_END = 12; // đuôi loé biến mất hoàn toàn (co sụp kéo dài thêm 3 frame)
const FLIGHT = 48; // số frame bay
const LAND = TAKEOFF + FLIGHT; // f=57 định hình cứng
const SHEEN_START = LAND + 8; // sau khi định hình ổn 8 frame mới bắt đầu quét sáng
const SHEEN_DUR = 26; // thời lượng quét sáng (một lần)
const TURNS = 13; // tổng số vòng khi bay (số nguyên → lúc định hình đúng mặt trước hướng camera)
const FINAL_SCALE = 1.72; // trạng thái cuối: chiều cao thẻ 540×1.72≈929 ≈ 86% chiều cao khung
const CX = 700; // điểm rơi (= điểm loé)
const CY = 540;
const TEXT_X = 1130; // mép trái văn án bên phải

// Mặt trước thẻ: toạ độ thiết kế 380×540; lớp ngoài bố cục theo ×FINAL_SCALE rồi raster hoá bằng zoom (frame định hình sắc nét nguyên bản, Q2)
const CardFace: React.FC<{ theta: number }> = ({ theta }) => {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, '');
  // Foil hologram: sắc độ chạy theo góc tự xoay (lúc bay chảy sáng, sau định hình theta đóng băng → đứng yên)
  const holo = (theta * 0.9) % 360;
  return (
    <div style={{
      width: CARD_W, height: CARD_H, borderRadius: 24, boxSizing: 'border-box', padding: '22px 24px 24px',
      position: 'relative', overflow: 'hidden', fontFamily: FONT.sans, color: L.ink,
      background: 'linear-gradient(165deg, #16244a 0%, #0d1631 46%, #080d20 100%)',
      boxShadow: 'inset 0 0 0 1px rgba(170,200,255,0.16), inset 0 1px 0 rgba(255,255,255,0.22)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Foil hologram: chỉ một vệt phía trên vùng huy hiệu, chồng screen */}
      <div style={{
        position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.28,
        background: `conic-gradient(from ${holo}deg at 50% 40%, rgba(91,140,255,0.0), rgba(62,230,208,0.5), rgba(91,140,255,0.0), rgba(167,139,250,0.45), rgba(91,140,255,0.0))`,
        WebkitMaskImage: 'radial-gradient(ellipse 70% 46% at 50% 40%, #000 0%, transparent 75%)',
      }} />
      {/* Dòng brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
        <BrandMark size={22} tone="dark" />
        <div style={{ fontFamily: BRAND.font, fontSize: 14, fontWeight: 700, letterSpacing: '0.03em' }}>{BRAND.name}</div>
        <div style={{ marginLeft: 'auto', fontFamily: FONT.mono, fontSize: 11, color: L.ink2, letterSpacing: '0.04em' }}>SC 01 · TAKE 01</div>
      </div>
      {/* Huy hiệu: vòng tròn đồng tâm mảnh + kim đường chéo (“hoá thạch” của tia sao mở đầu) + biểu tượng brand mẫu (bản thân biểu tượng không thêm sáng, quầng sáng phía sau là đèn sân khấu) */}
      <div style={{ flex: 1, position: 'relative' }}>
        <svg viewBox="-190 -150 380 300" width={332} height={262} style={{ position: 'absolute', left: 0, top: 6 }}>
          <defs>
            <radialGradient id={`halo${gid}`}>
              <stop offset="0" stopColor="#5b8cff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#5b8cff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ray${gid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#bcd4ff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#5b8cff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle r={130} fill={`url(#halo${gid})`} />
          {/* Vòng và kim đều bắt đầu từ mép ngoài biểu tượng (≈56 đơn vị) đi ra: biểu tượng là khung ngắm mở, đường không được xuyên qua chỗ hở */}
          {[68, 94, 120].map((r, i) => (
            <circle key={r} r={r} fill="none" stroke={`rgba(170,200,255,${0.18 - i * 0.04})`} strokeWidth={0.8} />
          ))}
          {[-38, 52, 142, 232].map((d, i) => (
            <path key={d} transform={`rotate(${d})`} d={`M 62 -0.9 L ${i % 2 ? 110 : 180} 0 L 62 0.9 Z`} fill={`url(#ray${gid})`} />
          ))}
        </svg>
        {/* Biểu tượng đặt ở tâm svg (svg 332×262 @ top 6, gốc viewBox ở tâm → tâm màn hình (166, 137)) */}
        <BrandMark size={112} tone="dark" style={{ position: 'absolute', left: 166 - 56, top: 6 + 131 - 56 }} />
      </div>
      {/* Tiêu đề */}
      <div style={{ position: 'relative' }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em', color: L.accent, marginBottom: 8 }}>PREMIERE · REEL 01</div>
        <div style={{ fontSize: 58, fontWeight: 760, letterSpacing: '-0.045em', lineHeight: 0.92 }}>Launch</div>
        <div style={{ fontSize: 58, fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 0.98, color: '#c9d6f5' }}>Film</div>
      </div>
      {/* Dòng cuống vé phía dưới */}
      <div style={{
        position: 'relative', display: 'flex', alignItems: 'center', marginTop: 18, paddingTop: 12,
        borderTop: '1px dashed rgba(170,200,255,0.22)', fontFamily: FONT.mono, fontSize: 11, color: L.ink2, letterSpacing: '0.06em',
      }}>
        <span>ADMIT ONE</span>
        <span style={{ marginLeft: 'auto' }}>1920×1080 · 30 FPS</span>
      </div>
    </div>
  );
};

// Mặt sau thẻ: xanh hải quân đậm + huy hiệu mảnh + biểu tượng brand mẫu ở giữa
const CardBack: React.FC = () => (
  <div style={{
    position: 'absolute', inset: 0, borderRadius: 24, overflow: 'hidden',
    background: 'linear-gradient(160deg, #1b2a55 0%, #101a3a 55%, #0a1028 100%)',
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.18)',
  }}>
    <div style={{
      position: 'absolute', inset: 0,
      background:
        'repeating-linear-gradient(45deg, rgba(150,180,255,0.07) 0 1px, transparent 1px 12px), ' +
        'repeating-linear-gradient(-45deg, rgba(150,180,255,0.07) 0 1px, transparent 1px 12px)',
    }} />
    <div style={{
      position: 'absolute', inset: 22, borderRadius: 14, boxShadow: 'inset 0 0 0 1px rgba(200,215,255,0.24)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <BrandMark size={120} tone="dark" />
    </div>
  </div>
);

// — Tia sao mở đầu (hình dạng hội tụ dần qua từng vòng theo ảnh tham khảo IMG_2505 của người dùng, giữ nguyên) —
// Chùm tia kim chéo dạng X (trục dài 840 / trục ngắn 420) + chấm sáng nhỏ ở giữa + quầng xanh + gai ngắn toả ra; xoay 90° trong 9f.
const SpawnFlash: React.FC<{ f: number }> = ({ f }) => {
  const SPIKE_ID = `mcf-needle-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (f > FLASH_END) return null;
  const grow = interpolate(f, [0, 2.5], [0.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const shrink = interpolate(f, [6, TAKEOFF, FLASH_END], [1, 0.3, 0.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) });
  const s = grow * shrink;
  const flicker = 0.94 + 0.06 * (0.5 + 0.5 * Math.sin(f * 1.9) * Math.sin(f * 0.83 + 1.7));
  const opacity = interpolate(f, [0, 1.5, 6, FLASH_END], [0.35, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * flicker;
  const rot = interpolate(f, [0, FLASH_END], [0, 90], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const needle = (deg: number, len: number, w0: number) => (
    <g key={`${deg}-${len}-${w0}`} transform={`rotate(${deg})`}>
      <path d={`M 0 ${-w0 / 2} L ${len} 0 L 0 ${w0 / 2} Z`} fill={`url(#${SPIKE_ID})`} />
      <path d={`M 0 ${-w0 / 2} L ${len} 0 L 0 ${w0 / 2} Z`} fill={`url(#${SPIKE_ID})`} transform="scale(-1,1)" />
    </g>
  );
  return (
    <div style={{ position: 'absolute', left: CX, top: CY, width: 0, height: 0, transform: `scale(${s})`, opacity, pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', left: -13, top: -13, width: 26, height: 26, borderRadius: 13,
        background: 'radial-gradient(circle, #ffffff 0%, rgba(225,245,255,0.95) 45%, rgba(140,215,255,0) 80%)', filter: 'blur(0.6px)',
      }} />
      <div style={{
        position: 'absolute', left: -70, top: -70, width: 140, height: 140, borderRadius: 70,
        background: 'radial-gradient(circle, rgba(90,175,255,0.75) 0%, rgba(50,130,245,0.35) 45%, rgba(40,110,235,0) 75%)', filter: 'blur(4px)',
      }} />
      <svg width={260} height={260} viewBox="-130 -130 260 260" style={{ position: 'absolute', left: -130, top: -130, transform: `rotate(${-rot * 0.6}deg)` }}>
        {[15, 52, 88, 123, 160, 197, 231, 268, 305, 341].map((deg, i) => {
          const ln = 46 + ((i * 37) % 3) * 16;
          return (
            <g key={deg} transform={`rotate(${deg})`} opacity={0.75}>
              <path d={`M 8 -1.1 L ${ln} 0 L 8 1.1 Z`} fill="rgba(150,210,255,0.85)" filter="blur(0.8px)" />
            </g>
          );
        })}
      </svg>
      <svg width={3200} height={3200} viewBox="-1600 -1600 3200 3200" style={{ position: 'absolute', left: -1600, top: -1600, transform: `rotate(${rot}deg)` }}>
        <defs>
          <linearGradient id={SPIKE_ID} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#eaf6ff" stopOpacity="1" />
            <stop offset="0.05" stopColor="#8cc8ff" stopOpacity="0.95" />
            <stop offset="0.3" stopColor="#3f9bff" stopOpacity="0.88" />
            <stop offset="0.62" stopColor="#2277f2" stopOpacity="0.6" />
            <stop offset="0.88" stopColor="#1b64e0" stopOpacity="0.25" />
            <stop offset="1" stopColor="#1a5fd8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g filter="blur(7px)" opacity={0.75}>{needle(-38, 826, 26)}</g>
        <g filter="blur(1.8px)">{needle(-38, 840, 8)}</g>
        {needle(-38, 819, 3)}
        <g filter="blur(5px)" opacity={0.75}>{needle(52, 413, 20)}</g>
        <g filter="blur(1.5px)">{needle(52, 420, 6.5)}</g>
        {needle(52, 410, 2.6)}
      </svg>
    </div>
  );
};

// Trạng thái bay (hàm thuần của frame; sau định hình tEff=1 đóng băng toàn bộ)
const flight = (f: number) => {
  const tEff = Math.min(1, Math.max(0, (f - TAKEOFF) / FLIGHT));
  // Tự xoay: 40% đầu gần như đều và cực nhanh, sau đó suy giảm luỹ thừa 2.4; spinP(1)=1 → vòng nguyên → định hình mặt trước
  const spinP = tEff < 0.4 ? tEff * 1.55 : 0.62 + 0.38 * (1 - Math.pow(1 - (tEff - 0.4) / 0.6, 2.4));
  const theta = TURNS * 360 * Math.min(1, spinP);
  // Hành trình: slow-in (14% thời gian đầu đi 6% hành trình) → bắn ra → giảm tốc cubic ease-out
  const tp = tEff < 0.14 ? 0.06 * (tEff / 0.14) ** 2 : 0.06 + 0.94 * (1 - Math.pow(1 - (tEff - 0.14) / 0.86, 3));
  // Đường cung: xuất phát từ điểm rơi vung lên phải-trên (qua vị trí văn án sau này), rồi thu về điểm rơi
  const arc = Math.sin(tp * Math.PI);
  const cx = CX + arc * 470;
  const cy = CY - arc * 230;
  // Chiều sâu: phối cảnh thật scale=F/(F+z), z từ rất xa đẩy lại gần tới 0
  const FOCAL = 900;
  const z = 14000 * (1 - tp);
  const scale = FINAL_SCALE * (FOCAL / (FOCAL + z));
  return { tEff, theta, cx, cy, scale };
};

const Card: React.FC = () => {
  const f = useCurrentFrame();
  const { theta, cx, cy, scale } = flight(f);
  const facingBack = Math.cos((theta * Math.PI) / 180) < 0;
  const sheenP = ramp(f, SHEEN_START, SHEEN_DUR, EASE.smooth);
  const sheenOn = f >= SHEEN_START && f <= SHEEN_START + SHEEN_DUR;
  const W = CARD_W * FINAL_SCALE;
  const H = CARD_H * FINAL_SCALE;
  const R = 24 * FINAL_SCALE;
  const landed = f >= LAND;
  const sin = Math.sin((theta * Math.PI) / 180);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', left: cx - W / 2, top: cy - H / 2, width: W, height: H,
        transform: `scale(${scale / FINAL_SCALE})`, transformOrigin: '50% 50%', opacity: f >= TAKEOFF ? 1 : 0,
      }}>
        <div style={{
          width: '100%', height: '100%', position: 'relative', borderRadius: R,
          transform: `perspective(${1300 * FINAL_SCALE}px) rotate3d(${AX}, ${AY}, 0, ${theta}deg)`, transformOrigin: '50% 50%',
          // Sau định hình: hai lớp bóng đổ sẫm có sắc độ + một vòng viền sáng xanh cực nhạt
          boxShadow: landed
            ? `0 40px 90px -20px rgba(0,2,10,0.9), 0 12px 30px rgba(0,2,10,0.6), 0 0 0 1px rgba(140,175,255,0.18), 0 0 80px ${alpha(L.accent, 0.22)}`
            : `0 0 70px ${alpha(L.accent, 0.55)}, 0 0 0 1px rgba(160,195,255,0.35)`, // lúc bay: thẻ vẫn mang ánh sáng lúc được biến ra (bị motion blur kéo thành đuôi sáng)
        }}>
          <div style={{ position: 'absolute', inset: 0, zoom: FINAL_SCALE }}>
            <CardFace theta={theta} />
            <div style={{ opacity: facingBack ? 1 : 0, position: 'absolute', inset: 0 }}><CardBack /></div>
          </div>
          {/* Ánh sáng bên động khi đang xoay (dán trên mặt thẻ); sau định hình đóng băng theo theta */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: R, pointerEvents: 'none', mixBlendMode: 'screen',
            background: `linear-gradient(${115 + sin * 30}deg, rgba(255,255,255,0) 30%, rgba(200,220,255,${0.08 + 0.16 * Math.abs(sin)}) 50%, rgba(255,255,255,0) 70%)`,
          }} />
          {/* Sheen một lần sau định hình: dải sáng chéo trái→phải (cắt vào góc bo, Q4) */}
          {sheenOn && (
            <div style={{ position: 'absolute', inset: 0, borderRadius: R, overflow: 'hidden', pointerEvents: 'none' }}>
              <div style={{
                position: 'absolute', top: '-45%', bottom: '-45%', left: `${-70 + sheenP * 215}%`, width: '34%', transform: 'rotate(16deg)',
                background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(210,225,255,0.10) 35%, rgba(235,242,255,0.34) 50%, rgba(210,225,255,0.10) 65%, rgba(255,255,255,0) 100%)',
                mixBlendMode: 'screen',
              }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Xung sáng lúc chốt: một khung bo góc cùng hình với thẻ từ mép thẻ toả ra ngoài và mờ dần (một lần)
const LandPulse: React.FC = () => {
  const f = useCurrentFrame();
  if (f < LAND || f > LAND + 24) return null;
  const p = ramp(f, LAND, 22, EASE.out);
  const W = CARD_W * FINAL_SCALE;
  const H = CARD_H * FINAL_SCALE;
  const grow = 1 + p * 0.14;
  return (
    <div style={{
      position: 'absolute', left: CX - W / 2, top: CY - H / 2, width: W, height: H, borderRadius: 24 * FINAL_SCALE,
      transform: `scale(${grow})`, opacity: (1 - p) * 0.9, pointerEvents: 'none',
      boxShadow: `0 0 0 ${(2.5 - p * 1.5).toFixed(2)}px ${alpha('#9cc0ff', 0.9)}, 0 0 40px ${alpha(L.accent, 0.7)}, inset 0 0 40px ${alpha(L.accent, 0.35)}`,
    }} />
  );
};

// Văn án bên phải: sau định hình mới xuất hiện (dòng mày khoảng cách chữ thu lại → tiêu đề hai dòng nổi lên → phụ văn từng từ)
const Copy: React.FC = () => {
  const f = useCurrentFrame();
  const rule = ramp(f, 62, 22, EASE.snappy);
  return (
    <div style={{ position: 'absolute', left: TEXT_X, top: 300, width: 700, color: L.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 34 }}>
        <div style={{ width: 56 * rule, height: 2, background: L.accent, boxShadow: `0 0 12px ${alpha(L.accent, 0.8)}` }} />
        <TextReveal text="NOW SHOWING" variant="track" start={63} each={20} gap={0.8}
          style={{ ...type(TYPE_LABEL, 700, { caps: true }), letterSpacing: '0.26em', color: L.accent }} />
      </div>
      <div style={{ ...type(132, 780), color: L.ink }}>
        <TextReveal text={'Craft\nthe shot.'} by="line" variant="rise" start={67} each={22} gap={7} />
      </div>
      <div style={{ ...type(36, 420), color: L.ink2, marginTop: 40, maxWidth: 600, lineHeight: 1.38, letterSpacing: '-0.01em' }}>
        <TextReveal text={'Cinematic product videos,\ncrafted by your agent.'} by="word" variant="blur" start={86} each={16} gap={1.6} />
      </div>
    </div>
  );
};
const TYPE_LABEL = 24;

export const MagicianCardFlourish: React.FC = () => {
  const f = useCurrentFrame();
  const moving = f >= TAKEOFF && f <= LAND;
  // Ánh sáng sân khấu: lúc loé thì tối đi (để tia sao thành nguồn sáng duy nhất), trước sau lúc chốt thì sáng lên, đoạn hold thở cực chậm
  const lit = ramp(f, LAND - 6, 30, EASE.out);
  const back = lit * (1 + 0.06 * Math.sin((f - LAND) / 16));
  return (
    <AbsoluteFill style={{ background: L.bg[2] }}>
      <Stage look={L} keyLight={{ x: CX / 1920, y: 0.1 }} fill={null} intensity={0.25 + 0.75 * lit} vignette={0.6}>
        {/* Đèn nền sau thẻ: một quầng sáng xanh sáng lên sau khi chốt */}
        <div style={{
          position: 'absolute', left: CX - 620, top: CY - 560, width: 1240, height: 1120, opacity: back,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.light, 0.38)} 0%, ${alpha(L.light, 0.1)} 42%, ${alpha(L.light, 0)} 70%)`,
        }} />
        <Dust look={L} count={26} seed={7} drift={0.22} opacity={0.35 + 0.35 * lit} />
      </Stage>
      {moving ? (
        <CameraMotionBlur shutterAngle={150} samples={7}>
          <Card />
        </CameraMotionBlur>
      ) : (
        <Card />
      )}
      <LandPulse />
      <Copy />
        {/* Lớp loé độc lập với CameraMotionBlur (chùm kim mảnh xoay sẽ bị lấy mẫu tách thành vệt phân thân) */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <SpawnFlash f={f} />
      </div>
    </AbsoluteFill>
  );
};
