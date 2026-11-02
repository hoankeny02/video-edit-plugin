// chip-grid-single-select-blackout — Single Select: chớp xám 1 frame, chọn đơn rồi đảo đen
// Năm chip lựa chọn xếp 3+2 giữa khung, vào cảnh so le; con trỏ nhấn xuống: trước hết chèn 1 frame khối xám khi nhấn, ngay sau đó 5 frame đảo đen tuyến tính (chữ trắng) + bật lại cực nhẹ 1→1.04→1,
// các chip còn lại mờ xuống 18% nhưng vị trí khoá cứng; khoảng 1.5s sau các mục còn lại về 0, chip đen đi lên thu hẹp về đường giữa, bên dưới nhô lên giá chốt.
//
// Thiết kế lại vòng hai (trắng sứ · một "quyết định" trên trang thanh toán):
// - look = porcelain (trắng lạnh · đen xanh mực · xanh cobalt). Viết lại theo bố cục 1080p gốc (không còn phóng to từ toạ độ thiết kế 480×270):
//   tiêu đề phụ + câu hỏi 84px "How would you like to pay?", chip thực thể cao 96px (chữ 36px, đường tóc + highlight trong ở trên + hai lớp bóng mềm),
//   chủ thể chiếm ~62% chiều rộng khung. Tiêu đề phụ treo logo brand mẫu + tên: đây là trang thanh toán của nó.
// - Hai cấp trạng thái chọn được diễn tách riêng (điểm sống còn của thẻ này, tham số không đổi): 56f chớp xám đơn frame (:active) → 57–62f đảo đen tuyến tính (:selected, không thêm easing)
//   + bật lại sin 0.04; các chip còn lại chỉ giảm độ mờ, transform luôn là none. Thêm một con trỏ đi cung từ dưới phải nhấp trúng nó, nhân quả rõ hơn.
// - Sau khi chip đen được chọn bên dưới sáng lên một vòng ánh sáng cobalt đặt đất cực nhạt (chỉ dành cho nhân vật chính một lần); khi thu lại đi lên + thu về 0.88 + về đường giữa theo chiều ngang,
//   bóng đậm lên to ra theo độ nâng (cao khỏi mặt đất hơn).
// - Đoạn kết quả đổi thành chốt giá chữ lớn: giá hiện tại "$34.44" 180px tabular + "/mo", giá gốc "$42.00" hiện trước rồi bị một nét gạch xoá, lùi sang xám,
//   viên thuốc cobalt "Save 18%" cuối cùng bật ra với overshoot — kết là một poster giá hoàn chỉnh.
//
// Bảng thời gian (30fps, tổng 165f):
//   0–14    tiêu đề phụ co khoảng chữ, câu hỏi nhô lên từng từ
//   8–28    5 chip so le nhô lên (cách 3f, snappy)
//   26–54   đọc đề: con trỏ vào khung từ dưới phải, cung swift hướng tới "Annual billing" (camera đẩy rất chậm lại gần 1.5%)
//   56      chớp xám đơn frame (nhấn xuống)
//   57–62   đảo đen tuyến tính 5f; 57–66 bật lại; 57–66 mục còn lại giảm xuống 18% (outQuad), vị trí khoá cứng
//   66–101  trạng thái chọn hold ~1.2s (ánh sáng đặt đất thở); con trỏ mờ dần từ 70f
//   101–119 thu lại: các mục còn lại 101–110 về 0; chip đen đi lên / thu 0.88 / về đường giữa (18f smooth in-out)
//   108–134 chốt giá: giá gốc nhô lên → 118f gạch xoá → giá hiện tại nhô lên (rise) → 128f Save 18% bật ra
//   134–165 lắng xuống hold 31f
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp, softShadow } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const CHIP_GRID_SINGLE_SELECT_BLACKOUT_DURATION = 165;

const L = LOOKS.porcelain;
const INK = '#0b1020'; // đích đảo đen: đen xanh mực (không dùng #000 thuần)

const NAMES = ['Annual billing', 'Monthly billing', 'Two-year commitment', 'Student', 'Nonprofit rate'];
const WIDTHS = [346, 364, 476, 236, 330]; // chiều rộng cố định của chip (đo theo chữ 36px + padding trái phải 44) — hình học xác định, không đo lúc chạy
const TI = 0; // mục được chọn
const CHIP_H = 96;
const GAP = 22;
const ROW_Y = [452, 570]; // đỉnh của hai hàng chip
const FS = 56; // frame chớp xám
const COLLAPSE = 101; // điểm bắt đầu thu lại (~1.5s sau khi chọn)
const COLLAPSE_DUR = 18;
const TARGET_Y = 330; // y tâm chip đen sau khi thu lại
const TARGET_S = 0.88; // thu hẹp về 0.88 (chữ vẫn ≈32px, đạt mức tối thiểu của chữ phụ)

