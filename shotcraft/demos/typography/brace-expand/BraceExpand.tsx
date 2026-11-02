// brace-expand — Brace Expand Reveal: màn kéo bằng ngoặc nhọn
// Một cặp ngoặc nhọn sát nhau hiện ra ở chính giữa với cỡ chữ nhỏ, ngay sau đó kèm một lần vọt bật ra hai bên trái phải và phóng lên cỡ tiêu đề, tiêu đề giữa hai ngoặc như tấm màn được kéo ra
// hé lộ từ giữa (bề rộng clip buộc chặt vào khoảng cách giữa hai ngoặc), chốt hình xong khoảng cách chữ lại giãn nhẹ.
//
// Thiết kế lại lần hai (đêm khuya · thẻ chữ ra mắt cho developer):
// - look = midnight. Khung hình là một thẻ chữ ra mắt sản phẩm kỹ thuật: ngoặc nhọn monospace 300px xanh điện (kèm bloom) kẹp lấy
//   tên thương hiệu "brand mẫu" độ đậm 800 164px (toàn chữ thường, bề rộng chữ lấp đầy lòng ngoặc); phía trên là dòng mở đề monospace "// shot recipes for your agent",
//   phía dưới phụ đề (câu ngắn thương hiệu Frame motion. Craft the shot.) hiện lên từng từ. Nền là lưới chấm kiểu trình soạn thảo
//   (mờ dần xuyên tâm) + đèn đỉnh + dải sáng đường chân trời, dưới ngoặc có một vệt phản chiếu ánh sáng lạnh.
// - Mở màn: frame 0 giữa khung hình đã có một con trỏ nhập nhấp nháy (cảm giác trình soạn thảo, không phải frame trống); 6f con trỏ bị một cặp ngoặc nhỏ 0.4 lần sát nhau
//   "{}" thay thế bằng cắt cứng (ký hiệu "bốp" hiện ở đó, không fade-in) — trước hết dựng nhận thức "đây là một cặp ngoặc".
// - Động tác chính: từ 14f lò xo vật lý ex (damping 14 / stiffness 130: sau khi bật ~8f vào vị trí, ~11f đỉnh vọt ≈9%, một lần nảy lại);
//   sc = mix(0.4, 1, ex), nửa bề rộng màn x = (HALF−mép trong)·ex·sc, dịch chuyển và phóng nhân vào nhau (bản thân phóng cũng đang đẩy ngoặc ra);
//   tâm ngoặc = ±(x + mép trong·sc), bề rộng clip chữ = 2x, buộc chặt vào mép trong ngoặc, ngoặc và chữ dùng chung một sc. Ngoặc có motion blur có hướng theo vận tốc ngang, chốt hình thì bằng 0.
// - Dư âm: sau khi chốt, khoảng cách chữ −0.05em → −0.03em giãn ra (thở một hơi), bloom của ngoặc hạ từ đỉnh; dòng mở đề và phụ đề vào cảnh sau đó.
//
// Bảng thời gian (30fps, tổng 120f):
//   0–6     con trỏ nhấp nháy (giữa, frame 0 đã có)
//   6–14    ngoặc nhỏ "{}" cắt cứng xuất hiện, đứng yên 8f
//   14–38   bật ra: lò xo ~22f vào vị trí, ~25f đỉnh vọt ≈9%, ~38f hội tụ; chữ được "kéo" ra từ giữa
//   40–64   giãn: khoảng cách chữ −0.05→−0.03em (smooth), bloom hạ xuống
//   44–80   dòng mở đề khép khoảng cách chữ vào cảnh (44f), phụ đề hiện từng từ (từ 54f)
//   80–120  hold: cả khung tiến cực chậm 1→1.012
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, glow, springAt, type } from '../../_fixtures/Look';
import { BRAND, PITCH } from '../../_fixtures/Brand';

export const BRACE_EXPAND_DURATION = 120;

const L = LOOKS.midnight;
const CY = 520; // Đường giữa tiêu đề
const HALF = 676; // Nửa khoảng cách cuối cùng của tâm ngoặc (px)
const BRACE_FS = 300; // Cỡ chữ cuối của ngoặc
const BRACE_INNER = 64; // Khoảng cách từ tâm glyph ngoặc tới mép trong (×sc), clip tính từ đây
const TITLE = BRAND.name; // Wordmark toàn chữ thường
const TITLE_FS = 164; // Bề rộng chữ ≈ bề rộng lòng ngoặc 2·(HALF−mép trong): kéo màn hết cỡ mới lộ đủ (đổi câu chữ phải chỉnh HALF hoặc cỡ chữ đồng bộ)
const APPEAR = 6;
const EXPAND = 14;

const expandAt = (f: number) => (f < EXPAND ? 0 : springAt(f, EXPAND, { damping: 14, stiffness: 130 }));
// Nửa bề rộng màn x = (HALF − mép trong)·ex·sc; tâm ngoặc = ±(x + mép trong·sc) — khi ex=0 mép trong hai ngoặc áp sát thành "{}"
const braceX = (f: number) => {
  const ex = expandAt(f);
  return (HALF - BRACE_INNER) * ex * mix(0.4, 1, ex);
};

