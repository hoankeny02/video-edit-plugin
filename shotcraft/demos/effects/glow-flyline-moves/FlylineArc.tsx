// flyline-arc — Đường bay nối
// Bản cảnh tối: FakeDashboard A được làm tối làm nền, một cung bezier từ thẻ trên-trái → thẻ dưới-phải "bắn" sang (22f, sinh trưởng out-cubic),
// đầu sáng dẫn đầu, đầu sáng đuôi tối kéo vệt; đúng frame chạm đích thì viền thẻ đích xung nhịp rồi sáng lên. Sau đó đường thứ hai tiếp sức bắn tới thẻ trên-giữa.
// Kết thúc đứng yên thật sự: mọi animation kết thúc trước f86, sau đó mọi phần tử đóng băng.
//
// Nâng chất cảm: thẻ này định vị là đoạn cảnh tối (md "thẻ nguyên khối đầu tiên trong thư viện nằm ở cảnh tối"), ảnh nền đổi sang FakeDashboard bản tối và
// làm tối 0.65 + vignette, đường bay trở thành lớp tiền cảnh; thân đường từ "đường trắng + nền xám đậm" đổi thành bản cảnh tối "lõi trắng + hai lớp quầng chàm",
// đầu butt chia đoạn để khử hiệu ứng chuỗi hạt; đầu sáng thêm đoạn sáng đuôi sao chổi và quầng chàm; điểm xuất phát sáng lên một neo, điểm đáp để lại một nút;
// xung của thẻ trong cảnh tối đổi thành tăng sáng (viền màu nhấn + quầng ngoài + mặt thẻ sáng rất nhẹ), cùng frame điểm đáp có một vòng sóng xung kích; hạt nhiễu chống banding màu.
import React, { useId } from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { FakeDashboard } from '../../_fixtures/Fixtures';
import { Grain, Vignette } from '../../_fixtures/Polish';

export const FLYLINE_ARC_DURATION = 140; // ~4.7s: animation kết thúc trước f86, 54f cuối đứng yên thật sự

type Pt = { x: number; y: number };

// Lấy mẫu cubic bezier tự viết
const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
};

const N = 100; // số đoạn lấy mẫu
const GLOW = '128,138,255'; // màu quầng đường bay (cùng họ với màu nhấn của dashboard cảnh tối)

// Hình học thẻ (lưới đo thực của FakeDashboard variant A)
const CARD_LT = { x: 256, y: 108, w: 524, h: 454, cx: 518, cy: 335 }; // trên-trái
const CARD_RB = { x: 1360, y: 590, w: 524, h: 454, cx: 1622, cy: 817 }; // dưới-phải
const CARD_TM = { x: 808, y: 108, w: 524, h: 454, cx: 1070, cy: 335 }; // trên-giữa

const clampX = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

// Một đường bay: nền quầng chàm + lõi trắng chia đoạn đầu sáng đuôi tối + đầu sáng dẫn đầu (gắn có điều kiện)
const Flyline: React.FC<{
  frame: number;
  start: number; // frame bắt đầu sinh trưởng
  haloId: string; // ID gradient xuyên tâm của đầu sáng (component cha sinh theo từng instance)
  p0: Pt; p1: Pt; p2: Pt; p3: Pt;
}> = ({ frame, start, haloId, p0, p1, p2, p3 }) => {
  const DUR = 22;
  if (frame < start) return null;
  const e = interpolate(frame, [start, start + DUR], [0, 1], { easing: Easing.out(Easing.cubic), ...clampX });
  const growing = frame < start + DUR;
  // Trong 10f sau khi tới nơi, độ sáng đuôi được làm đều (ease-out) → sau đó hoàn toàn đứng yên
  const settle = interpolate(frame, [start + DUR, start + DUR + 10], [0, 1], { easing: Easing.out(Easing.quad), ...clampX });
  // Neo điểm xuất phát: sáng lên 6f trước khi sinh trưởng
  const anchor = interpolate(frame, [start, start + 6], [0, 1], { easing: Easing.out(Easing.cubic), ...clampX });

  const pts: Pt[] = [];
  const nDrawn = Math.max(2, Math.ceil(e * N) + 1);
  for (let i = 0; i < nDrawn; i++) {
    const t = Math.min(i / N, e);
    pts.push(bez(p0, p1, p2, p3, t));
  }
  const head = bez(p0, p1, p2, p3, e);
  pts[pts.length - 1] = head;

  const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Đầu sáng đuôi tối: mỗi đoạn cho opacity theo "khoảng cách tới đầu"; sau khi tới nơi settle làm đều về 1. Đầu butt, các đoạn liền kề không chồng lên nhau thành chuỗi hạt
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const tSeg = Math.min(i / N, e) / Math.max(e, 0.001); // 0 đuôi → 1 đầu
    const grad = 0.3 + 0.7 * tSeg * tSeg;
    const op = grad + (1 - grad) * settle;
    segs.push(
      <line
        key={i}
        x1={pts[i].x} y1={pts[i].y} x2={pts[i + 1].x} y2={pts[i + 1].y}
        stroke="#f6f6ff" strokeWidth={3.5} strokeLinecap="butt" strokeOpacity={op}
      />
    );
  }
  const comet = pts.slice(Math.max(0, pts.length - 9)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <g>
      {/* Neo điểm xuất phát */}
      <circle cx={p0.x} cy={p0.y} r={9 * anchor} fill={`rgba(${GLOW},0.25)`} />
      <circle cx={p0.x} cy={p0.y} r={4.5 * anchor} fill="#ffffff" />
      {/* Nền quầng: hai lớp — rộng độ trong suốt thấp + hẹp hơn độ trong suốt vừa */}
      <polyline points={poly} fill="none" stroke={`rgb(${GLOW})`} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.1 + 0.04 * settle} />
      <polyline points={poly} fill="none" stroke="rgb(150,160,255)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.24} />
      {segs}
      {/* Đầu sáng + đuôi sao chổi: chỉ gắn trong giai đoạn sinh trưởng, gỡ ra là đứng yên thật sự */}
      {growing && (
        <g>
          <polyline points={comet} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.55} />
          <circle cx={head.x} cy={head.y} r={40} fill={`url(#${haloId})`} />
          <circle cx={head.x} cy={head.y} r={7} fill="#ffffff" />
        </g>
      )}
      {/* Nút điểm đáp: thường trực sau khi tới nơi */}
      {!growing && (
        <g>
          <circle cx={p3.x} cy={p3.y} r={11} fill={`rgba(${GLOW},0.22)`} />
          <circle cx={p3.x} cy={p3.y} r={5} fill="#ffffff" />
        </g>
      )}
    </g>
  );
};

