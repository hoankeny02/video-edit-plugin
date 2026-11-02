// Mực loang lộ cảnh (ink-bleed-reveal) — chuyển cảnh thủy mặc (phương pháp mặt nạ quỹ đạo).
// Cảnh cũ: trang tiêu đề chương trên giấy trắng ấm (số chương chữ nhỏ mono + tiêu đề serif lớn + đường kẻ mảnh + phụ đề), vân giấy là hạt tĩnh;
// cảnh mới FakeDashboard(A) đặt vào SVG <foreignObject>, bọc <mask>: vòng tròn trắng ở điểm rơi mực (800,420) làm mặt nạ quỹ đạo.
// Ba lớp của mực (từ ngoài vào trong): ① quầng ẩm — một vòng tối rất nhạt do giấy bị nước thấm (bán kính lớn, feather mạnh);
// ② mép mực — mép loang kiểu râu màu mực chàm đậm, bán kính dẫn trước cảnh mới 20–42px: mép ngoài bán trong suốt feather mạnh, lõi trong đậm, đọc ra "mực ướt";
// ③ cảnh mới — "hiện hình" sau mép mực, nội dung luôn rõ nét, scale 1.035→1 co nhẹ (cảm giác hiện hình).
// Ba vòng tròn mặt nạ dùng chung feTurbulence(baseFrequency 0.02, octaves 3, seed 7 cố định) + feDisplacementMap
// (scale 60→160 tăng theo khung) tạo mép loang kiểu râu — filter chỉ làm nhàu hình dạng mặt nạ, không làm nhàu hình ảnh.
// Nhịp: 0–14 hold cảnh cũ → 14–22 giọt mực rơi (chấm mực nhỏ rơi quá đà) → 20–98 bán kính 0→1450
// (Easing.out(quad)) chồng nhiễu sin tần số thấp ±8% (khung 78–98 giảm về 0, loang kín cả khung) →
// 100–130 gỡ mask, trải thẳng cảnh mới, đứng yên thật 30f.
import React, { useId } from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { FakeDashboard } from '../../_fixtures/Fixtures';
import { EASE, FONT, ramp, mix, Grain } from '../../_fixtures/Polish';

export const INK_BLEED_REVEAL_DURATION = 130;

const SERIF = 'ui-serif, "New York", "Iowan Old Style", Georgia, "Times New Roman", serif';
const PAPER = '#f3efe6'; // giấy trắng ấm
const INK = '#1a1c29'; // màu mực pha chút chàm (không dùng đen thuần)
const PAPER_INK = '#2a2620'; // màu chữ in trên giấy

// Cảnh cũ: trang tiêu đề chương (giấy + chữ in) — tiêu đề là câu ngắn của brand mẫu, phụ đề là câu quảng bá
const PaperPage: React.FC = () => (
  <div style={{
    position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 70% at 42% 38%, #f8f5ee 0%, ${PAPER} 55%, #e9e4d8 100%)`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }}>
    <div style={{ textAlign: 'center', color: PAPER_INK }}>
      <div style={{ fontFamily: FONT.mono, fontSize: 22, letterSpacing: '0.32em', color: '#8a8173', marginBottom: 34 }}>
        CHAPTER 02
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 112, fontWeight: 500, lineHeight: 1.04, letterSpacing: '-0.025em' }}>
        Frame motion.
        <br />
        <span style={{ fontStyle: 'italic' }}>Craft the shot.</span>
      </div>
      <div style={{ width: 120, height: 1.5, background: '#b7ab97', margin: '44px auto 30px' }} />
      <div style={{ fontFamily: SERIF, fontSize: 34, color: '#6f675a', letterSpacing: '-0.005em' }}>
        Every shot, tuned in one place.
      </div>
    </div>
    {/* Vân giấy: hạt tĩnh (step cực lớn = không đổi khung, đoạn đứng yên pixel không đổi) */}
    <Grain opacity={0.07} step={100000} freq={0.9} blend="multiply" />
  </div>
);

