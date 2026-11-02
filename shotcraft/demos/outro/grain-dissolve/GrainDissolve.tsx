// grain-dissolve — Grain Dissolve → Condense, chữ hoá cát rồi ngưng tụ (motion-lab chốt bản, chuyển sang Remotion gốc)
// Cả dòng chữ sạch "{ brand mẫu. Now Live }" trước hết nổ thành nhiễu hạt sôi (đường viền mờ mờ còn nhận ra, quầng sáng trắng),
// đồng thời xuất hiện khung chọn vùng có nền sọc 45° và tay cầm góc khối pixel; nhiễu sôi khoảng nửa chặng thì khung chọn biến mất,
// đám mây nhiễu ngưng tụ cực nhanh thành wordmark hạt ngắn cỡ lớn hơn (wordmark brand mẫu, chữ thường toàn bộ), lượng dịch chuyển suy giảm về 0, quầng sáng vọt cao rồi hạ lại,
// đông lại thành wordmark ngắn phát sáng rõ nét. Dấu ngoặc góc HUD bốn góc/chấm tròn và vạch ngắn đường giữa trái phải hiện diện suốt.
// Chuỗi filter: feTurbulence seed từng frame + displacement scale hoạt hoá hai chiều, chữ cuối cũng đi qua filter rồi mới gỡ.
// Nâng chất cảm: SVG raster trực tiếp theo độ phân giải gốc 1920×1080 (viewBox 640×360, 1 đơn vị = 3px),
// hạt nhiễu mịn tới 2–3px chứ không phải cục nhòe phóng to 4 lần; quầng sáng làm ngay trong chuỗi filter thành hai lớp bloom “chặt + rộng” trắng lạnh;
// thêm một nhóm hạt cát tự do tất định — lúc hoá cát bị thổi tản, lúc ngưng tụ được hút ngược về wordmark nhanh dần (càng lúc càng nhanh), lúc đông lại thì tắt;
// khi wordmark ngưng tụ co từ 1.06 xuống 1 (“bị nén chặt”), nhịp vọt cao của ngưng tụ có một vệt sáng ngang chỉ xuất hiện một lần.
import React, { useId } from 'react';
import { AbsoluteFill } from 'remotion';
import { E, rand, seg, useT } from '../../_fixtures/Motion';
import { Backdrop, FONT } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

export const GRAIN_DISSOLVE_DURATION = 60; // 2000ms @30fps

// Hình học khung chọn vùng (toạ độ viewBox)
const BX = 128;
const BY = 148;
const BW = 384;
const BH = 62;

// Sọc 45°: x từ bx-bh bắt đầu cứ 34 một vạch, từ dưới phải → trên trái
const HATCH_XS: number[] = [];
for (let x = BX - BH; x < BX + BW; x += 34) HATCH_XS.push(x);

// Hạt cát tự do: điểm đầu rải trong vùng dải của cả dòng chữ, điểm cuối rơi vào phạm vi mặt chữ của wordmark ngắn (hạt giống tất định)
const SAND = Array.from({ length: 150 }, (_, i) => {
  const r = (k: number) => rand(i * 13.7 + k * 101.3);
  const hx = 140 + r(1) * 360; // dải cả dòng chữ: x 140–500
  const hy = 168 + r(2) * 26; // y 168–194
  const ang = r(3) * Math.PI * 2;
  return {
    hx, hy,
    dx: Math.cos(ang) * (8 + r(4) * 26), // độ dịch chuyển bị thổi tản khi hoá cát
    dy: Math.sin(ang) * (5 + r(5) * 14),
    tx: 140 + r(6) * 360, // mặt chữ wordmark ngắn (brand mẫu 44px): x 140–500
    ty: 170 + r(7) * 28, // y 170–198
    size: 0.35 + r(8) * 0.75,
    alpha: 0.25 + r(9) * 0.6,
    lag: r(10) * 0.05, // xuất phát hút ngược so le (không phải cấp số cộng)
    ph: r(11) * Math.PI * 2,
  };
});

