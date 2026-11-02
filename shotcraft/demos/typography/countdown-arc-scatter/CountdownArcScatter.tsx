// countdown-arc-scatter — chữ số mặt đồng hồ quét qua: các chữ số cùng cỡ xếp theo tiếp tuyến dọc cung lớn, cả mặt quét 96° rồi phanh gấp,
// "5" dừng ở đỉnh cung rồi dịch ngang vào vị trí thành ký tự đầu của tiêu đề, các chữ số còn lại kèm blur tản đi tại chỗ, tiêu đề từng từ fade mờ vào, từ cuối chuyển màu nhấn.
//
// Thiết kế lại lần hai (lưới Thuỵ Sĩ · đồng hồ đo trên giấy):
// - look = paper (giấy trắng ấm · mực · đỏ son). Vẽ nguyên bản 1920×1080 (không còn phóng từ 480×270):
//   bán kính mặt đồng hồ 700px, tâm ở phía dưới khung hình (960,1150), đỉnh cung ở y=450, cửa sổ góc nhìn ±70° để cả cung trải ngang ~70% khung hình;
//   9 chữ số 112px Helvetica đậm tabular, xếp theo tiếp tuyến, như khắc trên một chiếc đồng hồ đo giấy khổng lồ.
// - Phân tầng mặt đồng hồ: bên trong chữ số một vòng vạch chia mảnh quay cùng tốc độ với mặt (cứ 4° một vạch, vị trí chữ số dài hơn) + bên ngoài một cung đường tóc đứng yên và
//   vạch đọc đỏ son (sau khi mặt tản đi còn lại 35% trên poster, tiêu đề như được đọc ra từ đồng hồ);
//   kim đỏ son hồi về với tốc độ chênh 0.35 lần ("mặt vs kim"), là màu nhấn duy nhất trong đoạn quét.
// - Quét: trước hết 5f tích lực ngược chiều 3° (anticipation), rồi một lò xo vật lý quét 99°→0° (damping 12 / stiffness 60,
//   vọt ~2° một lần nhìn thấy được rồi phanh gấp, như kim đồng hồ thật); đoạn nhanh mỗi chữ số theo vận tốc tiếp tuyến làm motion blur có hướng.
// - Vào chỗ: "5" cất cánh ngay khoảnh khắc nảy lại chốt hình (không để đứng yên), dịch in-out bất đối xứng 20f + phóng 112→150px vào
//   ô ký tự đầu tiêu đề; các chữ số còn lại mất nét fade-out tại chỗ (không dịch chuyển, không tranh diễn với "5"), vạch chia/kim rút lui đồng bộ.
// - Tiêu đề "5 min to install" 150px, từng từ blur fade-in (cửa sổ chồng lên nhau = một câu), từ cuối install chuyển đỏ son là
//   sự kiện màu sắc duy nhất cả phim; bên dưới dòng lệnh mono 34px `$ npx skills add {BRAND.repo}` (lệnh cài đặt thật trong README) bổ sung một sự thật sản phẩm.
// - Khung lưới Thuỵ Sĩ: đường tóc trên cùng + nhãn trái SETUP TIME / wordmark brand mẫu bên phải, suốt phim tiến lại cực chậm 0.6%.
//
// Bảng thời gian (30fps, tổng 100f):
//   0–5     chuẩn bị: mặt đồng hồ đã có trong khung hình (frame 0 có chữ số/vạch chia), tích lực ngược chiều 3°
//   5–34    quét: lò xo 99°→0°, ~24f vọt qua 0° (≈−2°), ~34f chốt hình
//   28–44   các chữ số / vạch chia / kim còn lại mất nét fade-out (sớm hơn "5" cất cánh 4f để nhường đường)
//   32–52   "5" dịch + phóng vào chỗ
//   42–66   tiêu đề ba từ blur fade-in từng từ ("5" rơi vào một câu đang thành hình); 64–76 install → đỏ son
//   62–78   dòng lệnh nhô lên
//   78–100  hold 22f
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, ramp, mix } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, springAt } from '../../_fixtures/Look';
import { BRAND, BrandWordmark } from '../../_fixtures/Brand';

export const COUNTDOWN_ARC_SCATTER_DURATION = 100;

