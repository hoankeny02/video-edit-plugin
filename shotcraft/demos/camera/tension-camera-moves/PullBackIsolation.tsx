// Kéo xa cô lập thu cuối (pull-back-isolation) — pull-back shot.
// Vùng chứa camera scale 2.2→0.62 (0–110f, Easing.out(cubic)): mở đầu áp sát cận cảnh thẻ chính
// "99.9%", từ từ kéo lùi lộ ra 8 thẻ anh em xung quanh. Từ frame 30 các thẻ anh em theo khoảng cách đến thẻ chính
// từ gần đến xa lần lượt tắt lệch nhịp (mỗi 8f một thẻ, opacity→0 + brightness ép tối);
// nền 60–110f từ nền sáng chìm vào nền tối có sắc độ #111216; quầng trắng của thẻ chính 60–100f hiện dần.
// Frame 110–150 hoàn toàn đứng yên: giữa nền tối treo lơ lửng một thẻ nhỏ phát sáng — cả video chỉ vì một con số này.
//
// Điểm cải tổ: thẻ chính từ "lớp phủ trắng đè lên thẻ giữ chỗ" thành thẻ chỉ số cấp xuất bản (nhãn + số lớn +
// dải tỉ lệ uptime 90 ngày + chân thẻ); camera dàn bố cục theo 2.2 lần (CSS zoom) rồi thu nhỏ, cận cảnh mở đầu
// chữ sắc nét (chuẩn thẩm mỹ Q2); thẻ anh em khi tắt thì hơi lún xuống (scale 0.97) + mất nét, chứ không phải xám đi tại chỗ;
// nền từ nền sáng ánh sáng mềm cross-fade chìm vào nền tối, quầng sáng mang sắc lạnh, mép trên của mặt thẻ đón sáng hiện ra theo nền tối.
import React from 'react';
import { useCurrentFrame, interpolate, Easing, AbsoluteFill } from 'remotion';
import { Card, G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, Grain, mix, softShadow } from '../../_fixtures/Polish';

export const PULL_BACK_ISOLATION_DURATION = 150; // 110f kéo lùi + 40f treo đứng yên

// 8 thẻ anh em: độ lệch so với tâm thẻ chính (960,540) + kích thước + seed
const SIBS = [
  { dx: -620, dy: -330, w: 360, h: 240, seed: 3 },
  { dx: 10, dy: -390, w: 420, h: 220, seed: 4 },
  { dx: 620, dy: -320, w: 380, h: 260, seed: 5 },
  { dx: -680, dy: 20, w: 340, h: 230, seed: 6 },
  { dx: 700, dy: 40, w: 360, h: 250, seed: 7 },
  { dx: -600, dy: 360, w: 400, h: 240, seed: 8 },
  { dx: 40, dy: 400, w: 440, h: 220, seed: 9 },
  { dx: 640, dy: 350, w: 370, h: 250, seed: 10 },
].map((s) => ({ ...s, dist: Math.hypot(s.dx, s.dy) }));

// Xếp hạng theo khoảng cách đến thẻ chính → thứ tự tắt lệch nhịp (gần tắt trước)
const RANKED = SIBS.map((s, i) => i).sort((a, b) => SIBS[a].dist - SIBS[b].dist);
const FADE_START = RANKED.reduce<number[]>((acc, idx, rank) => {
  acc[idx] = 30 + rank * 8;
  return acc;
}, []);
const FADE_DUR = 16;

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

// Hệ số bố cục camera = hệ số cận cảnh ban đầu: raster theo 2.2 lần, sau đó chỉ thu nhỏ
const Z = 2.2;

// Dải tỉ lệ render thành công 90 ngày: xác định, phần lớn xanh toàn bộ, 2 ngày suy giảm (để 99.9% đáng tin)
const DAYS = Array.from({ length: 45 }, (_, i) => (i === 17 ? 1 : i === 33 ? 2 : 0));

