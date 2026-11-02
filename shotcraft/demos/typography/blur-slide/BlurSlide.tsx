// blur-slide — Blur Slide vào cảnh từng từ (thiết kế lại lần hai: poster dàn trang biên tập)
// Thủ pháp không đổi: tiêu đề vào cảnh từng từ, ba kênh dịch chuyển y + blur + opacity dùng chung một tiến độ p, cùng một easing hội tụ đồng bộ
// — từ là "nổi lên từ vùng mất nét", không phải "trượt vào tiện thể fade một chút"; phụ đề lệch pha theo sau trước khi tiêu đề thu xong, chồng lên nhau đọc thành một câu.
//
// Quyết định thiết kế
// - look: paper (giấy trắng ấm · mực · đỏ son). Ngữ cảnh dàn trang biên tập: đầu trang tạp chí + tiêu đề serif lớn + phụ đề sans-serif,
//   căn trái trên lưới lề an toàn 168px, bên phải chừa trắng cho đuôi tiêu đề thở.
// - Phân cấp: đầu trang 24px viết hoa toàn bộ (cấp kết cấu) → dòng mở đề chuyên mục 30px đỏ son viết hoa toàn bộ → tiêu đề chính 170px serif hai dòng →
//   phụ đề 46px sans-serif. Cỡ chữ chính phụ chênh 3.7 lần, serif độ đậm 400 và sans-serif 400 phân biệt bằng họ font.
// - Màu nhấn chỉ cho một từ: chữ nghiêng "cinematic." ở dòng hai là đỏ son, nó chốt hình cuối cùng, cửa sổ vào cảnh dài hơn (nhân vật chính).
// - Câu chữ: chính 5 từ "Make every launch / feel cinematic.", phụ 9 từ (câu quảng bá của brand mẫu); đầu trang là wordmark brand mẫu.
//
// Bảng thời gian (30fps, 120f)
//   0–24   đầu trang và đường tóc đã có trong khung hình (frame đầu không trống), đường tóc vẽ từ trái sang phải (snappy 24f)
//   4–22   dòng mở đề chuyên mục vào cảnh blur-slide (cùng họ với thủ pháp, làm "chuẩn bị")
//   10–40  tiêu đề chính dòng một 3 từ, giữa các từ 4f, mỗi từ 22f
//   26–58  dòng hai: trước tiên dừng 6f lấy hơi, "feel" 22f, "cinematic." 30f (chốt hình cuối cùng, khoảng cách chữ thu lại cùng p)
//   34–80  phụ đề 9 từ, giữa các từ 2.4f, mỗi từ 20f, dịch chuyển/mờ nhỏ hơn — phân cấp dựa vào biên độ không dựa vào thời lượng; chồng lên tiêu đề chính 24f
//   72–98  đường tóc chân trang vẽ từ phải sang trái + số trang fade-in (dư âm của đoạn hold, bố cục khép thành một trang hoàn chỉnh)
//   80–119 chốt hình hold 40f: cả nhóm tiến lại cực chậm 1→1.03 (smooth, đầu cuối vận tốc bằng 0) + đèn chính mặt giấy thở cực chậm
// Đường cong: ba kênh dùng chung EASE.out (cấp quint-out), xuất phát nhanh, đuôi dài, từ "nổi" lên chứ không "bật" lên.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { LOOKS, SERIF, Stage, alpha } from '../../_fixtures/Look';
import { EASE, FONT, ramp } from '../../_fixtures/Polish';
import { BrandWordmark } from '../../_fixtures/Brand';

export const BLUR_SLIDE_DURATION = 120; // 4000ms @30fps

const L = LOOKS.paper;
const LEFT = 168; // Lề an toàn bên trái / điểm bắt đầu lưới

// Từ đơn: start frame bắt đầu, dur thời lượng vào cảnh, dy dịch chuyển (px), blur mờ tối đa (px).
// opacity / translateY / blur (và khoảng cách chữ tuỳ chọn) đều buộc vào cùng một p — cốt lõi của thẻ này, không được tách thành nhiều easing.
type Word = { text: string; start: number; dur: number; style?: React.CSSProperties; track?: [number, number] };

const Words: React.FC<{ words: Word[]; dy: number; blur: number; gap: string; style: React.CSSProperties }> = ({ words, dy, blur, gap, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap, whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const p = ramp(frame, w.start, w.dur, EASE.out);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * dy).toFixed(2)}px)`,
              filter: p >= 0.999 ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`,
              letterSpacing: w.track ? `${(w.track[0] + (w.track[1] - w.track[0]) * p).toFixed(4)}em` : undefined,
              ...w.style,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

// Tiêu đề chính: dòng một 3 từ cách đều 4f; dòng hai trước tiên dừng 6f lấy hơi, từ nhân vật chính có cửa sổ vào cảnh dài hơn, khoảng cách chữ cùng p từ lỏng đến chặt
const H1_A: Word[] = ['Make', 'every', 'launch'].map((text, i) => ({ text, start: 10 + i * 4, dur: 22 }));
const H1_B: Word[] = [
  { text: 'feel', start: 26, dur: 22 },
  {
    text: 'cinematic.', start: 30, dur: 30, track: [0.03, -0.025],
    style: { fontStyle: 'italic', color: L.accent },
  },
];
// Phụ đề: 9 từ, giữa các từ 2.4f (số từ nhiều hơn bản gốc, gap nén dày theo quy tắc của thẻ)
const H2: Word[] = 'Shot recipes and camera moves, crafted by your agent.'.split(' ').map((text, i) => ({ text, start: 34 + i * 2.4, dur: 20 }));