const L = LOOKS.paper;
const GROT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const NUMS = [45, 35, 28, 22, 17, 10, 5, 4, 3]; // Giảm dần không đều khoảng = thang đo thật; "5" ở i=6
const HERO = 6;
const SP = 24; // Góc cách giữa các chữ số kề nhau
const R = 700; // Bán kính nơi đặt chữ số
const CX = 960;
const CY = 1150; // Tâm: đỉnh cung y = 450
const NUM_SIZE = 112;
const TITLE_SIZE = 150;
const ARC = 800; // Bán kính cung đường tóc bên ngoài (đỉnh cung y = 350)
const SLOT_EM = 0.6; // Bề rộng ô cố định của "5" (em): "5" đang bay và tâm ô tiêu đề căn thẳng hàng nghiêm ngặt
const TITLE_Y = 600;
const WORDS: { text: string; win: [number, number] }[] = [
  { text: 'min', win: [42, 56] },
  { text: 'to', win: [46, 60] },
  { text: 'install', win: [50, 66] },
];
const GAP_EM = 0.24;
// Ước tính tổng bề rộng tiêu đề (bề rộng chữ Helvetica Neue Bold, letter-spacing -0.03em): chỉ dùng để căn giữa cả dòng
const TITLE_EM = SLOT_EM + GAP_EM * 3 + 1.69 + 0.88 + 2.68;
const TITLE_X0 = CX - (TITLE_EM * TITLE_SIZE) / 2;
const SLOT_CX = TITLE_X0 + (SLOT_EM * TITLE_SIZE) / 2;

// Góc xoay mặt đồng hồ: 0–5 tích lực ngược chiều +3°, từ 5 lò xo quét tới 0 (~2° vọt)
const rotAt = (f: number) => {
  const pre = 96 + 3 * ramp(f, 0, 5, EASE.swift);
  if (f <= 5) return pre;
  return 99 * (1 - springAt(f, 5, { damping: 12, stiffness: 60 }));
};
const HAND0 = 32;
const handAt = (f: number) => ramp(f, HAND0, 20, EASE.swift);
const outAt = (f: number) => ramp(f, 28, 16, EASE.swift);

const deg = Math.PI / 180;
const polar = (a: number, r: number) => ({ x: CX + Math.sin(a * deg) * r, y: CY - Math.cos(a * deg) * r });
const windowOp = (pa: number) => Math.min(1, Math.max(0, (70 - Math.abs(pa)) / 22)); // Hai đầu cung fade-in/out theo góc

// Chữ số thứ i: vị trí tâm / tự quay / độ trong suốt / cỡ chữ
const numState = (i: number, f: number) => {
  const pa = (i - HERO) * SP + rotAt(f);
  const p = polar(pa, R);
  let { x, y } = p;
  let rSelf = pa;
  let op = windowOp(pa);
  let size = NUM_SIZE;
  if (i === HERO) {
    const h = handAt(f);
    x = mix(x, SLOT_CX, h);
    y = mix(y, TITLE_Y, h);
    rSelf *= 1 - h;
    size = mix(NUM_SIZE, TITLE_SIZE, h);
    op = Math.max(op, h);
  } else {
    op *= 1 - outAt(f);
  }
  return { x, y, rSelf, op, size };
};

const TICKS = Array.from({ length: 61 }, (_, k) => (k - 30) * 4 - 48); // Góc mặt −168°..+72° (phủ toàn bộ quá trình quét)

