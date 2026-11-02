// input-morphs-into-logo — slack-promo 40–41s · kiểu B input-morph-assemble
//
// Thiết kế lại lần 2 (“sơ đồ cấu tạo wordmark” · lưới Thuỵ Sĩ nền sáng):
// - look = custom “signal”: nền trắng giấy lạnh ngả xám lục + lưới nhạt 12 cột (cảm giác cấu tạo của thiết kế phẳng Thuỵ Sĩ),
//   đen mực + xanh cobalt #2446ff + một hạt hổ phách. Vòng brand: logo đích = biểu tượng brand mẫu “brand mẫu” (khung ngắm mở + vát xiên hổ phách).
// - Nhân vật chính là một ô nhập tin nhắn cỡ lớn thiết kế riêng cho cảnh quay (1040×132, chữ 44px, vòng lấy nét cobalt + nút gửi tròn), phía trên là
//   tên kênh và hai tin nhắn gần nhất (34px, gửi là rời cảnh).
//   Bấm gửi → chữ tăng tốc bay ra → ô nhập x/y/w/h/r năm đại lượng cùng một spring co lại thành nét đứng của khung ngắm (thanh ngang trực tiếp bị ép thành thanh đứng,
//   góc bo co thành góc vuông, giữa chừng không chồng animation khác), sau khi gửi màu mực của biểu tượng từ nút gửi loang tròn ra đổ đầy ô nhập (suốt đoạn là màu đặc).
// - Ba khối đồ hoạ lần lượt rơi từ ngoài khung xuống, ghép nét đứng thành biểu tượng “brand mẫu”: thanh ngang trên (mực) → thanh ngang dưới (mực) → vát xiên hổ phách. 10f trước mỗi lần rơi,
//   ô đích trước hết vẽ ra một vòng đường viền cấu tạo nét đứt xanh (Q9: điểm rơi là ô đích thật), khi chạm đất kéo giãn / ép dẹt theo tốc độ (gốc ghim ở đáy) rồi đường cấu tạo mờ đi.
//   Khối đồ hoạ khi ở trên không có bóng rơi, chốt xong là phẳng (bản thân biểu tượng không thêm bóng đổ).
// - Sau khi ghép xong mark dịch trái nhường chỗ và co về 0.7 (nhường chỗ cho wordmark 15 ký tự, chiều cao biểu tượng ≈ 2.1 lần cỡ chữ),
//   “brand mẫu” từng chữ nổi lên từ dưới đường cơ sở, khẩu hiệu nổi lên từng từ; lưới cấu tạo rời cảnh, để lại một poster sạch.
//
// Bảng thời gian (30fps, tổng 168f):
//   0–20    con trỏ trượt từ dưới phải tới nút gửi (frame 0 đã có ngữ cảnh kênh, ô nhập và con trỏ), dấu nháy chớp
//   20      bấm: nút gửi nén + chớp trắng 6f
//   21–32   chữ ease-in tăng tốc bay lên phải-trên + xoay + vệt kéo
//   28–40   màu mực từ nút gửi loang tròn đổ đầy ô nhập
//   30–60   morph: spring(damping 15, stiffness 95) ô nhập → nét đứng khung ngắm
//   58–76   rơi ① thanh ngang trên (đường viền cấu tạo vẽ từ 48)
//   72–90   rơi ② thanh ngang dưới
//   86–104  rơi ③ vát xiên hổ phách
//   108–128 mark dịch trái nhường chỗ + co về 0.7; lưới cấu tạo mờ đi
//   114–140 brand mẫu từng chữ nổi lên, khẩu hiệu nổi lên từng từ
//   140–168 poster hold (camera đẩy gần cực chậm 2%)
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, springAt, type, type Look } from '../../_fixtures/Look';
import { BRAND, MARK_PATHS, PITCH } from '../../_fixtures/Brand';

export const INPUT_MORPHS_INTO_LOGO_DURATION = 168;