// Góc trên trái của các chip xếp 3+2 giữa khung (vị trí khoá cứng suốt phim)
const chipPos = (i: number) => {
  const row = i < 3 ? 0 : 1;
  const ids = row === 0 ? [0, 1, 2] : [3, 4];
  const total = ids.reduce((a, k) => a + WIDTHS[k], 0) + GAP * (ids.length - 1);
  let x = (1920 - total) / 2;
  for (const k of ids) {
    if (k === i) break;
    x += WIDTHS[k] + GAP;
  }
  return { x, y: ROW_Y[row] };
};

const lin = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const outQuad = (t: number) => 1 - (1 - t) * (1 - t);
const h2r = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mixC = (p: number, a: string, b: string) => {
  const A = h2r(a), B = h2r(b), q = Math.max(0, Math.min(1, p));
  return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * q)).join(',')})`;
};

const Cursor: React.FC<{ frame: number }> = ({ frame }) => {
  const p0 = chipPos(TI);
  const tx = p0.x + WIDTHS[TI] * 0.62, ty = p0.y + CHIP_H * 0.58;
  const p = ramp(frame, 26, FS - 2 - 26, EASE.swift);
  const x = mix(1500, tx, p);
  const y = mix(960, ty, p) - Math.sin(Math.PI * p) * 60;
  const press = frame >= FS - 1 && frame < FS + 6 ? 1 - 0.16 * Math.sin((Math.PI * (frame - FS + 1)) / 7) : 1;
  const show = ramp(frame, 24, 8, EASE.out) * (1 - ramp(frame, 70, 12, EASE.out));
  return (
    <svg width={46} height={50} viewBox="0 0 20 22" style={{
      position: 'absolute', left: x, top: y, transform: `scale(${press.toFixed(3)})`, transformOrigin: '4px 2px', opacity: show,
      filter: `drop-shadow(0 3px 5px ${alpha(L.shadow, 0.28)})`,
    }}>
      <path d="M2 1 L2 17 L6.5 13.2 L9.4 20 L12.4 18.7 L9.5 12 L15 11.6 Z" fill={L.ink} stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
};

export const ChipGridSingleSelectBlackout: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Hai cấp trạng thái chọn ──
  const flash = frame === FS ? 1 : 0; // chỉ một frame
  const bk = lin(frame, FS + 1, FS + 6); // đảo đen tuyến tính 5f (cố ý không easing)
  const pr = lin(frame, FS + 1, FS + 10);
  const pulse = 1 + Math.sin(pr * Math.PI) * 0.04 * (pr > 0 ? 1 : 0);
  const fade = outQuad(lin(frame, FS + 1, FS + 10));
  const gone = outQuad(lin(frame, COLLAPSE, COLLAPSE + 9));
  const lift = ramp(frame, COLLAPSE, COLLAPSE_DUR, EASE.smooth);

  const p0 = chipPos(TI);
  const c0x = p0.x + WIDTHS[TI] / 2, c0y = p0.y + CHIP_H / 2;
  const dx = (960 - c0x) * lift, dy = (TARGET_Y - c0y) * lift;

  // Camera: đoạn đọc đề đẩy lại gần rất chậm, thu lại thì về vị trí
  const cam = 1 + 0.015 * ramp(frame, 20, 60, EASE.smooth) - 0.015 * ramp(frame, COLLAPSE, 30, EASE.smooth);

  // Câu hỏi nhường chỗ khi thu lại (đi lên mờ dần), nhường sân khấu cho kết quả
  const titleOut = ramp(frame, COLLAPSE - 4, 16, EASE.exit);

  // ── Chốt giá ──
  const oldIn = ramp(frame, 108, 14, EASE.snappy);
  const strike = ramp(frame, 118, 8, EASE.swift);
  const saveIn = ramp(frame, 128, 14, EASE.overshoot);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden', fontFamily: FONT.sans }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.12 }} fill={null} />

      <AbsoluteFill style={{ transform: `scale(${cam.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        {/* Tiêu đề phụ + câu hỏi */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 168, textAlign: 'center', opacity: 1 - titleOut, transform: `translateY(${(-30 * titleOut).toFixed(2)}px)` }}>
          {/* Tiêu đề phụ: logo + tên brand chữ thường (không chạy theo animation khoảng chữ) + nhãn caps (khoảng chữ co lại) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: ramp(frame, 0, 10, EASE.out) }}>
            <BrandMark size={32} tone="light" />
            <span style={{ ...type(26, 680), letterSpacing: '0.01em', color: L.ink }}>{BRAND.name}</span>
            <span style={{
              ...type(22, 650, { caps: true }), color: L.accent,
              letterSpacing: `${(0.24 + 0.3 * (1 - ramp(frame, 0, 18, EASE.snappy))).toFixed(3)}em`,
            }}>· Billing cycle</span>
          </div>
          <div style={{ marginTop: 22 }}>
            <TextReveal text="How would you like to pay?" by="word" variant="rise" start={3} each={16} gap={2.5}
              style={{ ...type(84, 700), color: L.ink }} />
          </div>
        </div>

        {/* chip */}
        {NAMES.map((n, i) => {
          const { x, y } = chipPos(i);
          const inP = ramp(frame, 8 + i * 3, 16, EASE.snappy);
          const sel = i === TI;
          if (!sel) {
            const op = inP * mix(1, 0.18, fade) * (1 - gone);
            return (
              <div key={i} style={{
                position: 'absolute', left: x, top: y + (1 - inP) * 30, width: WIDTHS[i], height: CHIP_H, boxSizing: 'border-box',
                borderRadius: CHIP_H / 2, background: `linear-gradient(180deg, #ffffff, ${L.surface2})`,
                border: `1px solid ${L.line}`, boxShadow: `inset 0 1px 0 #ffffff, ${softShadow(6, { color: L.shadow, strength: 1.1 })}`,
                display: 'grid', placeItems: 'center', opacity: op, transform: 'none',
                ...type(36, 560), color: L.ink,
              }}>{n}</div>
            );
          }
          const elev = 6 + 10 * bk + 26 * lift;
          return (
            <div key={i} style={{
              position: 'absolute', left: x, top: y + (1 - inP) * 30, width: WIDTHS[i], height: CHIP_H, opacity: inP,
              transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${(pulse * mix(1, TARGET_S, lift)).toFixed(4)})`,
            }}>
              {/* Ánh sáng đặt đất: sau khi chọn sáng lên dưới chip, chỉ dành cho nhân vật chính một lần */}
              <div style={{
                position: 'absolute', left: -120, right: -120, top: CHIP_H * 0.35, height: CHIP_H * 1.3,
                background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.2 * bk * (1 - 0.5 * lift))} 0%, transparent 70%)`,
                filter: 'blur(6px)',
              }} />
              <div style={{
                position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: CHIP_H / 2, overflow: 'hidden',
                background: bk > 0 ? `linear-gradient(180deg, ${mixC(bk, '#ffffff', '#1d2438')}, ${mixC(bk, '#f3f6fb', INK)})` : `linear-gradient(180deg, #ffffff, ${L.surface2})`,
                border: `1px solid ${bk > 0 ? alpha(INK, 0.1 + 0.9 * bk) : L.line}`,
                boxShadow: `inset 0 1px 0 ${alpha('#ffffff', 1 - 0.85 * bk)}, ${softShadow(elev, { color: L.shadow, strength: 1.1 + 0.9 * bk })}`,
                display: 'grid', placeItems: 'center', ...type(36, 600), color: mixC(bk, L.ink, '#ffffff'),
              }}>
                {/* Khối xám khi nhấn: 1 frame */}
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(120,128,146,0.5)', opacity: flash }} />
                <span style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <svg width={30} height={30} viewBox="0 0 18 18" style={{ marginLeft: -12 * bk, width: 30 * bk, opacity: bk }}>
                    <path d="M3.5 9.5 L7.3 13 L14.5 5" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {n}
                </span>
              </div>
            </div>
          );
        })}

        {/* ── Chốt giá: gạch xoá giá gốc → giá hiện tại → Save 18% ── */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 452, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 44 }}>
          {/* Ẩn trước khi phát: phần đỉnh chữ "$42.00" chưa nhô lên (đầu nhọn của $, mép trên của số) sẽ lộ vài vệt mảnh dưới đáy khung mask 82px, đè lên bên trái chip hàng thứ hai */}
          <div style={{ height: 82, overflow: 'hidden', marginBottom: 0, opacity: frame >= 108 ? 1 : 0 }}>
            <div style={{ position: 'relative', transform: `translateY(${((1 - oldIn) * 110).toFixed(1)}%)`, ...type(60, 500), color: mixC(strike, L.ink2, L.ink3) }}>
              $42.00
              <div style={{
                position: 'absolute', left: -4, top: '54%', height: 4, borderRadius: 2, background: L.ink3,
                width: `calc(${(strike * 100).toFixed(1)}% + ${(8 * strike).toFixed(1)}px)`,
              }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <TextReveal text="$34.44" by="char" variant="rise" start={116} each={14} gap={1.2}
              style={{ ...type(180, 750), letterSpacing: '-0.05em', color: L.ink }} />
            <span style={{ ...type(48, 500), color: L.ink2, opacity: ramp(frame, 124, 10, EASE.out) }}>/mo</span>
          </div>
        </div>
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center',
        }}>
          <div style={{
            padding: '12px 26px', borderRadius: 99, background: L.accent, color: L.onAccent, ...type(32, 650),
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 10px 26px -10px ${alpha(L.accent, 0.8)}`,
            opacity: Math.min(1, saveIn * 1.5), transform: `translateY(${((1 - saveIn) * 16).toFixed(2)}px) scale(${(0.8 + 0.2 * saveIn).toFixed(3)})`,
          }}>Save 18% · billed $413.28 yearly</div>
        </div>

        <Cursor frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
