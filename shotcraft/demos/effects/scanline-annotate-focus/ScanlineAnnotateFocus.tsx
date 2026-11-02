// scanline-annotate-focus — Chú thích khung ngắm khi quét phân tích: một tia quét từ trên xuống với tốc độ đều lướt qua một trang web chính thức của brand đã có sẵn,
// quét qua mép dưới khối nào thì khối đó được một bộ góc ngắm "thu lại căn chuẩn", sau đó dán một nhãn máy đặt tên cho nó; dòng trạng thái ở trên đếm theo thời gian thực.
//
// Thiết kế lại lần hai (web chính thức cát ấm × ánh nhìn máy xanh cobalt):
// - look = sand (be · đất nung). Đối tượng được phân tích là web chính thức của brand mẫu: biểu tượng brand mẫu + wordmark, H1 chữ đen đậm cỡ lớn "Your product, in motion.",
//   một video mẫu (bìa video ra mắt của thương hiệu gốm Tide Vase, bình gốm cảm giác vẽ tay), CTA màu đất nung, bảng màu bốn màu — bản thân trang đã là một trang brand đẹp.
// - Hai bộ màu phân công nghiêm ngặt: đất nung = brand (nội dung trang), xanh cobalt = máy (tia quét / góc ngắm / nhãn / dòng trạng thái).
//   Nhãn theo thông lệ nhãn chọn của công cụ thiết kế làm thành thẻ nhỏ nền xanh cobalt chữ trắng, chữ monospace 32px, trên nền nào cũng đọc rõ.
// - Trang đặt vào một cửa sổ trình duyệt có hai lớp bóng mềm (1560×840), dòng trạng thái ở phía trên ngoài cửa sổ; suốt cảnh đẩy máy rất chậm 1.000→1.035.
// - Tia quét tốc độ đều tuyệt đối (ánh nhìn của máy, không thêm easing): lõi sáng xanh cobalt 3px + phía sau dư quang xanh nhạt "đã đọc" mờ dần 140px và lưới chấm;
//   hai bên khung cửa sổ mỗi bên một con trỏ trượt theo tia, bên trái đọc ra toạ độ Y hiện tại.
// - Khung ngắm: bốn góc L từ vị trí mở rộng ngoài 76px thu lại về bbox bằng lò xo (damping 15, vượt đà thấy được một lần), cánh dài trễ 3f thu một nấc (bám theo);
//   khoảnh khắc căn chuẩn trong khung chớp lấy nét xanh cobalt; sau 5f nhãn được lau ra từ trái, chữ gõ ra từng chữ (máy đang viết).
//
// Bảng thời gian (30fps, tổng 150f):
//   0–6     trang đã có mặt (vốn đã tồn tại), dòng trạng thái sáng lên READING
//   6–80    tia quét đều −20→860 (74f); vượt qua mép dưới bbox là kích hoạt (khoảng cách tối thiểu ≥4f):
//           LOGO ~19f · NAV ~23f · H1 ~47f · CTA ~66f · HERO ~70f · PALETTE ~75f
//   ft+0–14 góc ngắm thu lại bằng lò xo; ft+5–14 nhãn lau ra + gõ chữ
//   80–88   tia quét mờ dần; dòng trạng thái chuyển BRAND READ · 6 SIGNALS (xanh cobalt)
//   88–150  hold: mọi chú thích vào vị trí, đẩy máy rất chậm cho khung hình sống, frame cuối là một poster hoàn chỉnh
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp, softShadow } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, springAt } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const SCANLINE_ANNOTATE_FOCUS_DURATION = 150;

const L = LOOKS.sand;
const MACHINE = '#2b4fd8'; // màu máy (xanh cobalt): dành riêng cho tia quét / góc ngắm / nhãn / dòng trạng thái, nội dung trang không dùng
const TERRA = L.accent; // màu brand (đất nung): chỉ xuất hiện trong nội dung trang
const MONO = FONT.mono;

// Cửa sổ trình duyệt (toạ độ frame)
const WX = 180;
const WY = 168;
const WW = 1560;
const WH = 840;
const CHROME = 52;

