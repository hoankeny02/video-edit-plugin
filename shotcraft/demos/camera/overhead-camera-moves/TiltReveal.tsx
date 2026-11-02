// tilt-reveal | hé lộ bằng ngẩng (thiết kế lại lần hai)
// Thủ pháp không đổi: cả trang rotateX nằm phẳng, lúc mở đầu chỉ thấy một dải hẹp phối cảnh ở mép trên, máy "ngẩng đầu" về chính, nội dung từng hàng ập vào tầm nhìn.
//
// Quyết định thiết kế
// - look: midnight (xanh đêm sâu · xanh điện). Mở đầu là một "đường chân trời" trong đêm đen — mép trên ở đầu xa của trang nằm phẳng chỉ còn lại một
//   dải hẹp phát sáng (một đường sáng trắng xanh ở mép trên đầu xa + quầng xanh rộng), như tia sáng đầu tiên trên đường chân trời.
// - Thân chính: bảng điều khiển render nền tối của brand mẫu thiết kế riêng cho cảnh quay — thanh trên (biểu tượng + wordmark), tiêu đề lớn 120px "Renders are up 38%",
//   một biểu đồ vùng phát sáng chạy ngang toàn bề rộng, ba KPI số lớn 76px. Ít phần tử, chữ lớn, tương phản mạnh, khi dừng chính là một poster.
//   Trang dừng trong khung hình có chừa mép (0.84 lần), bốn phía thấy được ánh sáng sân khấu, dưới chân có một vùng quầng xanh "phản chiếu mặt đất".
// - Đường máy: trang quay quanh bản lề ở mép dưới, mặt chính hướng lên nằm phẳng (điểm nhìn ở phía trên trang, chữ trong dải hẹp là chữ thuận), rotateX 86°→−2.2° vượt quá→0° nâng thẳng,
//   cùng một tiến độ p điều khiển zoom 2.5→0.84, vị trí bản lề, độ cao điểm nhìn, khoảng cách phối cảnh; vũng sáng nền và bụi trôi hạ xuống theo thị sai ngược với góc ngẩng — đọc thành "camera ngẩng đầu" chứ không phải trang đang xoay.
// - Ánh sáng: trong lúc nâng lên, một dải phản chiếu gương quét từ mép trên xuống mép dưới của trang (phản xạ vật lý khi góc lướt thay đổi, Q4: nhân vật chính một lần,
//   cắt theo bo góc); đường gấp khúc phát sáng của biểu đồ vùng được vẽ ra ở nửa sau lúc nâng, khi dừng thì điểm cuối sáng lên một chấm sáng.
// - Q2: phóng to không dùng transform scale, mà dàn bố cục theo hệ số đích + raster bằng CSS zoom, rồi dùng rotateX'·scaleY tương đương để khôi phục phối cảnh;
//   khi nằm phẳng thì theo tỉ lệ nén dọc làm tiền blur chống răng cưa chỉ theo chiều dọc, tự tắt trước khi đọc rõ được.
//
// Bảng thời gian (30fps, tổng 120f)
//   0–20   chuẩn bị: dải hẹp đã có trong khung (frame 1 đã có đường sáng đó), creep rất chậm 86°→83°, đèn nền từ tối sang sáng
//   20–60  ngẩng đầu 40f: in-out bất đối xứng (khởi động mềm, giữa nhanh, cuối tốc độ bằng không), lao đến đỉnh vượt quá −2.2°;
//          vài frame nhanh nhất có motion blur dọc; 32–62 dải phản chiếu gương quét qua trang
//   60–70  về 0° mềm (smooth) — máy dừng
//   38–82  đường gấp khúc biểu đồ vùng được vẽ ra (out, có một đầu bút phát sáng), 80f điểm cuối sáng lên chấm sáng; ba ô KPI nổi lên lệch nhịp và sáng dần (hàng trễ hơn tấm nền một nhịp)
//   70–120 hold 50f: đẩy gần rất chậm 1→1.018, đèn nền thở, frame cuối là poster hoàn chỉnh
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Dust, LOOKS, Stage, alpha, type } from '../../_fixtures/Look';
import { EASE, FONT, SpeedBlur, mix, ramp } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const TILT_REVEAL_DURATION = 120;

const L = LOOKS.midnight;

