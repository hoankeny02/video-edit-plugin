// outline-word-fill — Outline→Solid Fill: chữ rỗng được thắp sáng tức thì
// Từ rỗng co gấp rồi chậm từ khoảng 3.2 lần về vị trí giữa khung; vòng tròn lớn nét đứt phía sau co liên tục từ ngoài khung vào quanh chữ và tự quay chậm, hai đường ngang nét đứt hai bên từ khung hình
// mép đi vào hướng về vòng tròn ("ngắm"); viền khởi động sáng dần trước, ngay sau đó chữ đặc cắt cứng thắp sáng trong một frame (không quét chậm), một lần loé sáng rồi chốt hình.
//
// Thiết kế lại lần hai (HUD bản vẽ kỹ thuật · thắp sáng trắng nóng):
// - look = ember (đen ấm · cam). Viết lại theo toạ độ 1920 gốc (không còn đi qua DesignStage 480×270): Helvetica Neue 220px / 500
//   chữ rỗng (viền xám ấm 2px), vòng tròn nét đứt r=410 + vòng vạch chia trong 72 vạch (cứ 30° một vạch dài, quay chậm ngược chiều) + bốn vạch căn chỉnh, hai đường ngang nét đứt hai bên kèm số đọc mono
//   "BEFORE 1 week" / "AFTER 4 hrs" — kể "nhanh hơn" thành một bộ dữ liệu trước/sau (dựng tay một tuần vs brand mẫu ra phim trong một buổi chiều), quá trình ngắm có nội dung.
// - Thắp sáng: frame 54 cắt cứng thành chữ đặc trắng nóng (#fff5ee), cùng frame vòng tròn và đường ngang "khoá" thành màu cam, số đọc bên phải 4 hrs chuyển cam;
//   bloom (hai lớp trắng + cam) tan hết trong 8f; một vòng sóng xung kích từ mép vòng toả ra ngoài 14f rồi tan (chỉ một lần); đèn chính sân khấu đập một nhịp đồng bộ rồi hạ xuống.
// - Vòng chính tự quay phanh đứng đúng khoảnh khắc thắp sáng ("khoá"), vòng vạch chia trong tiếp tục quay chậm ngược chiều.
// - Đường cong: chữ co gấp 11f (EASE.snappy, mất nét tức thời theo tốc độ scale), vòng tròn co chậm 44f (EASE.out, nhịp thở chậm nhất cả phim),
//   tương phản nhanh chậm là nhịp của thẻ này; đường ngang vươn vào 18f ease-out, dừng ở ngoài mép vòng 28px.
// - Chữ rỗng phải dùng font tĩnh (Helvetica Neue): glyph của variable font SF có đường viền chồng nhau bên trong, text-stroke sẽ vẽ ra đường chéo chồng trong a/e.
//
// Bảng thời gian (30fps, tổng 90f):
//   0–2    ánh sáng sân khấu và bụi nổi đã có (frame 1 không trống)
//   2–13   chữ rỗng 3.2→1 co gấp (2–8 fade-in)
//   8–52   vòng nét đứt 2.8→1 co chậm + tự quay (8–18 fade-in)
//   28–46  hai đường ngang nét đứt vươn vào, số đọc fade-in
//   44–53  viền khởi động: xám ấm → trắng cam sáng
//   54     cắt cứng thắp sáng + khoá (vòng chính phanh đứng); 54–62 bloom suy giảm; 54–68 sóng xung kích
//   56–70  dòng mở đề / dòng phụ nhô lên trong vòng
//   70–90  hold 20f (tiến cực chậm 1.5%)
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../../_fixtures/Polish';
import { Dust, LOOKS, Stage, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const OUTLINE_WORD_FILL_DURATION = 90; // 3.0s @30fps

const L = LOOKS.ember;
const CX = 960;
const CY = 540;
const R = 410; // Bán kính vòng nét đứt
const WORD = 'Faster';
const SIZE = 220;
const POP = 54; // Frame cắt cứng thắp sáng
const STATIC_SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const lerpColor = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(mix(a[0], b[0], t))},${Math.round(mix(a[1], b[1], t))},${Math.round(mix(a[2], b[2], t))})`;
const GREY: [number, number, number] = [138, 118, 104]; // Viền xám ấm / đường bản vẽ
const HOT: [number, number, number] = [255, 196, 150]; // Trắng cam sáng sau khi khởi động
const ORANGE: [number, number, number] = [255, 107, 44];

const wordScaleAt = (f: number) => mix(3.2, 1, ramp(f, 2, 11, EASE.snappy));

export const OutlineWordFill: React.FC = () => {
  const frame = useCurrentFrame();

  const born = ramp(frame, 2, 6, EASE.out);
  const ws = wordScaleAt(frame);
  const zoomBlur = Math.min(6, Math.abs(wordScaleAt(frame + 0.5) - wordScaleAt(frame - 0.5)) * 9);
  const cin = ramp(frame, 8, 10, EASE.out);
  const shrink = ramp(frame, 8, 44, EASE.out);
  const ext = ramp(frame, 28, 18, EASE.out);
  const warm = ramp(frame, 44, 9, EASE.swift);
  const lit = frame >= POP ? 1 : 0; // Cắt cứng: không tồn tại trạng thái trung gian
  const flash = lit * (1 - ramp(frame, POP, 8, EASE.out));
  const lock = lit * (0.55 + 0.45 * flash); // Sau khi khoá giữ một nửa màu cam
  const shock = ramp(frame, POP, 14, EASE.out);
  // Vòng chính tự quay đến khoảnh khắc thắp sáng thì "khoá chết" (trượt thêm 6° rồi phanh đứng); vòng vạch chia trong tiếp tục quay ngược chiều chậm, đoạn hold khung hình vẫn đang thở
  const rot = 0.22 * Math.min(frame, POP) + (frame > POP ? 6 * ramp(frame, POP, 14, EASE.out) : 0);
  const rotIn = -0.14 * frame;
  const sub = (d: number) => ramp(frame, 56 + d, 14, EASE.snappy);
  const push = 1 + 0.015 * ramp(frame, 0, OUTLINE_WORD_FILL_DURATION, EASE.swift);

  const strokeC = lerpColor(GREY, HOT, warm);
  const lineC = lit ? lerpColor([150, 120, 100], ORANGE, lock) : lerpColor(GREY, [150, 120, 100], warm);
  const lineEnd = CX - R - 28; // Đường ngang dừng ở ngoài mép vòng 28px

  return (
    <AbsoluteFill style={{ background: L.bg[1] }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.5 }} fill={{ x: 0.5, y: 1.1 }} intensity={0.45 + 0.5 * flash + 0.15 * lit} grain={0.09} vignette={0.6}>
        <Dust look={L} count={22} seed={3} drift={0.12} opacity={0.4} />
      </Stage>

      <AbsoluteFill style={{ transform: `scale(${push.toFixed(5)})` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          {/* Vòng xung kích: khoảnh khắc thắp sáng toả ra từ mép vòng rồi tan (chỉ một lần) */}
          {lit > 0 && shock < 1 && (
            <circle cx={CX} cy={CY} r={R + shock * 160} fill="none" stroke={alpha('#ff8a4c', 0.55 * (1 - shock))} strokeWidth={2 + 10 * (1 - shock)} />
          )}
          <g transform={`translate(${CX} ${CY}) scale(${mix(2.8, 1, shrink).toFixed(5)})`} opacity={cin}>
            {/* Vòng nét đứt chính (tự quay) */}
            <g transform={`rotate(${rot.toFixed(3)})`}>
              <circle r={R} fill="none" stroke={lineC} strokeWidth={2} strokeDasharray="22 18" />
              {[0, 90, 180, 270].map((a) => (
                <line key={a} x1={0} y1={-R - 22} x2={0} y2={-R + 10} stroke={lineC} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${a})`} />
              ))}
            </g>
            {/* Vòng vạch chia trong (quay chậm ngược chiều, giảm sáng: lớp kết cấu) */}
            <g transform={`rotate(${rotIn.toFixed(3)})`}>
              <circle r={R - 34} fill="none" stroke={lineC} strokeWidth={1} opacity={0.35} />
              {Array.from({ length: 72 }, (_, i) => {
                const major = i % 6 === 0;
                return (
                  <line key={i} x1={0} y1={-(R - 34)} x2={0} y2={-(R - (major ? 58 : 44))} stroke={lineC}
                    strokeWidth={major ? 2 : 1.2} opacity={major ? 0.7 : 0.32} transform={`rotate(${i * 5})`} />
                );
              })}
            </g>
          </g>
          {/* Hai đường ngang nét đứt: từ mép khung vươn vào ngoài mép vòng */}
          <line x1={0} y1={CY} x2={lineEnd * ext} y2={CY} stroke={lineC} strokeWidth={2} strokeDasharray="14 12" opacity={ext} />
          <line x1={1920} y1={CY} x2={1920 - lineEnd * ext} y2={CY} stroke={lineC} strokeWidth={2} strokeDasharray="14 12" opacity={ext} />
          {/* Chấm ngắm cuối đường */}
          <circle cx={lineEnd * ext} cy={CY} r={5} fill={lineC} opacity={ext} />
          <circle cx={1920 - lineEnd * ext} cy={CY} r={5} fill={lineC} opacity={ext} />
        </svg>

        {/* Số đọc: phía trên đường ngang, trái = giá trị cũ (yếu), phải = giá trị mới (lúc thắp sáng chuyển cam) */}
        <div style={{ position: 'absolute', left: 120, top: CY - 74, opacity: ext, transform: `translateX(${((1 - ext) * -30).toFixed(2)}px)`, ...type(30, 500, { mono: true }), letterSpacing: '0.12em', color: L.ink3 }}>
          BEFORE <span style={{ color: L.ink2 }}>1 week</span>
        </div>
        <div style={{ position: 'absolute', right: 120, top: CY - 74, opacity: ext, transform: `translateX(${((1 - ext) * 30).toFixed(2)}px)`, ...type(30, 500, { mono: true }), letterSpacing: '0.12em', color: L.ink3, textAlign: 'right' }}>
          AFTER <span style={{ color: lit ? L.accent : L.ink2, textShadow: lit && flash > 0.02 ? `0 0 ${(18 * flash).toFixed(1)}px ${alpha(L.accent, 0.8)}` : undefined }}>4 hrs</span>
        </div>

        {/* Dòng mở đề / dòng phụ: trong vòng, trên dưới chữ */}
        {/* Dòng mở đề = chữ ký thương hiệu: biểu tượng nhỏ đảo trắng + brand mẫu viết toàn chữ thường (quy cách wordmark: không viết hoa toàn bộ) */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY - 200, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: sub(0), transform: `translateY(${((1 - sub(0)) * 16).toFixed(2)}px)`, ...type(28, 600, { mono: true }), letterSpacing: '0.16em', color: L.ink2 }}>
          <BrandMark size={40} tone="dark" />
          <span>{BRAND.name}</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY + 128, textAlign: 'center', opacity: sub(3), transform: `translateY(${((1 - sub(3)) * 16).toFixed(2)}px)`, ...type(40, 450), letterSpacing: '-0.01em', color: L.ink2 }}>
          One prompt to a finished promo.
        </div>

        {/* Chữ hai lớp: lớp dưới viền rỗng, lớp trên đặc trắng nóng (cắt cứng) */}
        <div style={{
          position: 'absolute', left: CX, top: CY, fontFamily: STATIC_SANS, fontSize: SIZE, fontWeight: 500, letterSpacing: '0.005em', lineHeight: 1,
          opacity: born, transform: `translate(-50%, -54%) scale(${ws.toFixed(5)})`, whiteSpace: 'nowrap',
        }}>
          <div style={{
            color: 'transparent', WebkitTextStroke: `2px ${strokeC}`, opacity: 1 - lit,
            filter: zoomBlur > 0.05 ? `blur(${(zoomBlur / ws).toFixed(2)}px)` : warm > 0.01 ? `drop-shadow(0 0 ${(10 * warm).toFixed(1)}px ${alpha('#ff9a5c', 0.5 * warm)})` : undefined,
          }}>
            {WORD}
          </div>
          <div style={{
            position: 'absolute', inset: 0, color: '#fff5ee', opacity: lit,
            textShadow: flash > 0.01 ? `0 0 ${(14 * flash).toFixed(1)}px rgba(255,255,255,${(0.7 * flash).toFixed(3)}), 0 0 ${(60 * flash).toFixed(1)}px ${alpha(L.accent, 0.65 * flash)}` : `0 0 40px ${alpha(L.accent, 0.18)}`,
          }}>
            {WORD}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
