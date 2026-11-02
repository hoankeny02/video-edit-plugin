// gradient-transition — nền chuyển mượt giữa ba loại gradient CSS linear → radial → conic:
// trong cùng một loại thì nội suy từng tham số (góc / color stop / tâm / bán kính / góc bắt đầu), giữa các loại dùng cross-fade hẹp để đổi loại mà không đổi cảm giác.
//
// Thiết kế lại vòng hai (tím cực quang · mở màn buổi ra mắt):
// - look = aurora (nền tối tím hồng). Gradient chính là hình ảnh chủ đạo — tiền cảnh chỉ có một bộ chữ lớn, nhịp đổi theo loại gradient:
//   "Bend light." (linear: góc quét qua) → "Focus it." (radial: đốm sáng đi chéo và hội tụ) → wordmark brand mẫu (conic: vòng ba màu xoay).
//   Động từ của mỗi đoạn văn bản mô tả đúng chuyển động tham số của gradient đoạn đó, văn bản chính là thủ pháp.
// - Màu sắc: không còn bảy sắc cầu vồng — cả ba đoạn lấy màu trong cùng một bộ tím / magenta / xanh băng, vòng ngoài tối đi (điều kiện để đốm sáng đoạn radial thành lập,
//   cũng để chữ trắng có tương phản); conic đổi thành vòng ba màu A→B→C→A, tâm đặt ở sau bên phải wordmark và làm mờ trước trên canvas nhỏ, xoá điểm nhọn.
// - Hiệu năng: ba lớp gradient vẽ trên canvas nhỏ 480×270 rồi transform phóng 4× (phóng ở giai đoạn composite tự nhiên làm mềm, blur làm trên canvas nhỏ,
//   chi phí mỗi khung bằng 1/16 blur thời gian thực toàn màn hình), bên trên chồng hạt để tránh banding h264.
// - Ghi chú kỹ thuật ở đáy: bên trái đọc thời gian thực tham số gradient đang nội suy (mono), bên phải số đoạn — cho người xem thấy "đây là tham số đang động".
//
// Bảng thời gian (30fps, tổng 200f):
//   0–68    linear: góc 18°→198° (swift in-out), color stop ba mức sáng nội suy ba kênh HSL; 6–26f "Bend light." nhô lên từng từ
//   56–68   cross-fade linear → radial (12f), cả hai lớp đều đang động
//   56–132  radial: tâm (24%,72%) → (68%,38%) đi chéo, bán kính 48%→80% nở ra; 52–62f câu cũ nhòe và bay lên, 66–86f "Focus it."
//   118–132 cross-fade radial → conic (14f)
//   118–200 conic: góc bắt đầu 0→250° xoay (ease-out đuôi dài, càng xoay càng chậm rồi dừng); 114–124f câu cũ rút lui,
//           128–150f wordmark brand mẫu vào với khoảng cách chữ thu lại (khung biểu tượng được vẽ ra, cắt xiên trượt vào), 140–160f câu ngắn của brand; 160–200f hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, Grain, bezier, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, TYPE, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, PITCH, BrandMark } from '../../_fixtures/Brand';

export const GRADIENT_TRANSITION_DURATION = 200;

const L = LOOKS.aurora;

type H3 = [number, number, number];
const hsl = ([h, s, l]: H3, a = 1) => `hsla(${h.toFixed(1)},${s.toFixed(1)}%,${l.toFixed(1)}%,${a})`;
// nội suy độc lập ba kênh HSL (không bị xám như RGB)
const mixH = (a: H3, b: H3, k: number): H3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// canvas nhỏ: gradient vẽ trên 480×270, phóng 4× phủ kín
const SW = 480, SH = 270;
const SLOW = bezier(0.45, 0, 0.2, 1);

const layer = (background: string, opacity: number, extra?: React.CSSProperties): React.CSSProperties => ({
  position: 'absolute', inset: 0, background, opacity, ...extra,
});