// Tia quét (toạ độ trang, y trong cửa sổ): tốc độ đều tuyệt đối
const SCAN0 = 6;
const SCAN1 = 80;
const Y0 = -20;
const Y1 = 860;
const scanY = (f: number) => Y0 + (Y1 - Y0) * Math.min(1, Math.max(0, (f - SCAN0) / (SCAN1 - SCAN0)));
const frameAtY = (y: number) => SCAN0 + ((y - Y0) / (Y1 - Y0)) * (SCAN1 - SCAN0);

// ───────────── Mục tiêu phân tích (toạ độ trang; tag = vị trí đặt nhãn so với bbox) ─────────────
type Tag = 'right' | 'above' | 'below' | 'belowRight';
type Target = { key: string; x: number; y: number; w: number; h: number; head: string; detail: string; tag: Tag; ft: number };
const TARGETS: Target[] = (() => {
  const ts: Target[] = [
    { key: 'logo', x: 48, y: 64, w: 344, h: 66, head: 'LOGO', detail: 'Frame Chisel', tag: 'right', ft: 0 },
    { key: 'nav', x: 1000, y: 64, w: 512, h: 66, head: 'NAV', detail: '4 items', tag: 'belowRight', ft: 0 },
    { key: 'h1', x: 48, y: 222, w: 722, h: 262, head: 'H1', detail: 'Grotesk 850 · −4%', tag: 'above', ft: 0 },
    { key: 'cta', x: 48, y: 632, w: 408, h: 88, head: 'CTA', detail: '#C4552D', tag: 'right', ft: 0 },
    { key: 'hero', x: 892, y: 216, w: 620, h: 532, head: 'HERO', detail: 'Sample film', tag: 'below', ft: 0 },
    { key: 'palette', x: 48, y: 756, w: 220, h: 66, head: 'PALETTE', detail: '4 swatches', tag: 'right', ft: 0 },
  ];
  // Kích hoạt = frame tia quét vượt mép dưới bbox; sắp theo mép dưới rồi kẹp khoảng cách tối thiểu 4f (hai khối cùng độ cao không bật cùng frame)
  let prev = -99;
  for (const t of [...ts].sort((a, b) => a.y + a.h - (b.y + b.h))) {
    t.ft = Math.max(frameAtY(t.y + t.h), prev + 4);
    prev = t.ft;
  }
  return ts;
})();
const LAST_FIRE = Math.max(...TARGETS.map((t) => t.ft));

// ───────────── Nội dung trang: web chính thức của brand mẫu (chỗ ảnh sản phẩm đặt bìa một video mẫu: video ra mắt của thương hiệu gốm) ─────────────
const Vase: React.FC = () => (
  <svg width={620} height={580} viewBox="0 0 620 580" style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <linearGradient id="haf-vase" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#7d3418" />
        <stop offset="0.3" stopColor="#c45a31" />
        <stop offset="0.46" stopColor="#e9925f" />
        <stop offset="0.62" stopColor="#c2552c" />
        <stop offset="1" stopColor="#6e2c13" />
      </linearGradient>
      <linearGradient id="haf-bowl" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#a99a83" />
        <stop offset="0.4" stopColor="#f3ece1" />
        <stop offset="0.7" stopColor="#ddd1bf" />
        <stop offset="1" stopColor="#8f8069" />
      </linearGradient>
      <radialGradient id="haf-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#5a3a1c" stopOpacity="0.38" />
        <stop offset="1" stopColor="#5a3a1c" stopOpacity="0" />
      </radialGradient>
      <clipPath id="haf-clip"><path d="M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z" /></clipPath>
      <linearGradient id="haf-glaze" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
        <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
    {/* Bóng tiếp xúc */}
    <ellipse cx={268} cy={470} rx={150} ry={22} fill="url(#haf-shadow)" />
    <ellipse cx={452} cy={478} rx={98} ry={15} fill="url(#haf-shadow)" />
    {/* Bình gốm: miệng hẹp · bụng phình · chân thu */}
    <path
      d="M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z"
      fill="url(#haf-vase)"
    />
    <path
      d="M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z"
      fill="url(#haf-glaze)"
    />
    <ellipse cx={268} cy={118} rx={40} ry={9} fill="#5e260f" />
    <ellipse cx={268} cy={116} rx={40} ry={8} fill="none" stroke="#e7a073" strokeWidth={2} opacity={0.7} />
    {/* Vân bánh xe nặn: vài đường cung ngang rất nhạt, cảm giác thủ công */}
    <g clipPath="url(#haf-clip)">
      {[176, 222, 270, 320, 370, 420].map((y, i) => (
        <path key={i} d={`M60 ${y} Q268 ${y + 14} 476 ${y}`} fill="none" stroke="#3e1608" strokeWidth={1.6} opacity={0.09} />
      ))}
    </g>
    {/* Một vệt sáng của men chảy */}
    <path d="M232 210 C214 262 206 330 222 400" fill="none" stroke="#ffd2b0" strokeWidth={6} strokeLinecap="round" opacity={0.28} />
    {/* Bát nhỏ trắng xương */}
    <path d="M362 402 C366 452 404 478 452 478 C500 478 538 452 542 402 Z" fill="url(#haf-bowl)" />
    <ellipse cx={452} cy={402} rx={90} ry={14} fill="#efe6d8" />
    <ellipse cx={452} cy={404} rx={78} ry={9} fill="#cdbfa9" />
  </svg>
);