export const InkBleedReveal: React.FC = () => {
  const frame = useCurrentFrame();
  // ID filter/mask sinh theo từng instance, nhiều instance cùng cảnh không bị lẫn tham chiếu («:» của useId không hợp lệ trong url(), cần làm sạch)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bleedId = `inkBleed-${uid}`;
  const featherId = `inkFeather-${uid}`;
  const haloId = `inkHalo-${uid}`;
  const maskNew = `inkMaskNew-${uid}`;
  const maskInk = `inkMaskInk-${uid}`;
  const maskHalo = `inkMaskHalo-${uid}`;

  // Điểm rơi giọt mực: lệch trên trái so với tâm khung hình
  const cx = 800;
  const cy = 420;

  // Bán kính cơ sở: khung 20–98, 0 → 1450px (góc xa nhất ~1300px + dư lượng dịch của mép loang 150px)
  const baseR = interpolate(frame, [20, 98], [0, 1450], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Nhiễu sin tần số thấp ±8% = loang nhanh chậm không đều; khung 78–98 biên độ giảm về 0, đảm bảo sau khi ăn kín có thể đứng yên thật
  const wobbleEnv = interpolate(frame, [78, 98], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const r = Math.max(0, baseR * (1 + 0.08 * Math.sin(frame * 0.32) * wobbleEnv));
  // Lượng mép mực dẫn trước: lúc hạ bút hẹp (20px), giữa lúc loang rộng nhất (~42px) — mực chạy trước trên giấy, hình ảnh hiện sau
  const lead = 20 + 22 * Math.sin(Math.PI * ramp(frame, 20, 78, EASE.linear));
  const rInk = r > 0.5 ? r + lead : 0; // mép ngoài mép mực (bán trong suốt, feather mạnh)
  const rCore = r > 0.5 ? r + lead * 0.45 : 0; // lõi mực (đậm, feather nhẹ)
  // Quầng ẩm: mở ra ngoài mép mực thêm ~110px, cực nhạt
  const rHalo = r > 0.5 ? r + lead + 110 : 0;

  // Độ phát tán của mép loang: displacement scale 60 → 160 (mép càng loang càng tán, chỗ chẻ đầu ngón càng dài)
  const dispScale = interpolate(frame, [20, 98], [60, 160], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Giọt mực: 14–22f một chấm mực nhỏ rơi quá đà, sau đó bị mép mực loang nuốt
  const drop = ramp(frame, 14, 8, EASE.overshoot);
  const dropR = 16 * drop;

  // Cảnh mới hiện hình: scale 1.035 → 1 (20–100f, ease-out), trước khi gỡ mặt nạ phải về đúng 1
  const develop = mix(1.035, 1, ramp(frame, 20, 80, EASE.out));

  // Từ khung 100 mask đã trắng hoàn toàn: gỡ SVG, trải thẳng cảnh mới, đảm bảo cuối video đứng yên thật đến cấp pixel
  const settled = frame >= 100;

  return (
    <div style={{ width: 1920, height: 1080, background: PAPER, position: 'relative', overflow: 'hidden' }}>
      {!settled && <PaperPage />}

      {settled ? (
        <div style={{ position: 'absolute', inset: 0 }}>
          <FakeDashboard variant="A" />
        </div>
      ) : (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, display: 'block' }}>
          <defs>
            {/* filter chỉ gắn vào các vòng tròn của mask — làm nhàu mép mặt nạ, không phải nội dung hình ảnh */}
            <filter id={bleedId} x="-40%" y="-40%" width="180%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            {/* Mép mực: cùng bộ dịch chuyển kiểu râu + feather 1.6px = mép mềm của mực ướt */}
            <filter id={featherId} x="-40%" y="-40%" width="180%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.08} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feGaussianBlur in="d" stdDeviation="3.2" />
            </filter>
            <filter id={`${featherId}c`} x="-40%" y="-40%" width="180%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.03} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feGaussianBlur in="d" stdDeviation="1" />
            </filter>
            {/* Quầng ẩm: feather mạnh, chỉ còn một vòng tối thoắt ẩn thoắt hiện */}
            <filter id={haloId} x="-40%" y="-40%" width="180%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={dispScale * 1.3} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feGaussianBlur in="d" stdDeviation="34" />
            </filter>
            <mask id={maskHalo} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
              <rect x="0" y="0" width="1920" height="1080" fill="black" />
              {rHalo > 0 && <circle cx={cx} cy={cy} r={rHalo} fill="white" filter={`url(#${haloId})`} />}
            </mask>
            <mask id={maskInk} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
              <rect x="0" y="0" width="1920" height="1080" fill="black" />
              {rInk > 0 && <circle cx={cx} cy={cy} r={rInk} fill="white" filter={`url(#${featherId})`} />}
              {dropR > 0.5 && <circle cx={cx} cy={cy} r={dropR} fill="white" />}
            </mask>
            <mask id={`${maskInk}c`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
              <rect x="0" y="0" width="1920" height="1080" fill="black" />
              {rCore > 0 && <circle cx={cx} cy={cy} r={rCore} fill="white" filter={`url(#${featherId}c)`} />}
              {dropR > 0.5 && <circle cx={cx} cy={cy} r={dropR * 0.86} fill="white" />}
            </mask>
            <mask id={maskNew} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
              <rect x="0" y="0" width="1920" height="1080" fill="black" />
              {r > 0.5 && <circle cx={cx} cy={cy} r={r} fill="white" filter={`url(#${bleedId})`} />}
            </mask>
          </defs>
          {/* ① Quầng ẩm */}
          <rect x="0" y="0" width="1920" height="1080" fill="#5a4e3a" opacity={0.12} mask={`url(#${maskHalo})`} />
          {/* ② Mép mực (gồm giọt mực điểm rơi) */}
          <rect x="0" y="0" width="1920" height="1080" fill={INK} opacity={0.42} mask={`url(#${maskInk})`} />
          <rect x="0" y="0" width="1920" height="1080" fill={INK} opacity={0.86} mask={`url(#${maskInk}c)`} />
          {/* ③ Cảnh mới hiện hình */}
          <g mask={`url(#${maskNew})`}>
            <foreignObject x="0" y="0" width="1920" height="1080">
              <div style={{ width: 1920, height: 1080, transform: `scale(${develop})`, transformOrigin: `${cx}px ${cy}px` }}>
                <FakeDashboard variant="A" />
              </div>
            </foreignObject>
          </g>
        </svg>
      )}
    </div>
  );
};
