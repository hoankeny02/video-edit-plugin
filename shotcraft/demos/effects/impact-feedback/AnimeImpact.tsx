import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FakeDashboard, Card, G } from '../../_fixtures/Fixtures';
import { EASE, Vignette, bezier, mix, ramp } from '../../_fixtures/Polish';

// anime-impact — Khung đánh kiểu anime [tổ hợp]: 3 frame crash-zoom đẩy gấp đập dừng trên thẻ mục tiêu,
// cả khung hình đảo thành âm bản đen trắng + tia tập trung vẽ tay toả ra + tán sắc kênh đỏ-cyan ±8px —
// như pixel bị đấm một cú, frame thứ 4 gỡ hết khôi phục cận cảnh sạch + rung màn hình 6px tắt dần.
// Nhịp: 0–22 dựng toàn cảnh (creep rất chậm 1→1.012, viền accent của thẻ mục tiêu sáng lên khoá) →
//       22–28 chuẩn bị kéo lại 0.985 (nắm đấm thu về sau) → 28–34 đẩy gấp (6f ease-in cubic tới 2.25x,
//       nhoè chuyển động lấy mẫu theo thời gian) → 34–36 frame xung kích (3f âm bản/tia tập trung/RGB split, mỗi frame đổi hình thái) →
//       từ 37 khôi phục cận cảnh sạch + rung màn hình tắt dần + vignette ép một nhịp → ~50–120 đứng yên đọc thẻ (≥2s thở).

export const ANIME_IMPACT_DURATION = 120;

const WIND = 22; // điểm bắt đầu chuẩn bị kéo lại
const ZOOM_START = 28;
const ZOOM_END = 34; // frame đập dừng
const IMPACT_LEN = 3; // frame xung kích kéo dài 3f (34/35/36)
const RECOVER = ZOOM_END + IMPACT_LEN; // 37: khôi phục cận cảnh sạch

// Thẻ mục tiêu: phủ lên ô thứ 2 của lưới 3x2 (cột 2 hàng 1)
const CARD = { x: 808, y: 108, w: 524, h: 454 };
const CX = CARD.x + CARD.w / 2; // 1070
const CY = CARD.y + CARD.h / 2; // 335
const SCALE_END = 2.25; // thẻ cao 454×2.25≈1021: cận cảnh đập dừng chừa ~30px bốn phía, viền không bị khung cắt đôi
const ACCENT = G.accent;

const inCubic = bezier(0.55, 0.055, 0.675, 0.19); // ease-in cubic (md: 6f ease-in(cubic))

// seed băm sin (cấm Math.random)
const rnd = (i: number) => {
  const s = Math.sin(i * 127.3) * 43758.5453;
  return s - Math.floor(s);
};

// Máy quay: toàn cảnh creep rất chậm → chuẩn bị kéo lại → ease-in đẩy gấp; trả về scale và tiến độ đẩy lại gần p (tâm thẻ hội tụ về chính giữa khung hình)
const camAt = (f: number) => {
  const creep = mix(1, 1.012, ramp(f, 0, WIND, EASE.smooth));
  const wind = mix(creep, 0.985, ramp(f, WIND, ZOOM_START - WIND, EASE.smooth));
  const p = ramp(f, ZOOM_START, ZOOM_END - ZOOM_START, inCubic);
  const scale = f < ZOOM_START ? wind : mix(0.985, SCALE_END, p);
  return { scale, p };
};

const zoomStyle = (f: number): React.CSSProperties => {
  const { scale, p } = camAt(f);
  return {
    position: 'absolute',
    inset: 0,
    transform: `translate(${(960 - CX) * p}px, ${(540 - CY) * p}px) scale(${scale})`,
    transformOrigin: `${CX}px ${CY}px`,
  };
};