const HeroCard: React.FC<{ rim: number }> = ({ rim }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      borderRadius: 18,
      background: 'linear-gradient(180deg, #ffffff 0%, #fbfbfa 100%)',
      border: '1px solid rgba(20,22,28,0.08)',
      boxSizing: 'border-box',
      padding: '30px 34px 26px',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: FONT.sans,
      overflow: 'hidden',
      boxShadow: `inset 0 1px 0 rgba(255,255,255,${0.9 + rim * 0.1})`,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 9, height: 9, borderRadius: 5, background: '#2fa36b', boxShadow: '0 0 0 4px rgba(47,163,107,0.14)' }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: G.ink1, letterSpacing: '-0.01em' }}>Render success</div>
      <div style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 550, color: G.ink2, padding: '3px 9px', borderRadius: 7, background: G.fill, boxShadow: `inset 0 0 0 1px ${G.hairline}` }}>
        90 days
      </div>
    </div>
    <div
      style={{
        marginTop: 18,
        fontSize: 128,
        fontWeight: 700,
        lineHeight: 0.96,
        letterSpacing: '-0.045em',
        color: G.ink1,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      99.9<span style={{ fontSize: '0.56em', fontWeight: 600, color: G.ink2, marginLeft: '0.04em' }}>%</span>
    </div>
    <div style={{ marginTop: 'auto', display: 'flex', gap: 3, height: 30, alignItems: 'stretch' }}>
      {DAYS.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            borderRadius: 2,
            background: d === 0 ? 'rgba(47,163,107,0.78)' : d === 1 ? '#e2a23b' : 'rgba(47,163,107,0.4)',
          }}
        />
      ))}
    </div>
    <div style={{ marginTop: 10, display: 'flex', fontSize: 13, color: G.ink3, fontVariantNumeric: 'tabular-nums' }}>
      <span>90 days ago</span>
      <span style={{ marginLeft: 'auto' }}>Today</span>
    </div>
  </div>
);

export const PullBackIsolation: React.FC = () => {
  const frame = useCurrentFrame();

  // camera kéo lùi: 2.2 (cận cảnh sát mặt) → 0.62 (toàn cảnh lớn treo lơ lửng)
  const scale = interpolate(frame, [0, 110], [2.2, 0.62], {
    easing: Easing.out(Easing.cubic),
    ...clamp,
  });

  // nền chìm vào bóng tối (60–110f): nền sáng ánh sáng mềm → nền tối có sắc độ, cross-fade
  const bgT = interpolate(frame, [60, 110], [0, 1], { easing: Easing.inOut(Easing.quad), ...clamp });

  // quầng sáng thẻ chính hiện dần (60–100f)
  const glow = interpolate(frame, [60, 100], [0, 1], { easing: Easing.inOut(Easing.quad), ...clamp });

  return (
    <AbsoluteFill style={{ background: G.dark, overflow: 'hidden' }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.3 }} grain={0} />
      <AbsoluteFill style={{ opacity: bgT }}>
        <Backdrop tone="dark" light={{ x: 0.5, y: 0.5 }} accent="#5b63d3" grain={0} vignette={0.6} />
      </AbsoluteFill>

      {/* vùng chứa camera: dàn bố cục theo Z lần, rồi lấy tâm thẻ chính (tâm khung hình) làm gốc scale(scale/Z) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920 * Z,
          height: 1080 * Z,
          transformOrigin: `${960 * Z}px ${540 * Z}px`,
          transform: `translate(${960 - 960 * Z}px, ${540 - 540 * Z}px) scale(${scale / Z})`,
        }}
      >
        <div style={{ position: 'relative', width: 1920, height: 1080, zoom: Z }}>
          {/* thẻ anh em: từ gần đến xa tắt lệch nhịp, khi tắt hơi lún xuống */}
          {SIBS.map((s, i) => {
            const t0 = FADE_START[i];
            const k = interpolate(frame, [t0, t0 + FADE_DUR], [0, 1], clamp);
            // độ trong suốt đi trước (ease-out), ép tối đi sau (k²): quá trình tắt không dừng lại thành một tấm xám trên nền sáng
            const op = 1 - EASE.out(k);
            const dk = k * k;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 960 + s.dx - s.w / 2,
                  top: 540 + s.dy - s.h / 2,
                  opacity: op,
                  // ép tối + hơi mất nét: như chìm vào chỗ tối
                  filter: k > 0.001 ? `brightness(${mix(1, 0.3, dk).toFixed(3)}) blur(${(k * 5).toFixed(2)}px)` : undefined,
                  transform: `scale(${mix(1, 0.97, k)})`,
                }}
              >
                <Card w={s.w} h={s.h} seed={s.seed} />
              </div>
            );
          })}

          {/* thẻ chính: 520×340 ở giữa; sau khi rơi vào nền tối thì vòng ngoài có quầng trắng lạnh */}
          <div
            style={{
              position: 'absolute',
              left: 960 - 260,
              top: 540 - 170,
              width: 520,
              height: 340,
              borderRadius: 18,
              boxShadow:
                `${softShadow(18, { strength: 1 - glow * 0.6 })}, ` +
                `0 0 70px rgba(214,222,255,${(glow * 0.32).toFixed(3)}), 0 0 180px rgba(150,162,240,${(glow * 0.2).toFixed(3)})`,
            }}
          >
            <HeroCard rim={glow} />
          </div>
        </div>
      </div>
      <Grain opacity={mix(0.05, 0.09, bgT)} blend={bgT > 0.5 ? 'soft-light' : 'overlay'} />
    </AbsoluteFill>
  );
};