export const CountdownArcScatter: React.FC = () => {
  const frame = useCurrentFrame();
  const rot = rotAt(frame);
  const out = outAt(frame);
  const push = 1 + 0.006 * ramp(frame, 0, 100, EASE.smooth);
  const frameIn = ramp(frame, 0, 14, EASE.out);
  const tint = ramp(frame, 64, 12, EASE.swift); // install → đỏ son
  const cmd = ramp(frame, 62, 16, EASE.snappy);

  return (
    <AbsoluteFill>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.3 }} fill={null} vignette={0.14} grain={0.05} />

      {/* Khung lưới Thuỵ Sĩ: đường tóc trên cùng + nhãn */}
      <div style={{ position: 'absolute', left: 120, right: 120, top: 150, height: 1.5, background: alpha(L.ink, 0.5), transform: `scaleX(${frameIn})`, transformOrigin: 'left' }} />
      <div style={{
        position: 'absolute', top: 104, left: 120, fontFamily: GROT, fontSize: 28, fontWeight: 700,
        letterSpacing: '0.14em', color: L.ink, opacity: frameIn,
      }}>
        SETUP TIME
      </div>
      {/* Góc trên phải: wordmark brand mẫu (chữ thường), cùng dải đường cơ sở với nhãn trái */}
      <div style={{ position: 'absolute', top: 104, right: 120, opacity: frameIn }}>
        <BrandWordmark size={28} markScale={1.3} gap={12} tone="light" color={L.ink} />
      </div>

      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 50%' }}>
        {/* Mặt đồng hồ: vạch chia mảnh quay theo mặt + cung đường tóc đứng yên + kim đỏ son chênh tốc độ 0.35 lần */}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
          {TICKS.map((a, k) => {
            const pa = a + rot;
            const op = windowOp(pa);
            if (op <= 0) return null;
            const major = ((a % SP) + SP) % SP === 0;
            const p0 = polar(pa, major ? 584 : 600);
            const p1 = polar(pa, 620);
            return (
              <line key={k} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y}
                stroke={L.ink} strokeOpacity={op * (major ? 0.7 : 0.28)} strokeWidth={major ? 3 : 1.5} strokeLinecap="round" />
            );
          })}
          {(() => {
            const a = rot * 0.35;
            const p0 = polar(a, 490), p1 = polar(a, 566);
            return <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={L.accent} strokeWidth={6} strokeLinecap="round" />;
          })()}
        </svg>

        {/* Cung đường tóc đứng yên bên ngoài + vạch đọc đỏ son: sau khi mặt tản đi vẫn còn 35% trên poster, làm kỷ niệm "số đọc đồng hồ" */}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: (1 - out * 0.65) * frameIn }}>
          <path
            d={`M ${polar(-70, ARC).x} ${polar(-70, ARC).y} A ${ARC} ${ARC} 0 0 1 ${polar(70, ARC).x} ${polar(70, ARC).y}`}
            fill="none" stroke={alpha(L.ink, 0.3)} strokeWidth={1.5}
          />
          <path d={`M ${CX - 13} ${CY - ARC + 8} L ${CX + 13} ${CY - ARC + 8} L ${CX} ${CY - ARC + 30} Z`} fill={L.accent} />
        </svg>

        {/* Chữ số */}
        {NUMS.map((n, i) => {
          const s = numState(i, frame);
          if (s.op <= 0.002) return null;
          const a = numState(i, frame - 0.5);
          const b = numState(i, frame + 0.5);
          const isHero = i === HERO;
          const blurOut = isHero ? 0 : out * 6;
          const B = 360; // Hộp cục bộ: motion blur có hướng chỉ tác dụng gần chữ số
          return (
            <div key={i} style={{ position: 'absolute', left: s.x - B / 2, top: s.y - B / 2, width: B, height: B }}>
              <SpeedBlur vx={b.x - a.x} vy={b.y - a.y} amount={0.16} max={14}>
                <div style={{
                  position: 'absolute', left: B / 2, top: B / 2, width: `${SLOT_EM}em`, textAlign: 'center',
                  fontFamily: GROT, fontWeight: 700, fontSize: s.size, lineHeight: 1, letterSpacing: '-0.03em',
                  fontVariantNumeric: 'tabular-nums', color: L.ink, opacity: s.op,
                  transform: `translate(-50%,-50%) rotate(${s.rSelf.toFixed(3)}deg)`,
                  filter: blurOut > 0.05 ? `blur(${blurOut.toFixed(2)}px)` : undefined,
                  whiteSpace: 'nowrap',
                }}>
                  {n}
                </div>
              </SpeedBlur>
            </div>
          );
        })}

        {/* Tiêu đề: ô đầu dành cho "5" bay tới, ba từ còn lại blur fade-in từng từ */}
        <div style={{
          position: 'absolute', left: TITLE_X0, top: TITLE_Y, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center',
          fontFamily: GROT, fontWeight: 700, fontSize: TITLE_SIZE, lineHeight: 1, letterSpacing: '-0.03em', color: L.ink, whiteSpace: 'nowrap',
        }}>
          <span style={{ display: 'inline-block', width: `${SLOT_EM}em` }} />
          {WORDS.map((w, k) => {
            const p = ramp(frame, w.win[0], w.win[1] - w.win[0], EASE.out);
            const last = k === WORDS.length - 1;
            return (
              <span key={k} style={{
                display: 'inline-block', marginLeft: `${GAP_EM}em`, opacity: p,
                transform: `translateY(${((1 - p) * 0.12).toFixed(3)}em)`,
                filter: p < 0.999 ? `blur(${((1 - p) * 10).toFixed(2)}px)` : undefined,
                color: last ? `color-mix(in srgb, ${L.accent} ${(tint * 100).toFixed(1)}%, ${L.ink})` : undefined,
              }}>
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Dòng lệnh */}
        <div style={{
          position: 'absolute', left: 0, right: 0, top: TITLE_Y + 130, display: 'flex', justifyContent: 'center',
          opacity: cmd, transform: `translateY(${(1 - cmd) * 24}px)`,
        }}>
          <div style={{
            fontFamily: FONT.mono, fontSize: 34, color: L.ink2, letterSpacing: '0.01em', padding: '14px 30px',
            border: `1.5px solid ${alpha(L.ink, 0.18)}`, borderRadius: 12, background: alpha('#ffffff', 0.35),
          }}>
            <span style={{ color: L.accent }}>$</span> npx skills add {BRAND.repo}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