const Brace: React.FC<{ ch: string; x: number; sc: number; v: number; glowK: number }> = ({ ch, x, sc, v, glowK }) => (
  <SpeedBlur vx={v} amount={0.22} max={16}>
    <div style={{
      position: 'absolute', left: 960 + x, top: CY, transform: `translate(-50%, -52%) scale(${sc.toFixed(4)})`,
      fontFamily: FONT.mono, fontSize: BRACE_FS, fontWeight: 500, lineHeight: 1, color: L.accent,
      textShadow: glow(L.accent, 0.5 + 0.5 * glowK),
    }}>{ch}</div>
  </SpeedBlur>
);

export const BraceExpand: React.FC = () => {
  const frame = useCurrentFrame();
  const on = frame >= APPEAR;
  const ex = expandAt(frame);
  const sc = mix(0.4, 1, ex);
  const x = braceX(frame);
  const v = braceX(frame + 0.5) - braceX(frame - 0.5); // Vận tốc ngang của ngoặc (px/frame)

  // Bề rộng hé lộ chữ: buộc chặt vào mép trong ngoặc (= 2x), hai bên feather 14px (hẹp thì co theo)
  const clipW = Math.max(0, 2 * x);
  const bx = x + BRACE_INNER * sc; // Tâm ngoặc
  const feather = Math.min(14, clipW / 4);
  const mask = `linear-gradient(90deg, transparent 0px, #000 ${feather}px, #000 calc(100% - ${feather}px), transparent 100%)`;

  // Sau khi chốt khoảng cách chữ giãn + bloom hạ (đỉnh bloom theo lần vọt)
  const relax = ramp(frame, 40, 24, EASE.smooth);
  const ls = mix(-0.05, -0.03, relax);
  const glowK = Math.min(1, ex) * (1 - ramp(frame, 34, 30, EASE.out));

  // Con trỏ: 0–6f nhấp nháy
  const caretOn = !on && Math.floor(frame / 3) % 2 === 0;

  const cam = 1 + 0.012 * ramp(frame, 70, 50, EASE.smooth);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.02 }} fill={null} horizon={0.66} breathe={0.4}>
        {/* Lưới chấm trình soạn thảo: ô 32px, giữa sáng, xung quanh ẩn đi */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `radial-gradient(circle, ${alpha('#a9bcff', 0.16)} 1.4px, transparent 1.8px)`,
          backgroundSize: '32px 32px', backgroundPosition: '16px 8px',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 55% at 50% 48%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 85%)',
          maskImage: 'radial-gradient(ellipse 60% 55% at 50% 48%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 85%)',
        }} />
        {/* Dải phản chiếu ánh sáng lạnh dưới ngoặc (rộng ra theo lúc bật ra) */}
        <div style={{
          position: 'absolute', left: 960 - (x + 120), width: 2 * (x + 120), top: CY + 150, height: 90,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.22 * Math.min(1, ex))} 0%, ${alpha(L.accent, 0)} 70%)`,
        }} />
      </Stage>

      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: `50% ${CY}px` }}>
        {/* Dòng mở đề: chú thích monospace */}
        <div style={{
          position: 'absolute', left: 0, right: 0, top: CY - 248, textAlign: 'center', color: L.accent2,
          ...type(32, 500, { mono: true }), letterSpacing: `${mix(0.5, 0.08, ramp(frame, 44, 20, EASE.snappy)).toFixed(3)}em`,
          opacity: ramp(frame, 44, 14, EASE.out),
        }}>// shot recipes for your agent</div>

        {/* Tiêu đề: bề rộng clip buộc vào khoảng cách ngoặc (cảm giác màn kéo, không phải fade-in/gõ chữ) */}
        {on && (
          <div style={{
            position: 'absolute', left: 960 - clipW / 2, width: clipW, top: CY - 110, height: 220, overflow: 'hidden',
            WebkitMaskImage: mask, maskImage: mask,
          }}>
            <div style={{
              position: 'absolute', left: clipW / 2, top: 110, transform: `translate(-50%, -54%) scale(${sc.toFixed(4)})`,
              fontFamily: FONT.sans, fontSize: TITLE_FS, fontWeight: 800, letterSpacing: `${ls.toFixed(4)}em`, lineHeight: 1,
              whiteSpace: 'nowrap',
              backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e8eeff 55%, #a9b9e8 100%)',
              WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', paddingBottom: 8,
            }}>{TITLE}</div>
          </div>
        )}

        {on && <Brace ch="{" x={-bx} sc={sc} v={-v} glowK={glowK} />}
        {on && <Brace ch="}" x={bx} sc={sc} v={v} glowK={glowK} />}

        {/* Con trỏ mở màn */}
        {caretOn && (
          <div style={{
            position: 'absolute', left: 960 - 4, top: CY - 60, width: 8, height: 120, borderRadius: 2,
            background: L.accent, boxShadow: glow(L.accent, 0.6),
          }} />
        )}

        {/* Phụ đề */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY + 170, textAlign: 'center', color: L.ink2, ...type(44, 450) }}>
          <TextReveal text={PITCH.en.motto} by="word" variant="blur" start={54} each={16} gap={3} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