// Xung thẻ đích: tăng sáng trong cảnh tối — viền màu nhấn + quầng ngoài + mặt thẻ sáng rất nhẹ; cùng frame điểm đáp có một vòng sóng xung kích — gắn có điều kiện
const CardPulse: React.FC<{
  frame: number;
  at: number; // frame kích hoạt
  rect: { x: number; y: number; w: number; h: number; cx: number; cy: number };
}> = ({ frame, at, rect }) => {
  if (frame < at) return null;
  // Khuếch tán (đi lên) dùng out-cubic 6f, tan đi 12f về dư 0.25 (thẻ được thắp sáng giữ viền nhẹ, để lộ ra "đã kết nối")
  const amp =
    frame <= at + 6
      ? interpolate(frame, [at, at + 6], [0, 1], { easing: Easing.out(Easing.cubic), ...clampX })
      : interpolate(frame, [at + 6, at + 18], [1, 0.25], { easing: Easing.out(Easing.quad), ...clampX });
  const ring = interpolate(frame, [at, at + 14], [0, 1], { easing: Easing.out(Easing.cubic), ...clampX });
  return (
    <g>
      <defs>
        <filter id={`pulse-glow-${at}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={14} fill="none" stroke={`rgb(${GLOW})`} strokeWidth={8}
        strokeOpacity={0.5 * amp} filter={`url(#pulse-glow-${at})`} />
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={14} fill={`rgba(200,206,255,${(0.05 * amp).toFixed(3)})`} />
      <rect x={rect.x + 0.75} y={rect.y + 0.75} width={rect.w - 1.5} height={rect.h - 1.5} rx={13.5} fill="none"
        stroke="#c9ceff" strokeWidth={1.5} strokeOpacity={0.9 * amp} />
      {ring < 1 && (
        <circle cx={rect.cx} cy={rect.cy} r={12 + 80 * ring} fill="none" stroke="#c9ceff"
          strokeWidth={2.5 * (1 - ring) + 0.5} strokeOpacity={0.75 * (1 - ring)} />
      )}
    </g>
  );
};

export const FlylineArc: React.FC = () => {
  const frame = useCurrentFrame();
  // ID gradient sinh theo instance, nhiều instance cùng cảnh không lẫn tham chiếu («:» của useId không hợp lệ trong url(), cần làm sạch)
  const haloId = `headHalo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  // Trục thời gian: đường 1 sinh trưởng 10–32f → xung thẻ RB 32–50f; đường 2 sinh trưởng 46–68f → xung thẻ TM 68–86f
  // Sau f86 tất cả đứng yên (tổng 140f → đứng yên 54f ≥ 35f)
  const L1 = { p0: { x: CARD_LT.cx, y: CARD_LT.cy }, p1: { x: 818, y: 60 }, p2: { x: 1322, y: 380 }, p3: { x: CARD_RB.cx, y: CARD_RB.cy } };
  const L2 = { p0: { x: CARD_RB.cx, y: CARD_RB.cy }, p1: { x: 1760, y: 560 }, p2: { x: 1360, y: 150 }, p3: { x: CARD_TM.cx, y: CARD_TM.cy } };

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', background: '#0b0c10', overflow: 'hidden' }}>
      {/* Nền: dashboard tối làm tối 0.65, hằng số, không animation — để đường bay thành lớp tiền cảnh */}
      <div style={{ filter: 'brightness(0.65) saturate(0.9)' }}>
        <FakeDashboard variant="A" tone="dark" />
      </div>
      <Vignette strength={0.5} inner={0.45} color="#030408" />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={haloId}>
            <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
            <stop offset="30%" stopColor="rgba(170,178,255,0.3)" />
            <stop offset="100%" stopColor="rgba(128,138,255,0)" />
          </radialGradient>
        </defs>
        <CardPulse frame={frame} at={32} rect={CARD_RB} />
        <CardPulse frame={frame} at={68} rect={CARD_TM} />
        <Flyline frame={frame} start={10} haloId={haloId} {...L1} />
        <Flyline frame={frame} start={46} haloId={haloId} {...L2} />
      </svg>
      <Grain opacity={0.07} blend="soft-light" />
    </div>
  );
};
