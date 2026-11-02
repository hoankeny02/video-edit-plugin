// gradient-word-sweep v3 — lô 12 chỉnh nhẹ theo ý kiến người dùng (giữ cấu trúc v2):
// 1) Tia chớp ngả đỏ tím + nét mảnh lại (giảm khoảng một nửa);
// 2) Cường độ bloom tổng thể hạ nhẹ (opacity các lớp glow giảm xuống);
// 3) Gradient đuôi của mặt sóng: ký tự vừa được thắp sáng có glow mạnh nhất, theo khoảng cách quét qua suy giảm về trạng thái ổn định
//    (lớp tăng sáng trailing-window, sau khi tô xong fade-out về nhịp thở ổn định).
// Lớp chất cảm (bản sửa v4):
// a) Sửa "glow hình hộp": mask/clip của lớp glow trước đây cắt trên hộp chữ, blur tràn ra ngoài hộp bị cắt thành hình chữ nhật —
//    đổi thành mọi lớp có blur đều đặt vào hộp Halo mở rộng PAD xung quanh, mốc màu mask dùng calc quy đổi về toạ độ chữ;
// b) Tia chớp từ 36 sự kiện ngẫu nhiên gom thành 7 lần theo lịch (cách nhau ≥9f, cùng khung ≤1 tia), lần cuối ~92f tắt, đoạn cuối chừa nhịp thở;
// c) Vào cảnh đổi thành hai dòng lệch pha blur-slide; cả đoạn tiến lại cực chậm 1→1.025; nền đen đổi thành gần đen có sắc độ + vignette + hạt.
// Câu chữ: từ nạp năng lượng Supercharged giữ lại (tia chớp và glow xếp theo bề rộng chữ của nó), khẩu hiệu đổi thành câu quảng bá của brand mẫu.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { EASE, Grain, Vignette, ramp } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const FONT = '"Avenir Next", Futura, "Helvetica Neue", sans-serif';
// Ảnh chụp 5: S ngả xanh lam → giữa tím → hồng → đuôi hổ phách
const GRAD = 'linear-gradient(92deg, #59c2ff 0%, #9d6bff 32%, #ff6ed4 62%, #ffc46b 100%)';

export const GRADIENT_WORD_SWEEP_DURATION = 105;

const FILL_START = 12;
const FILL_END = 30; // 18 frame ≈ 0.6s, quét nhanh
const LIGHT_START = FILL_END + 3;

// ---------- Nhiễu seeded và tia chớp ----------
const rand = mulberry32(20260718);
const FLICKER: number[] = Array.from({ length: 160 }, () => rand());

type Bolt = { d: string; long: boolean };
const makeLongBolt = (r: () => number): Bolt => {
  // Cung dài nối phía trên từ: vắt qua vài ký tự, đường gấp khúc răng cưa
  const x0 = 30 + r() * 220;
  const x1 = x0 + 160 + r() * 320;
  const yBase = 38 + r() * 42;
  const n = 7 + Math.floor(r() * 4);
  let d = `M ${x0.toFixed(1)} ${(yBase + 26 + r() * 20).toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n + (r() - 0.5) * 22;
    const arch = Math.sin((i / n) * Math.PI) * -22; // Giữa vồng lên
    const y = yBase + arch + (r() - 0.5) * 30 + (i === n ? 30 + r() * 18 : 0);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return { d, long: true };
};
const makeShortBolt = (r: () => number): Bolt => {
  // Nối ngắn giữa các ký tự: răng cưa dọc nhỏ
  const x = 60 + r() * 540;
  const y0 = 72 + r() * 24;
  const y1 = y0 + 55 + r() * 45;
  const n = 4 + Math.floor(r() * 3);
  let d = `M ${x.toFixed(1)} ${y0.toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    const xx = x + (r() - 0.5) * 30;
    d += ` L ${xx.toFixed(1)} ${y.toFixed(1)}`;
  }
  return { d, long: false };
};

const BOLTS: Bolt[] = Array.from({ length: 16 }, (_, i) =>
  i % 3 === 0 ? makeShortBolt(rand) : makeLongBolt(rand),
);
// Sự kiện nhấp nháy: theo lịch chứ không ngẫu nhiên — thưa thớt lẻ tẻ (cùng khung ≤1 tia, cách nhau ≥9f), lần cuối khoảng 92f tắt, chừa nhịp thở chốt hình
type Flash = { at: number; life: number; bolt: number };
const FLASH_AT = [2, 12, 22, 33, 43, 52, 56];
const FLASHES: Flash[] = FLASH_AT.map((d, k) => ({
  at: LIGHT_START + d,
  life: k === FLASH_AT.length - 1 ? 3 : 3 + Math.floor(rand() * 2),
  bolt: (k * 5 + 1) % BOLTS.length,
}));