const Page: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#f8f2e9', fontFamily: FONT.sans, color: L.ink }}>
    {/* Thanh trên trình duyệt */}
    <div style={{ position: 'absolute', left: 0, top: 0, width: WW, height: CHROME, background: '#efe7db', borderBottom: `1px solid ${L.line}` }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 24 + i * 22, top: 20, width: 12, height: 12, borderRadius: 6, background: alpha(L.ink, 0.16) }} />
      ))}
      <div style={{ position: 'absolute', left: WW / 2 - 260, top: 11, width: 520, height: 30, borderRadius: 8, background: alpha('#ffffff', 0.7), border: `1px solid ${L.line}`, font: `500 18px ${MONO}`, color: L.ink3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {BRAND.repo}
      </div>
    </div>
    {/* logo: biểu tượng brand mẫu + wordmark brand mẫu (svg biểu tượng có đệm 16/128 bốn phía, dịch trái 7px để khung nhìn thấy khớp 64) */}
    <div style={{ position: 'absolute', left: 57, top: 70, display: 'flex', alignItems: 'center', gap: 12 }}>
      <BrandMark size={56} tone="light" />
      <div style={{ font: `700 34px ${BRAND.font}`, letterSpacing: '0.01em', color: BRAND.ink, whiteSpace: 'nowrap' }}>{BRAND.name}</div>
    </div>
    {/* Điều hướng */}
    <div style={{ position: 'absolute', right: 64, top: 84, display: 'flex', gap: 46, font: `550 28px ${FONT.sans}`, color: L.ink2, letterSpacing: '-0.01em' }}>
      <span>Recipes</span>
      <span>Gallery</span>
      <span>Docs</span>
      <span style={{ color: L.ink }}>GitHub</span>
    </div>
    {/* H1 */}
    <div style={{ position: 'absolute', left: 60, top: 236, font: `850 120px ${FONT.sans}`, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>
      Your product,
      <br />
      in <span style={{ color: TERRA }}>motion.</span>
    </div>
    {/* Nội dung chính */}
    <div style={{ position: 'absolute', left: 64, top: 512, width: 700, font: `450 34px ${FONT.sans}`, lineHeight: 1.36, color: L.ink2, letterSpacing: '-0.012em' }}>
      Cinematic product videos, crafted by your agent. From screenshot to showreel.
    </div>
    {/* CTA */}
    <div style={{ position: 'absolute', left: 64, top: 644, height: 64, padding: '0 34px', borderRadius: 32, background: TERRA, color: L.onAccent, display: 'flex', alignItems: 'center', gap: 14, font: `650 30px ${FONT.sans}`, letterSpacing: '-0.01em', boxShadow: `0 10px 24px -10px ${alpha('#7a2a10', 0.55)}, inset 0 1px 0 rgba(255,255,255,0.25)` }}>
      Render a launch film <span style={{ fontWeight: 500 }}>→</span>
    </div>
    {/* Bảng màu men */}
    <div style={{ position: 'absolute', left: 64, top: 768, display: 'flex', alignItems: 'center', gap: 12 }}>
      {['#ebe5da', '#5d6c4f', TERRA, '#d6c3a5'].map((c, i) => (
        <div key={i} style={{ width: 42, height: 42, borderRadius: 21, background: `radial-gradient(circle at 35% 30%, ${alpha('#ffffff', 0.45)}, ${alpha('#ffffff', 0)} 55%), ${c}`, boxShadow: `inset 0 0 0 1px ${alpha(L.ink, 0.12)}` }} />
      ))}
    </div>
    {/* Thẻ ảnh sản phẩm */}
    <div style={{ position: 'absolute', left: 900, top: 224, width: 604, height: 516, borderRadius: 22, overflow: 'hidden', background: 'linear-gradient(180deg, #ecdcc7 0%, #e2cbae 62%, #d4b896 62.2%, #cdb08c 100%)' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 55% at 70% 18%, rgba(255,248,236,0.75) 0%, rgba(255,248,236,0) 70%)' }} />
      <div style={{ position: 'absolute', left: -8, top: -24 }}>
        <Vase />
      </div>
      <div style={{ position: 'absolute', left: 28, bottom: 26, padding: '10px 18px', borderRadius: 14, background: alpha('#fbf6ef', 0.86), font: `600 24px ${FONT.sans}`, color: L.ink, letterSpacing: '-0.01em' }}>
        ▶ Tide Vase launch film <span style={{ color: L.ink3, fontWeight: 500 }}>· 0:30</span>
      </div>
    </div>
  </div>
);

// ───────────── Khung ngắm + nhãn ─────────────
const Bracket: React.FC<{ t: Target; frame: number }> = ({ t, frame }) => {
  const f = frame - t.ft;
  if (f < 0) return null;
  const s = springAt(frame, t.ft, { damping: 15, stiffness: 210 }); // 0→1 (vượt đà ~1.06)
  const pad = 76 * (1 - s); // mở rộng ngoài 76px → 0 (lúc vượt đà thu vào bbox một chút)
  const op = Math.min(1, f / 3);
  const arm = 40 - 14 * ramp(frame, t.ft + 3, 12, EASE.out); // cánh dài trễ một nhịp thu một nấc
  const flash = ramp(frame, t.ft + 3, 3, EASE.out) * (1 - ramp(frame, t.ft + 6, 12, EASE.out));
  const x = t.x - pad;
  const y = t.y - pad;
  const w = t.w + pad * 2;
  const h = t.h + pad * 2;
  const d = [
    `M${x} ${y + arm}V${y}H${x + arm}`,
    `M${x + w - arm} ${y}H${x + w}V${y + arm}`,
    `M${x + w} ${y + h - arm}V${y + h}H${x + w - arm}`,
    `M${x + arm} ${y + h}H${x}V${y + h - arm}`,
  ].join('');
  return (
    <>
      <div style={{ position: 'absolute', left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 6, background: alpha(MACHINE, 0.075 * flash), boxShadow: `inset 0 0 0 2px ${alpha(MACHINE, 0.4 * flash)}` }} />
      <svg width={WW} height={WH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op }}>
        <path d={d} fill="none" stroke={MACHINE} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

const TAG_H = 50;
const CHAR_W = 0.6 * 32; // bước chữ monospace 32px
const tagWidth = (t: Target) => Math.round((t.head.length + 3 + t.detail.length) * CHAR_W + 34);

const Label: React.FC<{ t: Target; frame: number }> = ({ t, frame }) => {
  const s0 = t.ft + 5;
  if (frame < s0) return null;
  const rise = ramp(frame, s0, 12, EASE.out);
  const pop = ramp(frame, s0, 4, EASE.out);
  const full = `${t.head} · ${t.detail}`;
  const typedF = Math.min(full.length, (frame - s0) * 2.2 + 1); // máy đang viết: ~2 chữ/frame
  const typed = Math.floor(typedF);
  const w = tagWidth(t); // chiều rộng cuối dùng để định vị
  const wNow = Math.min(w, typedF * CHAR_W + 34); // thẻ nhãn dài ra theo chữ (mép phải hơi đi trước chữ)
  const typing = typed < full.length;
  let x = t.x;
  let y = t.y;
  if (t.tag === 'right') { x = t.x + t.w + 16; y = t.y + (t.h - TAG_H) / 2; }
  if (t.tag === 'above') { x = t.x; y = t.y - TAG_H - 10; }
  if (t.tag === 'below') { x = t.x; y = t.y + t.h + 12; }
  if (t.tag === 'belowRight') { x = t.x + t.w - w; y = t.y + t.h + 10; }
  const head = full.slice(0, Math.min(typed, t.head.length));
  const rest = typed > t.head.length ? full.slice(t.head.length, typed) : '';
  return (
    <div style={{
      position: 'absolute', left: t.tag === 'belowRight' ? x + w - wNow : x, top: y, width: wNow, height: TAG_H, borderRadius: 10, background: MACHINE,
      boxShadow: `0 10px 22px -10px ${alpha('#0c1a5a', 0.55)}, inset 0 1px 0 rgba(255,255,255,0.22)`,
      opacity: pop, overflow: 'hidden',
      transform: `translateY(${((1 - rise) * 8).toFixed(2)}px)`,
      display: 'flex', alignItems: 'center', paddingLeft: 17, boxSizing: 'border-box',
      font: `600 32px ${MONO}`, letterSpacing: 0, whiteSpace: 'pre', color: '#ffffff',
    }}>
      <span style={{ fontWeight: 750 }}>{head}</span>
      <span style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 500 }}>{rest}</span>
      {typing && <span style={{ display: 'inline-block', width: 14, height: 30, marginLeft: 2, background: 'rgba(255,255,255,0.85)' }} />}
    </div>
  );
};

export const ScanlineAnnotateFocus: React.FC = () => {
  const frame = useCurrentFrame();
  const ly = scanY(frame);
  const lineOn = ramp(frame, SCAN0 - 4, 5, EASE.out) * (1 - ramp(frame, SCAN1, 8, EASE.exit));
  const fired = TARGETS.filter((t) => frame >= t.ft).length;
  const done = ramp(frame, LAST_FIRE + 8, 8, EASE.out);
  const push = 1 + 0.035 * ramp(frame, 0, SCANLINE_ANNOTATE_FOCUS_DURATION, EASE.swift); // đẩy máy rất chậm
  const statusIn = ramp(frame, 0, 10, EASE.out);
  const scanProg = Math.min(1, Math.max(0, (frame - SCAN0) / (SCAN1 - SCAN0)));

  return (
    <AbsoluteFill>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.05 }} fill={{ x: 0.9, y: 0.95 }} vignette={0.2} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: '50% 54%' }}>
        {/* ── Dòng trạng thái (phía trên ngoài cửa sổ)── */}
        <div style={{ position: 'absolute', left: WX, top: 84, width: WW, height: 48, opacity: statusIn, font: `600 30px ${MONO}`, color: L.ink, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, marginRight: 16, background: done > 0.5 ? MACHINE : alpha(MACHINE, 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame / 3))), boxShadow: `0 0 0 6px ${alpha(MACHINE, 0.12)}` }} />
          <span style={{ color: done > 0.5 ? MACHINE : L.ink, letterSpacing: '0.06em' }}>{done > 0.5 ? 'BRAND READ' : 'READING'}</span>
          <span style={{ color: L.ink3, marginLeft: 18, fontWeight: 500 }}>{BRAND.name}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 220, height: 6, borderRadius: 3, background: alpha(L.ink, 0.1), overflow: 'hidden' }}>
              <div style={{ width: `${(scanProg * 100).toFixed(2)}%`, height: '100%', background: MACHINE, borderRadius: 3 }} />
            </div>
            <span style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '0.04em' }}>
              <span style={{ color: L.ink3, fontWeight: 500 }}>SIGNALS </span>
              <span style={{ color: fired === TARGETS.length ? MACHINE : L.ink }}>{String(fired).padStart(2, '0')}</span>
              <span style={{ color: L.ink3 }}> / {String(TARGETS.length).padStart(2, '0')}</span>
            </span>
          </div>
        </div>

        {/* ── Cửa sổ trình duyệt: trang + dư quang quét (cắt trong cửa sổ)── */}
        <div style={{ position: 'absolute', left: WX, top: WY, width: WW, height: WH, borderRadius: 20, overflow: 'hidden', boxShadow: `${softShadow(30, { color: L.shadow, strength: 1.1 })}, 0 0 0 1px ${alpha(L.ink, 0.08)}` }}>
          <Page />
        {/* Dư quang đã đọc: lớp nhuộm xanh nhạt 140px sau tia quét + lưới chấm (dấu vết máy "đã đọc qua") */}
          {lineOn > 0.01 && (
            <>
              <div style={{
                position: 'absolute', left: 0, width: WW, top: ly - 140, height: 140, opacity: lineOn,
                background: `linear-gradient(180deg, ${alpha(MACHINE, 0)} 0%, ${alpha(MACHINE, 0.05)} 60%, ${alpha(MACHINE, 0.13)} 100%)`,
              }} />
              <div style={{
                position: 'absolute', left: 0, width: WW, top: ly - 90, height: 90, opacity: lineOn * 0.8,
                backgroundImage: `radial-gradient(circle, ${alpha(MACHINE, 0.55)} 1.3px, transparent 1.9px)`, backgroundSize: '18px 18px', backgroundPosition: '0 0',
                WebkitMaskImage: 'linear-gradient(180deg, transparent, #000)', maskImage: 'linear-gradient(180deg, transparent, #000)',
              }} />
              <div style={{
                position: 'absolute', left: 0, width: WW, top: ly - 1.5, height: 3, opacity: lineOn, background: MACHINE,
                boxShadow: `0 0 10px ${alpha(MACHINE, 0.55)}, 0 0 28px ${alpha(MACHINE, 0.3)}`,
              }} />
            </>
          )}
        </div>

        {/* ── Con trỏ hai bên khung cửa sổ: trượt theo tia, bên trái đọc ra Y ── */}
        {lineOn > 0.01 && (
          <div style={{ opacity: lineOn }}>
            <svg width={22} height={26} viewBox="0 0 22 26" style={{ position: 'absolute', left: WX - 30, top: WY + ly - 13 }}>
              <path d="M2 2 L20 13 L2 24 Z" fill={MACHINE} />
            </svg>
            <svg width={22} height={26} viewBox="0 0 22 26" style={{ position: 'absolute', left: WX + WW + 8, top: WY + ly - 13 }}>
              <path d="M20 2 L2 13 L20 24 Z" fill={MACHINE} />
            </svg>
            <div style={{ position: 'absolute', left: WX - 150, top: WY + ly - 14, width: 112, textAlign: 'right', font: `600 22px ${MONO}`, color: MACHINE, fontVariantNumeric: 'tabular-nums' }}>
              Y {String(Math.max(0, Math.round(ly))).padStart(4, '0')}
            </div>
          </div>
        )}

        {/* ── Khung ngắm và nhãn (toạ độ trang, chồng lên cửa sổ; không cắt, nhãn có thể hơi lòi ra khỏi khung)── */}
        <div style={{ position: 'absolute', left: WX, top: WY, width: WW, height: WH }}>
          {TARGETS.map((t) => <Bracket key={t.key} t={t} frame={frame} />)}
          {TARGETS.map((t) => <Label key={t.key} t={t} frame={frame} />)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