export const GradientTransition: React.FC = () => {
  const f = useCurrentFrame();

  // ── linear: góc quét qua + color stop trôi ──
  const p1 = ramp(f, 0, 68, EASE.swift);
  const ang = mix(18, 198, p1);
  const l1a = mixH([300, 86, 64], [330, 88, 66], p1);
  const l1b = mixH([268, 76, 40], [250, 78, 44], p1);
  const l1c: H3 = [250, 62, 7];
  // color stop kéo giãn độ sáng (64 → 40 → 7), khi góc quét qua thì hướng của dải sáng nhìn thấy ngay
  const bg1 =
    `radial-gradient(ellipse 60% 70% at ${mix(18, 70, p1).toFixed(1)}% ${mix(10, 22, p1).toFixed(1)}%, ${hsl(l1a, 0.3)}, ${hsl(l1a, 0)} 70%), ` +
    `linear-gradient(${ang.toFixed(2)}deg, ${hsl(l1a)} 0%, ${hsl(l1b)} 34%, ${hsl(l1c)} 78%, ${hsl(l1c)} 100%)`;

  // ── radial: tâm đi chéo + bán kính nở ra (bán kính px, bán kính circle của CSS chỉ nhận độ dài) ──
  const p2 = ramp(f, 56, 76, EASE.swift);
  const rcx = mix(24, 68, p2), rcy = mix(72, 38, p2), rr = mix(48, 80, p2);
  const core = mixH([326, 92, 72], [282, 88, 70], p2);
  const mid = mixH([292, 72, 38], [256, 74, 36], p2);
  const rpx = (rr / 100) * SW;
  const bg2 =
    `radial-gradient(circle ${rpx.toFixed(1)}px at ${rcx.toFixed(2)}% ${rcy.toFixed(2)}%, ${hsl(core)} 0%, ${hsl(mid)} 36%, ${hsl([250, 62, 8])} 100%)`;

  // ── conic: vòng ba màu A→B→C→A xoay, tâm ở sau bên phải wordmark ──
  const p3 = ramp(f, 118, 82, SLOW);
  const from = mix(0, 250, p3);
  const bg3 =
    `conic-gradient(from ${from.toFixed(2)}deg at 64% 54%, hsl(262,84%,60%), hsl(322,86%,64%), hsl(205,90%,68%), hsl(262,84%,60%))`;

  // trọng số cross-fade (cửa sổ hẹp)
  const x12 = ramp(f, 56, 12, EASE.smooth);
  const x23 = ramp(f, 118, 14, EASE.smooth);
  const w1 = 1 - x12;
  const w2 = x12 - x23;
  const w3 = x23;

  // đọc tham số (ghi chú đáy)
  const phase = f < 62 ? 0 : f < 125 ? 1 : 2;
  const readout = [
    `linear-gradient(${Math.round(ang)}deg, …)`,
    `radial-gradient(circle ${Math.round(rr)}% at ${Math.round(rcx)}% ${Math.round(rcy)}%)`,
    `conic-gradient(from ${Math.round(from)}deg at 64% 54%)`,
  ][phase];

  // khoảng cách chữ wordmark brand mẫu thu lại
  const markP = ramp(f, 128, 26, EASE.snappy);
  const subP = ramp(f, 142, 20, EASE.snappy);

  return (
    <AbsoluteFill style={{ background: L.bg[2], overflow: 'hidden' }}>
      {/* Nền ba lớp: vẽ trên canvas nhỏ, phóng 4× */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${1920 / SW})`, transformOrigin: '0 0' }}>
        <div style={layer(bg1, w1)} />
        <div style={layer(bg2, w2)} />
        {w3 > 0.001 && (
          <div style={{ position: 'absolute', inset: 0, opacity: w3 }}>
            {/* Mở rộng ra ngoài rồi blur: xoá điểm nhọn ở tâm vòng và dải cứng của color stop, mép không lộ đen */}
            <div style={layer(bg3, 1, { inset: -14, filter: 'blur(9px)' })} />
            {/* Vòng ngoài tối đi + bên trái tối đi, để chữ trắng có tương phản */}
            <div style={layer(`radial-gradient(ellipse 62% 78% at 64% 54%, rgba(8,5,18,0) 18%, rgba(8,5,18,0.55) 64%, rgba(8,5,18,0.92) 100%)`, 1)} />
            <div style={layer(`linear-gradient(90deg, rgba(8,5,18,0.55) 0%, rgba(8,5,18,0) 46%)`, 1)} />
          </div>
        )}
      </div>
      {/* Hai đoạn đầu cũng cho vùng chữ bên trái một lớp tối đi */}
      <div style={layer(`linear-gradient(90deg, rgba(8,5,18,0.42) 0%, rgba(8,5,18,0) 55%)`, 1 - w3)} />
      <div style={layer(`radial-gradient(ellipse 80% 80% at 50% 50%, rgba(6,4,14,0) 55%, rgba(6,4,14,0.55) 100%)`, 1)} />
      <Grain opacity={0.1} blend="soft-light" />

      {/* Tiền cảnh: mỗi đoạn một câu, động từ mô tả chuyển động tham số của gradient đoạn đó */}
      <div style={{ position: 'absolute', left: 160, top: 404, ...type(TYPE.display, 760), color: L.ink, textShadow: `0 10px 50px ${alpha('#05020c', 0.35)}` }}>
        {f < 66 && <TextReveal text="Bend light." by="word" variant="blur" start={6} each={20} gap={5} out={{ start: 52, dur: 12 }} />}
      </div>
      <div style={{ position: 'absolute', left: 160, top: 404, ...type(TYPE.display, 760), color: L.ink, textShadow: `0 10px 50px ${alpha('#05020c', 0.35)}` }}>
        {f >= 62 && f < 128 && <TextReveal text="Focus it." by="word" variant="blur" start={66} each={20} gap={5} out={{ start: 114, dur: 12 }} />}
      </div>
      {f >= 124 && (
        <div style={{ position: 'absolute', left: 160, top: 300 }}>
          <div style={{ ...type(TYPE.label, 700, { caps: true }), letterSpacing: '0.3em', color: alpha(L.ink, 0.75), opacity: ramp(f, 124, 16, EASE.out) }}>
            Introducing
          </div>
          {/* Wordmark brand: biểu tượng (khung được vẽ ra → cắt xiên trượt vào) + brand mẫu toàn chữ thường, khoảng cách chữ thu lại */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 44, marginTop: 30,
            opacity: ramp(f, 128, 12, EASE.out),
            filter: markP < 0.98 ? `blur(${((1 - markP) * 14).toFixed(2)}px)` : undefined,
          }}>
            <BrandMark size={168} tone="dark" frameProgress={ramp(f, 128, 18, EASE.snappy)} cutProgress={ramp(f, 138, 14, EASE.snappy)} />
            <div style={{
              fontFamily: BRAND.font, fontSize: 156, fontWeight: 700, lineHeight: 1, whiteSpace: 'nowrap', color: L.ink,
              letterSpacing: `${mix(0.1, 0.01, markP).toFixed(4)}em`,
              textShadow: `0 12px 60px ${alpha('#05020c', 0.4)}`,
            }}>
              {BRAND.name}
            </div>
          </div>
          <div style={{
            ...type(TYPE.h3, 500), color: alpha(L.ink, 0.82), marginTop: 40,
            opacity: subP, transform: `translateY(${((1 - subP) * 18).toFixed(2)}px)`,
          }}>
            {PITCH.en.motto}
          </div>
        </div>
      )}

      {/* Ghi chú kỹ thuật ở đáy: tham số thời gian thực + số đoạn */}
      <div style={{ position: 'absolute', left: 160, right: 160, bottom: 96, opacity: ramp(f, 0, 16, EASE.out) }}>
        <div style={{ height: 1.5, background: alpha(L.ink, 0.18) }} />
        <div style={{ display: 'flex', marginTop: 22, alignItems: 'baseline' }}>
          <div style={{ ...type(30, 500, { mono: true }), color: alpha(L.ink, 0.7) }}>{readout}</div>
          <div style={{ marginLeft: 'auto', ...type(30, 600, { mono: true }), color: alpha(L.ink, 0.7) }}>
            <span style={{ color: L.ink }}>{String(phase + 1).padStart(2, '0')}</span> / 03
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