// Hộp mở rộng: lớp glow có blur đặt vào hộp mở rộng PAD xung quanh, mask không còn cắt ánh sáng tràn ra thành hình chữ nhật
const PAD = 90;
// Phần trăm x trong toạ độ chữ → mốc màu mask trong hộp mở rộng
const at = (x: number) => `calc(${PAD}px + (100% - ${PAD * 2}px) * ${(Math.max(-20, Math.min(120, x)) / 100).toFixed(4)})`;
const Halo: React.FC<{ mask?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ mask, style, children }) => (
  <span
    aria-hidden
    style={{
      position: 'absolute',
      left: -PAD,
      top: -PAD,
      right: -PAD,
      bottom: -PAD,
      padding: PAD,
      ...(mask ? { WebkitMaskImage: mask, maskImage: mask } : {}),
      ...style,
    }}
  >
    <span style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}>{children}</span>
  </span>
);

export const GradientWordSweep: React.FC = () => {
  const frame = useCurrentFrame();

  // Vào cảnh: hai dòng lệch pha blur-slide (dòng hai trễ 4f), cùng một tiến độ snappy điều khiển y/blur/opacity
  const enter1 = ramp(frame, 0, 14, EASE.snappy);
  const enter2 = ramp(frame, 4, 14, EASE.snappy);
  const lineIn = (e: number): React.CSSProperties => ({
    opacity: e,
    transform: `translateY(${(1 - e) * 36}px)`,
    filter: e < 0.999 ? `blur(${((1 - e) * 10).toFixed(2)}px)` : undefined,
  });
  // Cả đoạn tiến lại cực chậm (smooth, vận tốc đầu cuối bằng 0)
  const push = 1 + 0.025 * ramp(frame, 0, 104, EASE.smooth);

  // Tiến độ tô nhanh
  const p = interpolate(frame, [FILL_START, FILL_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const pPct = p * 100;
  const filling = frame >= FILL_START && frame <= FILL_END + 4;
  const headFade = interpolate(frame, [FILL_END, FILL_END + 6], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Đuôi mặt sóng: ký tự vừa thắp sáng sáng nhất, suy giảm về phía sau; tô xong cả khối fade-out về ổn định
  const trailFade = interpolate(frame, [FILL_END, FILL_END + 10], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const TRAIL = 34; // Độ dài đuôi (% bề rộng)
  const trailMask =
    `linear-gradient(90deg, transparent 0%, transparent ${at(pPct - TRAIL)}, ` +
    `rgba(0,0,0,0.9) ${at(pPct - 3)}, rgba(0,0,0,0.9) ${at(pPct + 1)}, ` +
    `transparent ${at(pPct + 6)})`;
  // Lõi sáng đầu tô: chỉ lộ ~10% bề rộng từ ở mặt sóng, hai bên mép mềm (clipPath cắt cứng gốc → hình hộp)
  const headMask =
    `linear-gradient(90deg, transparent 0%, transparent ${at(pPct - 12)}, #000 ${at(pPct - 6)}, ` +
    `#000 ${at(pPct - 1)}, transparent ${at(pPct + 2)})`;

  const noise = FLICKER[Math.min(frame, FLICKER.length - 1)];
  // Tia chớp đang hoạt động ở frame hiện tại
  const active = FLASHES.filter((f) => frame >= f.at && frame < f.at + f.life);
  const boltBoost = active.length > 0 ? 0.35 : 0;
  // Glow thở: sau khi đầy kèm nhiễu nháy nhẹ + sáng thêm khi có tia chớp
  const glowLvl =
    interpolate(frame, [FILL_START, FILL_END], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    (0.82 + 0.18 * noise) +
    boltBoost;

  // Mask mép mềm: mép tô của lớp glow không cứng
  const softMask = (soft: number): string | undefined =>
    p >= 1
      ? undefined
      : `linear-gradient(90deg, #000 0%, #000 ${at(pPct - soft)}, transparent ${at(pPct + soft * 0.6)})`;

  const lineStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 700,
    fontStyle: 'italic',
    fontSize: 92,
    letterSpacing: -1,
    lineHeight: 1.28,
    color: '#ffffff',
    whiteSpace: 'nowrap',
  };

  const gradText: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundImage: GRAD,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse 70% 70% at 50% 48%, #0d0b14 0%, #07060a 60%, #040405 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})` }}>
        {/* Bloom môi trường phía sau từ (bán kính lớn, tăng theo nạp năng lượng) */}
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 340,
            width: 820,
            height: 320,
            borderRadius: '50%',
            background:
              'radial-gradient(closest-side, rgba(180,110,255,0.6), rgba(255,110,212,0.25) 55%, transparent 78%)',
            filter: 'blur(38px)',
            opacity: 0.55 * glowLvl,
          }}
        />
      </div>
      <div style={{ textAlign: 'center', transform: `scale(${push})` }}>
        <div style={{ ...lineStyle, ...lineIn(enter1) }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span>Supercharged</span>
            {/* Glow kiểu AE: lớp sáng mềm bán kính lớn (mờ nhất) */}
            <Halo mask={softMask(14)} style={{ opacity: 0.55 * glowLvl }}>
              <span style={{ ...gradText, filter: 'blur(46px) saturate(1.6)', transform: 'scale(1.05)' }}>Supercharged</span>
            </Halo>
            {/* Lớp quầng giữa */}
            <Halo mask={softMask(10)} style={{ opacity: 0.62 * glowLvl }}>
              <span style={{ ...gradText, filter: 'blur(18px) saturate(1.4) brightness(1.15)' }}>Supercharged</span>
            </Halo>
            {/* Sáng mềm gần lõi */}
            <Halo mask={softMask(7)} style={{ opacity: 0.72 * Math.min(1, glowLvl + 0.1) }}>
              <span style={{ ...gradText, filter: 'blur(6px) brightness(1.25)' }}>Supercharged</span>
            </Halo>
            {/* Thân gradient rõ nét (không blur, clipPath cắt cứng chính là mặt trước gradient) */}
            <span
              aria-hidden
              style={{
                ...gradText,
                clipPath: `inset(-25% ${100 - pPct}% -25% 0)`,
              }}
            >
              Supercharged
            </span>
            {/* Tăng sáng đuôi mặt sóng: ký tự vừa thắp sáng glow mạnh nhất, suy giảm về phía sau tới ổn định */}
            {trailFade > 0.01 && (
              <Halo mask={trailMask} style={{ opacity: 0.95 * trailFade }}>
                <span style={{ ...gradText, filter: 'blur(9px) saturate(1.7) brightness(1.7)' }}>Supercharged</span>
              </Halo>
            )}
            {/* Lõi sáng quá sáng của ký tự đầu tô (hình dạng ký tự, không phải điểm sáng độc lập; chỉ trong lúc tô; mask mép mềm không còn ra hình hộp) */}
            {filling && p < 1 && (
              <Halo mask={headMask} style={{ opacity: 0.9 * headFade }}>
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    color: '#fff',
                    filter: 'blur(3px)',
                    textShadow: '0 0 22px rgba(255,255,255,0.9), 0 0 55px rgba(216,150,255,0.8)',
                  }}
                >
                  Supercharged
                </span>
              </Halo>
            )}
            {/* Tia chớp nối: sau khi tô xong, theo lịch loé lên giữa các ký tự/phía trên từ */}
            <svg
              aria-hidden
              viewBox="0 0 700 240"
              style={{
                position: 'absolute',
                left: -25,
                top: -62,
                width: 700,
                height: 240,
                overflow: 'visible',
                pointerEvents: 'none',
              }}
            >
              {active.map((f, i) => {
                const b = BOLTS[f.bolt];
                const decay = 1 - (frame - f.at) / f.life;
                return (
                  <g key={`${f.at}-${i}`} opacity={Math.min(1, 1.1 * decay)}>
                    <path
                      d={b.d}
                      fill="none"
                      stroke="rgba(216,60,190,0.65)"
                      strokeWidth={b.long ? 6 : 4.5}
                      strokeLinejoin="miter"
                      style={{ filter: 'blur(6px)' }}
                    />
                    <path
                      d={b.d}
                      fill="none"
                      stroke="rgba(235,110,215,0.9)"
                      strokeWidth={b.long ? 2.4 : 1.9}
                      strokeLinejoin="miter"
                      style={{ filter: 'blur(1.5px)' }}
                    />
                    <path
                      d={b.d}
                      fill="none"
                      stroke="#ffd8f2"
                      strokeWidth={b.long ? 1.4 : 1.1}
                      strokeLinejoin="miter"
                    />
                  </g>
                );
              })}
            </svg>
          </span>{' '}
          <span>product films</span>
        </div>
        <div style={{ ...lineStyle, ...lineIn(enter2) }}>made with {BRAND.name}</div>
      </div>
      <Vignette strength={0.5} inner={0.45} color="#000000" />
      <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