const HOLD = 20; // creep chuẩn bị kết thúc
const MOVE = 40; // nâng chính 20→60
const SETTLE = 10; // hạ lại sau vượt quá 60→70
const FROM = 86; // góc cúi khi nằm phẳng (trang quay quanh bản lề mép dưới ngả ra xa, mặt chính hướng lên)
const CREEP = 3 / 86; // đoạn chuẩn bị nâng trước 3°
const OVER = 1 + 2.2 / 86; // nâng chính vượt qua 0° đến +2.2°
const S0 = 2.5; // hệ số phóng khi nằm phẳng (dải hẹp đủ rộng, đủ gần)
const S1 = 0.84; // hệ số khi dừng: bốn phía trang chừa ra sân khấu
const BOT0 = 600; // y màn hình của bản lề (mép dưới trang) khi nằm phẳng — dải hẹp rơi gần đường giữa khung hình
const BOT1 = 540 + (1080 * S1) / 2 - 18; // mép dưới trang khi dừng (hơi lệch lên, chừa chỗ cho phản chiếu dưới chân)
const PAGE_R = 26; // bo góc trang (px trang 1x)

// Thời gian → tư thế (hàm thuần; tốc độ tính bằng sai phân trung tâm). Góc đi theo q có vượt quá, zoom/dịch chuyển/phối cảnh đi theo p không vượt quá
const poseAt = (f: number) => {
  const creep = ramp(f, 0, HOLD, EASE.smooth) * CREEP;
  const lift = ramp(f, HOLD, MOVE, EASE.swift);
  const q = mix(creep, OVER, lift) - (OVER - 1) * ramp(f, HOLD + MOVE, SETTLE, EASE.smooth);
  const p = mix(creep, 1, lift);
  return {
    p,
    rotX: FROM * (1 - q),
    scale: mix(S0, S1, p),
    bot: mix(BOT0, BOT1, p),
    eye: mix(BOT0 - 300, 520, p), // độ cao điểm nhìn: khi nằm phẳng ở phía trên trang (nhìn từ trên xuống thấy mặt chính), khi dừng quay về tâm khung hình
    persp: mix(700, 1500, p),
  };
};

// ───────────── Trang: bảng điều khiển render nền tối của brand mẫu (toạ độ thiết kế 1920×1080) ─────────────