const L: Look = {
  ...LOOKS.porcelain,
  bg: ['#f5f6f2', '#eeefe9', '#e3e5de'],
  light: '#ffffff',
  surface: '#ffffff',
  ink: '#10121a',
  ink2: '#545966',
  ink3: '#9a9ea6',
  accent: '#2446ff',
  accent2: '#ffb21f',
  shadow: '#1a2030',
};
const COBALT = '#2446ff';
const MARK_INK = BRAND.ink; // khung ngắm của biểu tượng (nền sáng dùng bản màu mực)
const MARK_CUT = BRAND.amber; // vát xiên: hổ phách thương hiệu, không đổi màu

// — Keyframe
const CLICK = 20;
const FLY = 21;
const MORPH = 30;
const DROPS = [58, 72, 86];
const SHIFT = 108;
const WORD = 114;

// Hình học cục bộ của mark (so với tâm mark, px): biểu tượng “brand mẫu” viewBox 128, nét đứng khung ngắm = thanh đứng mà ô nhập co thành,
// ba khối thanh ngang trên / thanh ngang dưới / vát xiên rơi xuống ghép đủ. U = số pixel mỗi đơn vị viewBox (nét đứng cao 96 đơn vị = 330px).
const U = 330 / 96;
const MY = 492;
const MX0 = 960; // lúc ghép mark căn giữa
const END_S = 0.7; // lúc nhường chỗ mark co về 0.7
const SHIFT_DX = -466; // sau khi nhường chỗ cả nhóm lockup căn giữa (gắn với điểm bắt đầu wordmark, cỡ chữ 110)
const STEM = { x: (29 - 64) * U, y: 0, w: 26 * U, h: 96 * U };
// Nét ngang lấy đủ bề rộng (x 16..112, phủ hai đầu nét đứng, chồng cùng màu): chỗ ghép không xuất hiện sợi tóc / bậc thang do khử răng cưa
type Piece = { x: number; y: number; w: number; h: number; color: string; cut?: boolean };
const PIECES: Piece[] = [
  { x: 0, y: (29 - 64) * U, w: 96 * U, h: 26 * U, color: MARK_INK }, // thanh ngang trên
  { x: 0, y: (99 - 64) * U, w: 96 * U, h: 26 * U, color: MARK_INK }, // thanh ngang dưới
  { x: (88 - 64) * U, y: (66 - 64) * U, w: 64 * U, h: 36 * U, color: MARK_CUT, cut: true }, // vát xiên (khung ngoại tiếp 56..120 × 48..84)
];
// Hai tin nhắn gần nhất trong kênh (ngữ cảnh)
const THREAD = [
  { n: 'Maya', t: '8:52', m: 'Storyboard is locked: twelve shots.', c: '#1f7a5c' },
  { n: 'Theo', t: '8:55', m: 'Crash zoom lands right on the beat.', c: '#c2410c' },
];
// Hình học ban đầu của ô nhập (toạ độ màn hình, tâm)
const BOX = { x: 960, y: 690, w: 1040, h: 132, r: 34 };

// Vật rơi: spring từ phía trên ngoài khung rơi xuống ô đích; kéo giãn dọc theo tốc độ, ép dẹt khi nảy lại
const DROP_H = 760;
const dropAt = (f: number, i: number) => (f < DROPS[i] ? 0 : springAt(f, DROPS[i], { damping: 13, stiffness: 120, mass: 0.9 }));