// Tia tập trung toả ra vẽ tay: vòng ngoài 34 nêm thô + 22 kim mảnh, đầu trong rơi vào quanh chu vi thẻ chừa tiêu điểm sạch; phase mỗi frame đổi hình thái
const SpeedLines: React.FC<{ phase: number }> = ({ phase }) => {
  const cx = 960;
  const cy = 540;
  const R_OUT = 1300; // vượt đường chéo khung (~1101)
  const wedge = (i: number, n: number, k: number, r0Min: number, r0Var: number, wMin: number, wVar: number) => {
    const ang = ((i + 0.5) / n) * Math.PI * 2 + (rnd(k) - 0.5) * 0.24;
    const r0 = r0Min + rnd(k + 1) * r0Var; // đầu trong dài ngắn lởm chởm
    const halfW = (wMin + rnd(k + 2) * wVar) / R_OUT; // độ rộng đầu ngoài
    const ax = cx + Math.cos(ang) * r0 * 1.18; // hơi kéo dài ngang: vùng tiêu điểm là elip rộng của thẻ
    const ay = cy + Math.sin(ang) * r0;
    const p1 = `${cx + Math.cos(ang - halfW) * R_OUT},${cy + Math.sin(ang - halfW) * R_OUT}`;
    const p2 = `${cx + Math.cos(ang + halfW) * R_OUT},${cy + Math.sin(ang + halfW) * R_OUT}`;
    return `${ax},${ay} ${p1} ${p2}`;
  };
  const thick = Array.from({ length: 34 }, (_, i) => wedge(i, 34, i * 13 + phase * 101, 330, 230, 9, 22));
  const thin = Array.from({ length: 22 }, (_, i) => wedge(i + 0.37, 22, i * 29 + phase * 57 + 7, 420, 260, 2, 4));
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        {/* Làm mềm mép trong tiêu điểm: đầu trong của tia tập trung không cắt cứng, mà bị một vòng mờ dần xuyên tâm nuốt đi */}
        <radialGradient id="ai-lines-fade" cx="960" cy="540" r="700" gradientUnits="userSpaceOnUse">
          <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="1" />
        </radialGradient>
        <mask id="ai-lines-mask">
          <rect width="1920" height="1080" fill="url(#ai-lines-fade)" />
        </mask>
      </defs>
      <g mask="url(#ai-lines-mask)">
        {thick.map((pts, i) => (
          <polygon key={`a${i}`} points={pts} fill={i % 5 === 0 ? '#0d0e12' : '#f4f2ee'} />
        ))}
        {thin.map((pts, i) => (
          <polygon key={`b${i}`} points={pts} fill="#f4f2ee" opacity={0.85} />
        ))}
      </g>
    </svg>
  );
};

// Lớp phủ thẻ mục tiêu + nền toàn cảnh; lock = tiến độ sáng viền accent của thẻ mục tiêu (0–1)
const Scene: React.FC<{ lock: number }> = ({ lock }) => (
  <>
    <FakeDashboard variant="A" />
    <div style={{ position: 'absolute', left: CARD.x, top: CARD.y }}>
      <Card
        w={CARD.w}
        h={CARD.h}
        seed={9}
        style={{
          boxShadow:
            `0 0 0 ${(1.5 * lock).toFixed(2)}px ${ACCENT}, 0 0 0 ${(6 * lock).toFixed(2)}px rgba(91,99,211,${(0.14 * lock).toFixed(3)}), ` +
            `inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 4px rgba(16,18,24,0.06), 0 ${mix(6, 22, lock)}px ${mix(18, 48, lock)}px -10px rgba(16,18,24,${mix(0.1, 0.22, lock).toFixed(3)})`,
        }}
      />
    </div>
  </>
);

// Nhoè chuyển động lấy mẫu theo thời gian ở đoạn đẩy gấp: trong 0.6f cửa trập lấy N subframe cross-fade (lớp thứ k opacity 1/(k+1) = trung bình có trọng số bằng nhau),
// mỗi subframe lại theo khoảng cách subframe liền kề thêm một chút nhoè Gauss để xoá bậc thang; chỉ cho các frame bay 28–33, bản thân frame đập dừng sắc nét
const SHUTTER = 0.6;
const blurAt = (f: number) => {
  if (f <= ZOOM_START || f >= ZOOM_END) return { n: 1, sd: 0 };
  const a = camAt(f), b = camAt(f - SHUTTER);
  const edge = Math.abs(a.scale - b.scale) * 900 + Math.abs(a.p - b.p) * 160; // dịch chuyển px ở mép khung
  const n = Math.max(1, Math.min(12, Math.ceil(edge / 10)));
  return { n, sd: n > 1 ? Math.min(6, (edge / (n - 1)) * 0.45) : 0 };
};

// Mặt nạ tâm sắc nét: đi theo vị trí tâm thẻ trên màn hình (transform-origin ở tâm thẻ, vị trí màn hình = tâm thẻ + tịnh tiến)
const sharpMask = (f: number) => {
  const { p } = camAt(f);
  const x = ((CX + (960 - CX) * p) / 1920) * 100;
  const y = ((CY + (540 - CY) * p) / 1080) * 100;
  return `radial-gradient(ellipse 30% 34% at ${x.toFixed(1)}% ${y.toFixed(1)}%, #000 0%, rgba(0,0,0,0.85) 45%, transparent 100%)`;
};