// Tay cầm bàn cờ pixel ở bốn góc (hai khối 5×5 lệch nhau)
const Handle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x - 5},${y - 5})`} fill="#d6d9e0">
    <rect width={5} height={5} />
    <rect x={5} y={5} width={5} height={5} />
  </g>
);

// Dấu ngoặc góc HUD + chấm tròn (sx/sy điều khiển hướng)
const Corner: React.FC<{ x: number; y: number; sx: number; sy: number }> = ({ x, y, sx, sy }) => (
  <>
    <path
      d={`M${x + 14 * sx} ${y}H${x}V${y + 14 * sy}`}
      fill="none"
      stroke="#474a55"
      strokeWidth={1.1}
      strokeLinecap="square"
    />
    <circle cx={x + 34 * sx} cy={y + 28 * sy} r={1.3} fill="#7d808b" />
  </>
);

export const GrainDissolve: React.FC = () => {
  const t = useT();
  // ID của filter/clipPath sinh theo từng instance, đặt nhiều instance trong cùng một Composition thì không dẫn chéo nhau
  // («:» của useId không hợp lệ trong CSS url(), làm sạch thành chỉ chữ và số)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fid = `gd-${uid}`;
  const cid = `gd-${uid}-clip`;
  const sid = `gd-${uid}-streak`;
  const burst = seg(t, 0.13, 0.28, E.outCubic); // chữ sạch → hoá cát
  const cond = seg(t, 0.60, 0.71, E.inOutCubic); // nhiễu cả dòng → nhiễu wordmark ngắn
  const lock = seg(t, 0.68, 0.90, E.outCubic); // dịch chuyển suy giảm đông lại
  const settle = seg(t, 0.88, 1, E.outCubic); // quầng sáng hạ lại
  // Quầng sáng trắng: lúc hoá cát nhẹ, lúc ngưng tụ vọt cao, sau khi đông lại hạ về ánh sáng mềm
  const glow = Math.max(0, burst * 0.3 + cond * 0.7 - settle * 0.45);
  // Khung chọn vùng: theo burst mở ngang từ đường giữa, 0.55–0.64 thu lại rút khỏi cảnh (sớm hơn lúc ngưng tụ xong)
  const boxOut = seg(t, 0.55, 0.64, E.inCubic);
  const boxOpen = burst * (1 - boxOut * 0.35);
  const boxOp = Math.min(1, burst * 1.4) * (1 - boxOut);
  // Wordmark bị nén chặt: lúc ngưng tụ 1.06 → 1 (đường lock hội tụ)
  const markScale = 1 + 0.06 * (1 - lock);
  // Vệt sáng ngang: chỉ xuất hiện một lần ở điểm vọt cao của ngưng tụ (cond lên, lock đoạn sau tắt)
  const streak = cond * (1 - seg(t, 0.74, 0.92, E.outCubic));
  const boil = Math.floor(t * 46); // nhịp sôi đồng bộ với seed

  return (
    <AbsoluteFill style={{ background: '#0a0b0e' }}>
      <Backdrop tone="dark" light={{ x: 0.5, y: 0.47 }} grain={0.07} vignette={0.6} />
      <svg
        viewBox="0 0 640 360"
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id={fid} x="-40%" y="-150%" width="180%" height="400%" colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={0.9 + burst * 0.4}
              numOctaves={2}
              seed={boil}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={burst * 52 * (1 - lock)}
              xChannelSelector="R"
              yChannelSelector="G"
              result="d"
            />
            <feGaussianBlur in="d" stdDeviation={burst * 1.1 * (1 - lock)} result="core" />
            {/* Hai lớp bloom: ánh sáng chặt (quầng sáng ở mép chữ) + ánh sáng rộng (tán xạ trong không khí), ngả trắng lạnh, cường độ theo đường bao glow */}
            <feGaussianBlur in="core" stdDeviation={1.2 + glow * 1.6} result="g1" />
            <feColorMatrix in="g1" type="matrix" result="g1c"
              values={`0 0 0 0 0.86  0 0 0 0 0.9  0 0 0 0 1  0 0 0 ${(0.15 + glow * 0.95).toFixed(3)} 0`} />
            <feGaussianBlur in="core" stdDeviation={5 + glow * 6} result="g2" />
            <feColorMatrix in="g2" type="matrix" result="g2c"
              values={`0 0 0 0 0.62  0 0 0 0 0.68  0 0 0 0 1  0 0 0 ${(glow * 0.75).toFixed(3)} 0`} />
            <feMerge>
              <feMergeNode in="g2c" />
              <feMergeNode in="g1c" />
              <feMergeNode in="core" />
            </feMerge>
          </filter>
          <linearGradient id={sid} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#9fb0ff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#eef1ff" stopOpacity="1" />
            <stop offset="1" stopColor="#9fb0ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Dấu ngoặc góc HUD bốn góc + chấm tròn + vạch ngắn đường giữa trái phải (hiện diện suốt) */}
        <g>
          <Corner x={88} y={96} sx={1} sy={1} />
          <Corner x={552} y={96} sx={-1} sy={1} />
          <Corner x={88} y={264} sx={1} sy={-1} />
          <Corner x={552} y={264} sx={-1} sy={-1} />
          <line x1={52} y1={180} x2={76} y2={180} stroke="#4c4f5a" strokeWidth={1.1} strokeDasharray="4 3" />
          <line x1={564} y1={180} x2={588} y2={180} stroke="#4c4f5a" strokeWidth={1.1} strokeDasharray="4 3" />
        </g>
        {/* Khung chọn vùng: lúc hoá cát mở ngang từ đường giữa rồi hiện ra, trước khi ngưng tụ thu lại rút đi */}
        {boxOp > 0.002 && (
          <g opacity={boxOp} transform={`translate(320 0) scale(${(0.2 + 0.8 * boxOpen).toFixed(4)} 1) translate(-320 0)`}>
            <clipPath id={cid}>
              <rect x={BX} y={BY} width={BW} height={BH} />
            </clipPath>
            <rect x={BX} y={BY} width={BW} height={BH} fill="rgba(140,150,200,0.035)" />
            <g clipPath={`url(#${cid})`}>
              {HATCH_XS.map((x) => (
                <line key={x} x1={x} y1={BY + BH} x2={x + BH} y2={BY} stroke="#2f313a" strokeWidth={0.8} />
              ))}
            </g>
            <rect x={BX} y={BY} width={BW} height={BH} fill="none" stroke="#5d606c" strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
            <Handle x={BX} y={BY} />
            <Handle x={BX + BW} y={BY} />
            <Handle x={BX} y={BY + BH} />
            <Handle x={BX + BW} y={BY + BH} />
          </g>
        )}
        {/* Vệt sáng ngang: một lần khi ngưng tụ vọt cao, lõi mảnh + quầng rộng */}
        {streak > 0.002 && (
          <g opacity={streak}>
            <ellipse cx={320} cy={182} rx={250} ry={7} fill={`url(#${sid})`} opacity={0.12} />
            <ellipse cx={320} cy={182} rx={230} ry={0.7} fill={`url(#${sid})`} opacity={0.7} />
          </g>
        )}
        {/* Hạt cát tự do: lúc hoá cát bị thổi tản, sôi; lúc ngưng tụ được hút ngược về wordmark nhanh dần; lúc đông lại thì tắt */}
        <g>
          {SAND.map((s, i) => {
            const pull = seg(t, 0.56 + s.lag, 0.71 + s.lag * 0.4, E.inQuart); // càng lúc càng nhanh hút ngược
            const jitter = Math.sin(boil * 1.7 + s.ph) * 1.2 * burst * (1 - pull);
            const sx = s.hx + s.dx * burst;
            const sy = s.hy + s.dy * burst + jitter;
            const x = sx + (s.tx - sx) * pull;
            const y = sy + (s.ty - sy) * pull;
            const a = s.alpha * burst * (1 - seg(t, 0.66, 0.8, E.outCubic)) * (0.55 + 0.45 * Math.abs(Math.sin(boil * 0.9 + s.ph)));
            if (a < 0.01) return null;
            return <circle key={i} cx={x} cy={y} r={s.size * (1 - 0.4 * pull)} fill="#e9ecff" opacity={a} />;
          })}
        </g>
        {/* Nhóm chữ: cả dòng chữ và wordmark cuối cùng cùng đi qua chuỗi filter (gồm bloom) */}
        <g filter={`url(#${fid})`}>
          <text
            x={320}
            y={191}
            textAnchor="middle"
            opacity={1 - cond}
            style={{
              fill: '#eceef3',
              font: `500 26px ${FONT.sans}`, // tên brand dài hơn từ giữ chỗ: cỡ chữ 33→26 thu vào trong khung chọn vùng
              letterSpacing: '1.2px',
            }}
          >
            {`{ ${BRAND.name}. Now Live }`}
          </text>
          <text
            x={320}
            y={198}
            textAnchor="middle"
            opacity={cond}
            transform={`translate(320 180) scale(${markScale.toFixed(4)}) translate(-320 -180)`}
            style={{
              fill: '#ffffff',
              font: `750 44px ${BRAND.font}`, // wordmark 15 ký tự: 54→44px, sau khi đông lại vẫn nằm trong dấu ngoặc góc HUD
              letterSpacing: '1.5px',
            }}
          >
            {BRAND.name}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