// Dữ liệu biểu đồ vùng (xác định): tăng chậm + hai lần tụt + nước rút cuối
const SERIES = [22, 26, 24, 31, 35, 33, 38, 44, 41, 47, 52, 49, 55, 61, 58, 66, 71, 69, 78, 86];
const CH = { x: 0, y: 0, w: 1600, h: 300 };
const pt = (i: number) => {
  const x = CH.x + (i / (SERIES.length - 1)) * CH.w;
  const y = CH.y + CH.h - (SERIES[i] / 100) * CH.h;
  return [x, y] as const;
};
// Catmull-Rom → bezier bậc ba, làm mượt đường gấp khúc
const linePath = (() => {
  let d = '';
  for (let i = 0; i < SERIES.length; i++) {
    const [x, y] = pt(i);
    if (i === 0) { d += `M${x},${y}`; continue; }
    const [x0, y0] = pt(Math.max(0, i - 2));
    const [x1, y1] = pt(i - 1);
    const [x3, y3] = pt(Math.min(SERIES.length - 1, i + 1));
    d += ` C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
  }
  return d;
})();
const areaPath = `${linePath} L${CH.w},${CH.h} L0,${CH.h} Z`;

const KPIS = [
  { k: 'Frames rendered', v: '4.82M', d: '+38%' },
  { k: 'Shots rendered', v: '12,480', d: '+2.1k' },
  { k: 'Cuts on the beat', v: '99.1%', d: '+1.4 pts' },
];

const DashboardPage: React.FC<{ draw: number; dot: number; rows: number[] }> = ({ draw, dot, rows }) => {
  const [lx, ly] = pt(SERIES.length - 1);
  return (
    <div style={{
      position: 'absolute', inset: 0, borderRadius: PAGE_R, overflow: 'hidden', fontFamily: FONT.sans,
      background: `linear-gradient(180deg, #121a2e 0%, ${L.surface} 46%, #0c1222 100%)`,
      boxShadow: `inset 0 0 0 1.5px ${L.line}, inset 0 1.5px 0 rgba(200,215,255,0.16)`,
    }}>
      {/* thanh trên: mép dưới một đường kẻ mảnh xanh điện — khi nằm phẳng nó chính là "đường chân trời" lúc mở đầu */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 0, height: 104, display: 'flex', alignItems: 'center',
        padding: '0 64px', gap: 22, background: 'rgba(160,190,255,0.035)',
      }}>
        <BrandMark size={48} tone="dark" style={{ flex: 'none' }} />
        <div style={{ ...type(36, 700), fontFamily: BRAND.font, letterSpacing: '0.03em', color: L.ink }}>{BRAND.name}</div>
        <div style={{ display: 'flex', gap: 44, marginLeft: 72, ...type(28, 550), color: L.ink3 }}>
          <span style={{ color: L.ink }}>Overview</span><span>Shots</span><span>Renders</span><span>Gallery</span>
        </div>
        <div style={{
          marginLeft: 'auto', padding: '12px 26px', borderRadius: 999, border: `1.5px solid ${L.line}`,
          ...type(26, 550), color: L.ink2, background: 'rgba(160,190,255,0.05)',
        }}>Last 12 months</div>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: 'linear-gradient(135deg,#5b8cff,#3ee6d0)', boxShadow: `0 0 0 3px ${L.surface}` }} />
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 103, height: 2,
        background: `linear-gradient(90deg, ${alpha(L.accent, 0)} 0%, ${L.accent} 22%, #b9cdff 50%, ${L.accent} 78%, ${alpha(L.accent, 0)} 100%)`,
        boxShadow: `0 0 18px ${alpha(L.accent, 0.8)}`,
      }} />

      {/* vùng tiêu đề */}
      <div style={{ position: 'absolute', left: 120, top: 168, opacity: rows[0], transform: `translateY(${(1 - rows[0]) * 18}px)` }}>
        <div style={{ ...type(26, 650, { caps: true }), color: L.accent, letterSpacing: '0.2em' }}>Render studio · Q3 Overview</div>
        <div style={{ ...type(TYPE_H1, 760), color: L.ink, marginTop: 26 }}>
          Renders are up <span style={{ color: L.accent, textShadow: `0 0 40px ${alpha(L.accent, 0.45)}` }}>38%</span>
        </div>
      </div>

      {/* biểu đồ vùng: chạy ngang toàn bề rộng */}
      <div style={{ position: 'absolute', left: 160, top: 420, width: CH.w, height: CH.h + 60, opacity: rows[1] }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <div key={g} style={{ position: 'absolute', left: 0, right: 0, top: CH.h * (1 - g), height: 1.5, background: L.line }} />
        ))}
        <svg width={CH.w} height={CH.h} viewBox={`0 0 ${CH.w} ${CH.h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id="mer-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={L.accent} stopOpacity={0.38} />
              <stop offset="1" stopColor={L.accent} stopOpacity={0} />
            </linearGradient>
            <clipPath id="mer-clip"><rect x={-10} y={-40} width={(CH.w + 20) * draw} height={CH.h + 80} /></clipPath>
          </defs>
          <g clipPath="url(#mer-clip)">
            <path d={areaPath} fill="url(#mer-area)" />
            <path d={linePath} fill="none" stroke={alpha(L.accent, 0.35)} strokeWidth={14} strokeLinecap="round" style={{ filter: 'blur(8px)' }} />
            <path d={linePath} fill="none" stroke="#a9c1ff" strokeWidth={5} strokeLinecap="round" />
          </g>
          {draw > 0.02 && draw < 0.995 && (() => {
            const i = Math.min(SERIES.length - 1, draw * (SERIES.length - 1));
            const i0 = Math.floor(i), i1 = Math.min(SERIES.length - 1, i0 + 1);
            const [ax, ay] = pt(i0), [bx, by] = pt(i1);
            const hx = ax + (bx - ax) * (i - i0), hy = ay + (by - ay) * (i - i0);
            return <circle cx={hx} cy={hy} r={9} fill="#e6edff" style={{ filter: `drop-shadow(0 0 10px ${L.accent})` }} />;
          })()}
          {dot > 0 && (
            <g opacity={dot}>
              <circle cx={lx} cy={ly} r={34 * dot} fill={alpha(L.accent, 0.18)} />
              <circle cx={lx} cy={ly} r={11} fill="#e6edff" stroke={L.accent} strokeWidth={5} />
            </g>
          )}
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: CH.h + 22, display: 'flex', justifyContent: 'space-between', ...type(24, 550, { caps: true }), color: L.ink3, letterSpacing: '0.14em' }}>
          {['Oct', 'Dec', 'Feb', 'Apr', 'Jun', 'Sep'].map((m) => <span key={m}>{m}</span>)}
        </div>
      </div>

      {/* ba ô KPI: số lớn + mức tăng */}
      <div style={{ position: 'absolute', left: 120, right: 120, top: 830, display: 'flex', gap: 40 }}>
        {KPIS.map((k, i) => (
          <div key={k.k} style={{
            flex: 1, height: 190, borderRadius: 22, padding: '30px 38px', boxSizing: 'border-box',
            background: `linear-gradient(180deg, ${L.surface2} 0%, rgba(23,32,54,0.6) 100%)`,
            boxShadow: `inset 0 0 0 1.5px ${L.line}, inset 0 1.5px 0 rgba(200,215,255,0.1)`,
            opacity: 0.55 + 0.45 * rows[2 + i], transform: `translateY(${(1 - rows[2 + i]) * 26}px)`,
          }}>
            <div style={{ ...type(26, 550), color: L.ink2 }}>{k.k}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14 }}>
              <div style={{ ...type(76, 720), color: L.ink }}>{k.v}</div>
              <div style={{ ...type(28, 650), color: L.accent2 }}>{k.d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
const TYPE_H1 = 120;

export const TiltReveal: React.FC = () => {
  const f = useCurrentFrame();
  const { p, rotX, scale: s0, bot, eye, persp } = poseAt(f);
  // sau khi dừng đẩy gần rất chậm (đoạn hold máy vẫn sống)
  const push = mix(1, 1.018, ramp(f, 70, 50, EASE.smooth));
  const scale = s0 * push;
  const botY = 540 + (bot - 540) * push;
  const topY = botY - 1080 * scale; // mép trên khung bố cục (trước biến đổi 3D)

  // vận tốc góc ngẩng (°/frame) → dịch chuyển dọc của khung hình xấp xỉ, chỉ có hiệu lực ở đoạn nhanh
  const vRot = poseAt(f + 0.5).rotX - poseAt(f - 0.5).rotX;
  const vy = -vRot * 7;

  // Q2: rotateX'·scaleY tương đương (trên mặt phẳng dàn bố cục s lần), phép chiếu khớp với scale(s)·rotateX(r)
  const rad = (rotX * Math.PI) / 180;
  const rEq = (Math.atan2(Math.sin(rad), scale * Math.cos(rad)) * 180) / Math.PI;
  const kEq = Math.sqrt(scale * scale * Math.cos(rad) ** 2 + Math.sin(rad) ** 2) / scale;
  const vScale = kEq * Math.abs(Math.cos((rEq * Math.PI) / 180));
  const sigma = vScale > 0.6 ? 0 : (0.55 / Math.max(0.05, vScale)) * 1.6 - 1.2;

  const flat = Math.min(1, Math.abs(rotX) / 86); // 1 = nằm phẳng
  // y chiếu trên màn hình của đầu xa (mép trên trang): "đường chân trời" lúc mở đầu treo ở đây
  const Hs = 1080 * scale * kEq;
  const zFar = -Hs * Math.sin((rEq * Math.PI) / 180);
  const farY = eye + (botY - Hs * Math.cos((rEq * Math.PI) / 180) - eye) * (persp / (persp - zFar));
  const glowUp = ramp(f, 0, 26, EASE.out); // lúc mở đầu đèn nền từ tối sang sáng
  // thị sai nền: camera ngẩng đầu → vũng sáng sân khấu / bụi trôi hạ xuống tương đối
  const bgShift = mix(-150, 0, p);
  // dải phản chiếu gương: quét từ mép trên xuống mép dưới theo góc cúi (cắt theo bo góc trang)
  const sheen = ramp(f, 32, 30, EASE.swift);
  // nội dung: vẽ đường gấp khúc, điểm sáng cuối, các hàng lệch nhịp
  const draw = ramp(f, 38, 44, EASE.out);
  const dot = ramp(f, 80, 14, EASE.overshoot);
  const rows = [0, 1, 2, 3, 4].map((i) => ramp(f, 34 + i * 4, 22, EASE.out));
  // "đường chân trời" lúc mở đầu: ánh sáng viền xanh điện ở mép trên trang, khi nằm phẳng sáng nhất, sau khi nâng lên thu thành một đường highlight ở mép trên trang
  const rim = glowUp * Math.pow(flat, 3);
  rows[0] = Math.max(rows[0], 0.85 + 0.15 * ramp(f, 30, 20, EASE.out)); // tiêu đề khi nằm phẳng đã có mặt (thấy được trong dải hẹp)
  rows[1] = 1;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: L.bg[2] }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.82, y: 0.95 }} intensity={0.75 + 0.25 * glowUp} breathe={0.6}
        style={{ transform: `translateY(${bgShift}px)`, inset: '-160px 0 -160px 0' }}>
        <Dust look={L} count={34} seed={7} drift={0.18} opacity={0.5} />
      </Stage>

      {/* đèn nền phía sau trang: khi nằm phẳng là một quầng xanh sát dải hẹp, sau khi nâng lên thành ánh sáng viền quanh trang */}
      <div style={{
        position: 'absolute', left: 960 - 900, width: 1800, top: mix(farY - 90, farY - 40, p), height: mix(180, 1000, p),
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.light, 0.55 * glowUp)} 0%, ${alpha(L.light, 0)} 70%)`,
        filter: 'blur(30px)', opacity: 0.9,
      }} />
      {/* phản chiếu mặt đất: dưới chân trang một vùng quầng xanh */}
      <div style={{
        position: 'absolute', left: 160, right: 160, top: 1080 - 150, height: 260, opacity: p,
        background: `radial-gradient(ellipse 50% 40% at 50% 30%, ${alpha(L.accent, 0.4)} 0%, ${alpha(L.accent, 0.08)} 55%, ${alpha(L.accent, 0)} 75%)`,
      }} />

      <SpeedBlur vx={0} vy={vy} amount={0.2} max={9}>
        <div style={{ position: 'absolute', inset: 0, perspective: persp, perspectiveOrigin: `50% ${(eye / 1080) * 100}%` }}>
          <div style={{
            position: 'absolute', left: 960 - 960 * scale, top: topY, width: 1920 * scale, height: 1080 * scale,
            transformOrigin: '50% 100%', transform: `rotateX(${rEq}deg) scaleY(${kEq})`,
            borderRadius: PAGE_R * scale, overflow: 'hidden',
            boxShadow: `0 ${40 * scale}px ${120 * scale}px ${alpha(L.shadow, 0.7)}, 0 0 ${60 * scale}px ${alpha(L.light, 0.18 * (1 - flat))}`,
          }}>
            {sigma > 0.5 && (
              <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                <filter id="tilt-aa" x="0" y="-5%" width="100%" height="110%" colorInterpolationFilters="sRGB">
                  <feGaussianBlur stdDeviation={`0 ${sigma.toFixed(2)}`} />
                </filter>
              </svg>
            )}
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, zoom: scale, filter: sigma > 0.5 ? 'url(#tilt-aa)' : undefined }}>
              <DashboardPage draw={draw} dot={dot} rows={rows} />
            </div>
            {/* đón sáng lướt: khi nằm phẳng đầu xa (nửa dưới trang, xa bản lề) chìm vào màn đêm */}
            <div style={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              background: `linear-gradient(0deg, ${alpha(L.bg[2], 0.1 * flat)} 0%, ${alpha(L.bg[2], 0.5 * flat)} 45%, ${alpha(L.bg[2], 0.9 * flat ** 1.5)} 100%)`,
            }} />
            {/* dải phản chiếu gương: một lần, quét từ mép trên xuống mép dưới */}
            {sheen > 0 && sheen < 1 && (
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen',
                background: `linear-gradient(180deg, transparent ${(sheen * 130 - 30).toFixed(1)}%, ${alpha('#9fb6ff', 0.16 * Math.sin(sheen * Math.PI))} ${(sheen * 130 - 12).toFixed(1)}%, transparent ${(sheen * 130 + 6).toFixed(1)}%)`,
              }} />
            )}
          </div>
        </div>
      </SpeedBlur>

      {/* ánh sáng viền đường chân trời: một đường sáng sát mép trên dải hẹp + quầng rộng (không gian màn hình, chạy theo bản lề) */}
      {rim > 0.01 && (
        <>
          <div style={{
            position: 'absolute', left: 0, right: 0, top: farY - 60, height: 120, opacity: rim, pointerEvents: 'none',
            background: `radial-gradient(ellipse 46% 50% at 50% 50%, ${alpha(L.accent, 0.5)} 0%, ${alpha(L.accent, 0)} 70%)`,
            mixBlendMode: 'screen',
          }} />
          <div style={{
            position: 'absolute', left: 0, right: 0, top: farY - 1.5, height: 3, opacity: rim, pointerEvents: 'none',
            background: `linear-gradient(90deg, ${alpha('#cfdcff', 0)} 4%, #cfdcff 32%, #ffffff 50%, #cfdcff 68%, ${alpha('#cfdcff', 0)} 96%)`,
            boxShadow: `0 0 14px ${alpha(L.accent, 0.9)}, 0 0 40px ${alpha(L.accent, 0.6)}`,
          }} />
        </>
      )}
    </AbsoluteFill>
  );
};