export const BlurSlide: React.FC = () => {
  const frame = useCurrentFrame();
  // Cả nhóm tiến lại cực chậm: lấy mép trái khối chữ làm gốc, suốt phim smooth, đoạn cuối vận tốc về 0
  const push = 1 + 0.03 * ramp(frame, 0, 119, EASE.smooth);
  // Đường tóc đầu trang: vẽ từ trái sang phải
  const rule = ramp(frame, 0, 24, EASE.snappy);
  // Dòng mở đề chuyên mục: blur-slide cùng họ, đơn vị = cả dòng
  const kick = ramp(frame, 4, 18, EASE.out);
  // Số tạp chí hậu cảnh: từ vùng mất nét từ từ hiện hình (chậm hơn tiêu đề nhiều, chỉ làm lớp không gian)
  const folio = ramp(frame, 0, 48, EASE.out);
  // Chân trang: từ lúc phụ đề thu xong (72f) bắt đầu vẽ, 26f snappy
  const foot = ramp(frame, 72, 26, EASE.snappy);
  const headline: React.CSSProperties = {
    fontFamily: SERIF, fontSize: 170, fontWeight: 400, lineHeight: 1, letterSpacing: '-0.035em', color: L.ink,
  };
  return (
    <Stage look={L} keyLight={{ x: 0.3, y: 0.18 }} fill={null} breathe={0.6} grain={0.06} vignette={0.1}>
      {/* Một chút dư ấm đỏ son ở góc dưới phải mặt giấy (rất nhạt), để trắng ấm không phẳng chết */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 40% 50% at 96% 100%, ${alpha(L.accent, 0.06)}, ${alpha(L.accent, 0)} 70%)` }} />

      {/* Hậu cảnh: số lớn của số tạp chí (mực 5%), đẩy chậm hơn lớp chữ và trôi ngược chiều → thị sai tiền hậu cảnh */}
      <div
        style={{
          position: 'absolute', right: 120, top: 150, fontFamily: SERIF, fontSize: 760, fontWeight: 400, lineHeight: 1, letterSpacing: '-0.06em',
          color: alpha(L.ink, 0.045 * folio), filter: folio >= 0.999 ? undefined : `blur(${((1 - folio) * 24).toFixed(2)}px)`,
          transform: `translateX(${(-24 * ramp(frame, 0, 119, EASE.smooth)).toFixed(2)}px)`,
        }}
      >
        07
      </div>
        {/* Đầu trang: chữ nhỏ cấp kết cấu (không cần đọc), có ngay từ frame đầu; không tiến lại theo chữ (đồ đạc của trang là cố định) */}
        <div style={{ position: 'absolute', left: LEFT, right: LEFT, top: 92, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT.sans, fontSize: 24, fontWeight: 600, letterSpacing: '0.2em', color: L.ink2, opacity: 0.4 + 0.6 * rule }}>
          {/* Wordmark đầu trang: brand mẫu (toàn chữ thường, wordmark không thêm letter-spacing caps) */}
          <BrandWordmark size={24} markScale={1.5} gap={12} tone="light" color={L.ink2} />
          <span style={{ color: L.ink3 }}>N° 07 — OCTOBER 2026</span>
        </div>
        <div style={{ position: 'absolute', left: LEFT, top: 140, width: 1920 - LEFT * 2, height: 1.5, background: alpha(L.ink, 0.22), transform: `scaleX(${rule.toFixed(4)})`, transformOrigin: '0 50%' }} />

        {/* Chân trang: sau khi phụ đề chốt hình vẽ một đường tóc từ phải sang trái + số trang, cho đoạn hold một động tác kết và đóng khung bố cục thành một trang hoàn chỉnh */}
        <div style={{ position: 'absolute', left: LEFT, top: 972, width: 1920 - LEFT * 2, height: 1.5, background: alpha(L.ink, 0.18), transform: `scaleX(${foot.toFixed(4)})`, transformOrigin: '100% 50%' }} />
        <div style={{ position: 'absolute', right: LEFT, top: 994, fontFamily: FONT.sans, fontSize: 24, fontWeight: 600, letterSpacing: '0.2em', color: L.ink3, opacity: foot }}>
          PAGE 07
        </div>

      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: `${LEFT}px 560px` }}>
        {/* Dòng mở đề chuyên mục */}
        <div
          style={{
            position: 'absolute', left: LEFT, top: 318, display: 'flex', alignItems: 'center', gap: 18,
            fontFamily: FONT.sans, fontSize: 30, fontWeight: 650, letterSpacing: '0.16em', color: L.accent,
            opacity: kick, transform: `translateY(${((1 - kick) * 18).toFixed(2)}px)`, filter: kick >= 0.999 ? undefined : `blur(${((1 - kick) * 6).toFixed(2)}px)`,
          }}
        >
          <span style={{ width: 14, height: 14, background: L.accent, display: 'inline-block' }} />
          RELEASE NOTES
        </div>

        {/* Tiêu đề chính hai dòng: serif 170px, letter-spacing âm */}
        <Words words={H1_A} dy={64} blur={18} gap="0.24em" style={{ ...headline, position: 'absolute', left: LEFT - 6, top: 384 }} />
        <Words words={H1_B} dy={64} blur={18} gap="0.24em" style={{ ...headline, position: 'absolute', left: LEFT - 6, top: 556 }} />

        {/* Phụ đề: sans-serif 46px, dịch chuyển và mờ đều nhỏ hơn tiêu đề chính một bậc */}
        <Words
          words={H2}
          dy={26}
          blur={9}
          gap="0.26em"
          style={{ position: 'absolute', left: LEFT, top: 800, fontFamily: FONT.sans, fontSize: 46, fontWeight: 400, letterSpacing: '-0.012em', color: L.ink2, lineHeight: 1.2 }}
        />
      </div>
    </Stage>
  );
};