export const AnimeImpact: React.FC = () => {
  const frame = useCurrentFrame();

  const lock = ramp(frame, 6, 14, EASE.out); // viền thẻ mục tiêu sáng lên: khán giả biết trước "nắm đấm sẽ rơi vào đâu"
  const impact = frame >= ZOOM_END && frame < RECOVER;
  const phase = impact ? frame - ZOOM_END : 0; // cứ 1f đổi một lần hình thái tia tập trung

  // Rung màn hình sau khi đập dừng: bắt đầu 6px, tắt dần theo hàm mũ τ≈2.2f; cos pha đầu nhịp đầu "chìm xuống" theo hướng đẩy, rung cứng gần như đảo dấu giữa các frame liền kề
  const since = frame - RECOVER;
  const env = since >= 0 ? 6 * Math.exp(-since / 2.2) : 0;
  const live = env > 0.12;
  const shakeX = live ? env * 0.7 * Math.sin(since * 2.5 + 0.6) : 0;
  const shakeY = live ? env * Math.cos(since * 2.9) : 0;
  const shakeR = live ? env * 0.04 * Math.sin(since * 3.3 + 1.7) : 0;

  // Trọng lượng khi đập dừng: vignette ép mạnh một nhịp rồi lùi; trang ngoài thẻ mục tiêu ép tối một chút để cận cảnh "nổi lên"
  const hitK = frame >= RECOVER ? 1 - ramp(frame, RECOVER, 22, EASE.out) : 0;
  const vig = frame >= RECOVER ? mix(0.16, 0.42, hitK) : 0.12;

  const { n, sd } = blurAt(frame);

  return (
    <AbsoluteFill style={{ background: impact ? '#0d0e12' : G.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) rotate(${shakeR.toFixed(3)}deg)`,
        }}
      >
        {/* Lớp chính: trong frame xung kích cả khung hình là âm bản đen trắng tương phản cao; đoạn đẩy gấp n>1 làm nhoè chuyển động lấy mẫu theo thời gian */}
        <div style={{ position: 'absolute', inset: 0, filter: impact ? 'invert(1) grayscale(1) contrast(1.45)' : 'none' }}>
          {Array.from({ length: n }, (_, k) => (
            <div
              key={k}
              style={{
                ...zoomStyle(frame - (SHUTTER * k) / Math.max(1, n - 1)),
                opacity: k === 0 ? 1 : 1 / (k + 1),
                filter: sd > 0.3 ? `blur(${sd.toFixed(2)}px)` : undefined,
              }}
            >
              <Scene lock={lock} />
            </div>
          ))}
          {/* Tính xuyên tâm của nhoè zoom: tâm khung hình (tâm đẩy) dịch chuyển nhỏ nhất → chồng một bản sao sắc nét của frame hiện tại, mặt nạ xuyên tâm chỉ giữ lại ở tâm */}
          {n > 1 && (
            <div
              style={{
                position: 'absolute', inset: 0,
                WebkitMaskImage: sharpMask(frame),
                maskImage: sharpMask(frame),
              }}
            >
              <div style={zoomStyle(frame)}>
                <Scene lock={lock} />
              </div>
            </div>
          )}
        </div>
        {/* RGB split: hai lớp bản sao âm bản đỏ/cyan, screen chồng, lệch ±8px (đổi hướng theo phase) */}
        {impact && (
          <>
            {[
              { dx: -8, dy: phase % 2 === 0 ? 4 : -4, tint: '#ff2a4a' },
              { dx: 8, dy: phase % 2 === 0 ? -4 : 4, tint: '#16e0ff' },
            ].map((c, i) => (
              <div
                key={i}
                style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', transform: `translate(${c.dx}px, ${c.dy}px)`, isolation: 'isolate' }}
              >
                <div style={{ ...zoomStyle(frame), filter: 'invert(1) grayscale(1) contrast(1.45)' }}>
                  <Scene lock={lock} />
                </div>
                <div style={{ position: 'absolute', inset: 0, background: c.tint, mixBlendMode: 'multiply' }} />
              </div>
            ))}
            {/* Tia tập trung vẽ tay: mỗi frame đổi hình thái */}
            <SpeedLines phase={phase} />
          </>
        )}
        {/* Sau khi khôi phục: ép tối ngoài thẻ mục tiêu (bóng spread lớn ngoài thẻ làm mặt nạ, đi theo toạ độ cận cảnh) */}
        {frame >= RECOVER && (
          <div style={zoomStyle(frame)}>
            <div
              style={{
                position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 14,
                boxShadow: `0 0 0 3000px rgba(14,15,20,${mix(0.1, 0.22, hitK).toFixed(3)})`,
              }}
            />
          </div>
        )}
      </div>
      {!impact && <Vignette strength={vig} inner={0.5} color="#0b0c12" />}
    </AbsoluteFill>
  );
};