// Đường viền nét đứt cấu tạo (ô đích nở ra 10px): vẽ dọc đường viền → chốt xong mờ đi. Hai loại hình chữ nhật / hình bình hành vát xiên (cạnh 45°).
const guidePoints = (p: Piece, cx: number, cy: number, k: number) => {
  const d = 10;
  if (!p.cut) {
    const w = (p.w * k) / 2 + d;
    const h = (p.h * k) / 2 + d;
    return [[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]];
  }
  // Đỉnh vát xiên (92,48)(120,48)(84,84)(56,84), lấy tâm khung ngoại tiếp (88,66) làm gốc; khi cạnh 45° nở ra d thì dịch ngang d·√2
  const u = U * k;
  const r2 = Math.SQRT2;
  return [
    [(92 - 88) * u + d * (1 - r2), (48 - 66) * u - d],
    [(120 - 88) * u + d * (1 + r2), (48 - 66) * u - d],
    [(84 - 88) * u + d * (r2 - 1), (84 - 66) * u + d],
    [(56 - 88) * u - d * (1 + r2), (84 - 66) * u + d],
  ].map(([x, y]) => [cx + x, cy + y]);
};
const Guide: React.FC<{ f: number; i: number; pts: number[][] }> = ({ f, i, pts }) => {
  const draw = ramp(f, DROPS[i] - 10, 12, EASE.out);
  const fade = 1 - ramp(f, DROPS[i] + 14, 10, EASE.out);
  const a = draw > 0 ? Math.min(draw * 2, 1) * fade : 0;
  if (a <= 0.001) return null;
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length;
  const cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
  const mid = `guide-draw-${i}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: a }}>
      <defs>
        <mask id={mid} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={8} pathLength={1} strokeDasharray={`${draw.toFixed(4)} 1`} />
        </mask>
      </defs>
      <path d={d} fill="none" stroke={COBALT} strokeWidth={2} strokeDasharray="10 8" opacity={0.75} mask={`url(#${mid})`} />
      <line x1={cx - 12} y1={cy} x2={cx + 12} y2={cy} stroke={COBALT} strokeWidth={1.5} opacity={0.7} />
      <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} stroke={COBALT} strokeWidth={1.5} opacity={0.7} />
    </svg>
  );
};

export const InputMorphsIntoLogo: React.FC = () => {
  const f = useCurrentFrame();

  // — Con trỏ
  const curT = ramp(f, 0, CLICK - 2, EASE.swift);
  const sendX = BOX.x + BOX.w / 2 - 24 - 42;
  const cursorX = mix(1560, sendX + 6, curT);
  const cursorY = mix(940, BOX.y + 8, ramp(f, 0, CLICK - 2, bezier(0.25, 0.6, 0.3, 1)));
  const press = f >= CLICK && f <= CLICK + 4 ? 0.84 : 1;
  const cursorOp = 1 - ramp(f, FLY + 2, 8, EASE.out);
  const flash = f >= CLICK && f <= CLICK + 5 ? 1 - (f - CLICK) / 6 : 0;

  // — Chữ bay ra (tăng tốc)
  const flyT = ramp(f, FLY, 11, bezier(0.5, 0, 0.9, 0.55));

  // — morph: năm đại lượng cùng một spring
  const m = f < MORPH ? 0 : springAt(f, MORPH, { damping: 15, stiffness: 95, mass: 1 });
  const flood = ramp(f, 28, 12, EASE.snappy); // xanh loang ra từ nút gửi
  const fill = flood;
  const flat = 1 - Math.min(1, m); // bóng đổ của ô nhập thu lại theo morph: biểu tượng đã chốt là phẳng
  // Sau khi ghép đủ (điểm bắt đầu nhường chỗ, cả ba khối đã chốt) đổi nét đứng + thanh ngang trên dưới thành một đường dẫn khung ngắm hoàn chỉnh:
  // viền khử răng cưa của các khối cùng màu chồng nhau sẽ cộng dồn, chỗ ghép ra bậc thang 1px; cùng hình học đổi thành một đường dẫn duy nhất thì mép sạch
  const assembled = f >= SHIFT;
  const shift = ramp(f, SHIFT, 20, EASE.swift);
  const MX = MX0 + SHIFT_DX * shift;
  const S = mix(1, END_S, shift); // tỉ lệ cả mark (nhường chỗ thì thu nhỏ)
  const bx = mix(BOX.x, MX + STEM.x * S, m);
  const by = mix(BOX.y, MY + STEM.y * S, m);
  const bw = mix(BOX.w, STEM.w * S, m);
  const bh = mix(BOX.h, STEM.h * S, m);
  const br = Math.max(0, mix(BOX.r, 0, Math.min(1, m))); // góc bo co thành góc vuông của khung ngắm
  // Tốc độ morph → vệt kéo nhẹ theo hướng co (chỉ ở đoạn nhanh)
  const mPrev = f - 1 < MORPH ? 0 : springAt(f - 1, MORPH, { damping: 15, stiffness: 95, mass: 1 });
  const mBlur = Math.min(3, Math.abs(m - mPrev) * 30);

  // Phần tử UI của ô nhập (rời cảnh sớm theo morph, không chồng animation giữa chừng)
  const uiOut = Math.min(1, m * 3);

  // Lưới cấu tạo & đường chữ thập: xuất hiện ở giai đoạn ghép, rút khi nhường chỗ
  const gridA = 0.55 * ramp(f, MORPH + 10, 20, EASE.out) * (1 - ramp(f, SHIFT, 18, EASE.out)) + 0.25;
  const constrA = ramp(f, DROPS[0] - 14, 16, EASE.out) * (1 - ramp(f, SHIFT - 4, 16, EASE.out));

  // Sau khi chốt cả nhóm đẩy gần cực chậm
  const push = 1 + 0.02 * ramp(f, 124, 44, EASE.smooth);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: FONT.sans }}>
      <Stage look={L} keyLight={{ x: 0.42, y: 0.2 }} fill={{ x: 0.9, y: 0.95 }} grain={0.05} vignette={0.2}>
        {/* Lưới nhạt 12 cột + đường cơ sở: nền cấu tạo kiểu Thuỵ Sĩ */}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: gridA }}>
          {Array.from({ length: 13 }, (_, i) => (
            <line key={i} x1={96 + i * 144} y1={0} x2={96 + i * 144} y2={1080} stroke={alpha(L.ink, 0.06)} strokeWidth={1} />
          ))}
          {[180, 492, 804].map((y) => <line key={y} x1={0} y1={y} x2={1920} y2={y} stroke={alpha(L.ink, 0.05)} strokeWidth={1} />)}
        </svg>
      </Stage>

      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: '960px 540px' }}>
        {/* Đường chữ thập cấu tạo: xuyên qua tâm mark và tâm bụng */}
        {constrA > 0.001 && (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: constrA }}>
            <line x1={0} y1={MY + PIECES[0].y * S} x2={1920} y2={MY + PIECES[0].y * S} stroke={alpha(COBALT, 0.28)} strokeWidth={1.2} />
            <line x1={MX + PIECES[2].x * S} y1={0} x2={MX + PIECES[2].x * S} y2={1080} stroke={alpha(COBALT, 0.28)} strokeWidth={1.2} />
            <line x1={MX + (STEM.x - STEM.w / 2) * S} y1={0} x2={MX + (STEM.x - STEM.w / 2) * S} y2={1080} stroke={alpha(COBALT, 0.18)} strokeWidth={1.2} strokeDasharray="6 8" />
            <line x1={0} y1={MY + (STEM.h / 2) * S} x2={1920} y2={MY + (STEM.h / 2) * S} stroke={alpha(COBALT, 0.18)} strokeWidth={1.2} strokeDasharray="6 8" />
          </svg>
        )}

        {/* Ngữ cảnh kênh: tên kênh + hai tin nhắn gần nhất (gửi là rời cảnh, cho “ô nhập bạn dùng mỗi ngày” một bối cảnh thật) */}
        <div style={{
          position: 'absolute', left: BOX.x - BOX.w / 2 + 8, top: BOX.y - BOX.h / 2 - 410, width: BOX.w - 16,
          opacity: 1 - ramp(f, FLY + 1, 10, EASE.out), transform: `translateY(${(-24 * ramp(f, FLY + 1, 10, EASE.exit)).toFixed(2)}px)`,
          filter: f > FLY + 1 ? `blur(${(6 * ramp(f, FLY + 1, 10, EASE.linear)).toFixed(2)}px)` : undefined,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...type(34, 650), color: L.ink, paddingBottom: 22, borderBottom: `1px solid ${alpha(L.ink, 0.08)}` }}>
            <span style={{ color: COBALT, fontWeight: 800 }}>#</span>launch-film
            <span style={{ ...type(26, 500), color: L.ink3, marginLeft: 'auto' }}>12 members</span>
          </div>
          {THREAD.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 22, marginTop: 30, opacity: i === 0 ? 0.55 : 1 }}>
              <div style={{ width: 60, height: 60, borderRadius: 18, background: msg.c, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(24, 700), color: '#fff' }}>{msg.n[0]}</div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <span style={{ ...type(30, 700), color: L.ink }}>{msg.n}</span>
                  <span style={{ ...type(24, 500), color: L.ink3 }}>{msg.t}</span>
                </div>
                <div style={{ ...type(34, 450), color: L.ink2, marginTop: 6 }}>{msg.m}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Thân chính: ô nhập → nét đứng khung ngắm */}
        {!assembled && <div style={{
          position: 'absolute', left: bx - bw / 2, top: by - bh / 2, width: bw, height: bh, borderRadius: br,
          boxSizing: 'border-box', overflow: 'hidden',
          background: flood >= 1 ? MARK_INK : '#ffffff', // sau khi đổ đầy nền cũng đổi sang mực: mép nét đứng không có viền trắng, ghép với nét ngang không có khe sợi tóc
          boxShadow: `0 0 0 ${(3 * (1 - fill)).toFixed(2)}px ${alpha(COBALT, 0.9 * (1 - fill))}, 0 0 0 ${(9 * (1 - fill)).toFixed(2)}px ${alpha(COBALT, 0.12 * (1 - fill))}, ` +
            `0 2px 4px ${alpha(L.shadow, 0.06 * flat)}, 0 ${mix(24, 18, m).toFixed(1)}px ${mix(50, 36, m).toFixed(1)}px -18px ${alpha(L.shadow, 0.3 * flat)}`,
          filter: mBlur > 0.3 ? `blur(${mBlur.toFixed(2)}px)` : undefined,
        }}>
          {/* Màu mực đặc của biểu tượng: loang tròn từ nút gửi (gửi = đổ ô nhập thành nét đứng của biểu tượng), suốt đoạn là màu đặc, không qua trạng thái trung gian bán trong suốt;
              sau khi đổ đầy do nền tiếp quản (chồng thêm một lớp cùng màu sẽ làm khử răng cưa ở mép đậm hơn) */}
          {flood < 1 && <div style={{
            position: 'absolute', inset: 0,
            clipPath: flood >= 1 ? undefined : `circle(${(flood * Math.hypot(bw, bh)).toFixed(1)}px at ${(bw - 66 * (1 - m)).toFixed(1)}px ${(bh / 2).toFixed(1)}px)`,
            background: MARK_INK,
          }} />}
          {/* Biểu tượng công cụ (cấp kết cấu, rời cảnh ngay khi morph) */}
          <div style={{ position: 'absolute', right: 132, top: 0, height: BOX.h, display: 'flex', alignItems: 'center', gap: 22, opacity: 1 - uiOut }}>
            {['M12 5v14M5 12h14', 'M8 9h.01M16 9h.01M8 15q4 3 8 0'].map((d, i) => (
              <svg key={i} width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={L.ink3} strokeWidth={2} strokeLinecap="round">
                {i === 1 && <circle cx={12} cy={12} r={9} />}
                <path d={d} />
              </svg>
            ))}
          </div>
          {/* Nút gửi */}
          <div style={{
            position: 'absolute', right: 24, top: (BOX.h - 84) / 2, width: 84, height: 84, borderRadius: 42,
            background: flash > 0 ? `rgb(${Math.round(mix(36, 140, flash))},${Math.round(mix(70, 160, flash))},255)` : COBALT,
            boxShadow: `0 6px 16px -6px ${alpha(COBALT, 0.7)}, inset 0 1.5px 0 rgba(255,255,255,0.3)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${press})`, opacity: 1 - uiOut,
          }}>
            <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
            </svg>
          </div>
        </div>}

        {/* Chữ (render ở lớp ngoài ô nhập: lúc bay ra không bị góc bo của ô nhập cắt) */}
        <div style={{
          position: 'absolute', left: BOX.x - BOX.w / 2 + 44, top: BOX.y - BOX.h / 2, height: BOX.h, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',
          ...type(44, 450), color: L.ink, opacity: (1 - flyT) * (1 - uiOut),
          transform: `translate(${(flyT * 760).toFixed(1)}px, ${(-flyT * 420).toFixed(1)}px) rotate(${(-flyT * 9).toFixed(2)}deg)`,
          filter: flyT > 0.15 ? `blur(${(flyT * 6).toFixed(2)}px)` : undefined,
        }}>
          Render the launch film. Ship it.
          <span style={{ display: 'inline-block', width: 3, height: 50, marginLeft: 6, background: COBALT, opacity: f < FLY && Math.floor(f / 8) % 2 === 0 ? 1 : 0 }} />
        </div>

        {/* Đường viền nét đứt cấu tạo (ô đích) */}
        {PIECES.map((p, i) => <Guide key={i} f={f} i={i} pts={guidePoints(p, MX + p.x * S, MY + p.y * S, S)} />)}

        {/* Ba khối đồ hoạ rơi xuống (trên không có bóng rơi, chốt là phẳng) */}
        {assembled && (
          <svg width={128 * U * S} height={128 * U * S} viewBox="0 0 128 128"
            style={{ position: 'absolute', left: MX - 64 * U * S, top: MY - 64 * U * S, overflow: 'visible' }}>
            <path d={MARK_PATHS.frame} fill={MARK_INK} />
          </svg>
        )}
        {PIECES.map((p, i) => {
          if (f < DROPS[i] || (assembled && !p.cut)) return null;
          const s = dropAt(f, i);
          const v = (s - dropAt(f - 1, i)) * DROP_H; // số pixel rơi mỗi frame (âm khi nảy lại)
          const k = Math.max(-1, Math.min(1, v / 70));
          const sy = 1 + 0.14 * k;
          const sx = 1 - 0.09 * k;
          const w = p.w * S;
          const h = p.h * S;
          const top = MY + p.y * S - h / 2 - (1 - s) * DROP_H;
          const air = Math.max(0, Math.min(1, (1 - s) * 3));
          const shadow = air > 0.01 ? `drop-shadow(0 ${(14 * air).toFixed(1)}px ${(16 * air).toFixed(1)}px ${alpha('#1a1a10', 0.35 * air)})` : '';
          const blur = Math.abs(v) > 14 ? `blur(${Math.min(3, Math.abs(v) * 0.03).toFixed(2)}px)` : '';
          return (
            <div key={i} style={{
              position: 'absolute', left: MX + p.x * S - w / 2, top, width: w, height: h,
              background: p.cut ? undefined : p.color,
              transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, transformOrigin: '50% 100%',
              filter: [blur, shadow].filter(Boolean).join(' ') || undefined,
            }}>
              {p.cut && (
                <svg width={w} height={h} viewBox="56 48 64 36" preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
                  <path d="M92 48h28L84 84H56l36-36Z" fill={p.color} />
                </svg>
              )}
            </div>
          );
        })}

        {/* Wordmark + khẩu hiệu */}
        {/* Điểm bắt đầu wordmark = mép phải nhìn thấy của khung ngắm (mũi vát xiên x=120) + 60px, đi theo vị trí / tỉ lệ của mark */}
        <div style={{
          position: 'absolute', left: MX + (120 - 64) * U * S + 60, top: MY - 4, transform: 'translateY(-50%)',
          fontFamily: BRAND.font, fontSize: 110, fontWeight: 700, lineHeight: 1, letterSpacing: '0.03em', color: MARK_INK, whiteSpace: 'nowrap',
        }}>
          <TextReveal text={BRAND.name} by="char" variant="rise" start={WORD} each={16} gap={1.5} ease={EASE.snappy} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: MY + 190, textAlign: 'center', ...type(46, 450), color: L.ink2 }}>
          <TextReveal text={PITCH.en.taglines[0]} by="word" variant="rise" start={WORD + 16} each={16} gap={3} ease={EASE.out} />
        </div>
      </div>

        {/* Con trỏ */}
      {cursorOp > 0.001 && (
        <svg width={40} height={46} viewBox="0 0 40 44" style={{
          position: 'absolute', left: cursorX, top: cursorY, opacity: cursorOp, transform: `scale(${press})`, transformOrigin: '4px 2px',
          filter: `drop-shadow(0 4px 8px ${alpha(L.shadow, 0.3)})`,
        }}>
          <path d="M4 2 L4 34 L13 26 L19 40 L26 37 L20 23 L32 22 Z" fill={L.ink} stroke="#ffffff" strokeWidth={2.2} strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
