// logo-shrink-wordmark-lockup — Shrink & Lockup, biểu tượng thu gọn vào vị trí (motion-lab chốt bản, chuyển sang Remotion gốc)
// Vòng lớn có khe neon easeInOut co nhanh thành một chữ O trắng đặc nhỏ ở giữa, cú phanh overshoot cuối cùng đổi thành biểu tượng brand mẫu “brand mẫu”,
// sau đó biểu tượng dịch sang trái nhường chỗ, từng chữ cái của wordmark brand mẫu từ trái sang phải lần lượt trượt vào opacity+8px hoàn thành lockup,
// khẩu hiệu màu nhấn trễ rồi mờ vào cả dòng để kết. Toạ độ thiết kế 480×270 (DesignStage phóng to theo tỉ lệ, zoom raster giữ mép chữ sắc nét).
// Nâng chất cảm: nền đổi sang nền sâu có sắc độ + quầng năng lượng tím sụp xuống cùng lúc vòng lớn thu lại; trên đường thu lại cung đôi vừa quay vừa co
// (quay giảm tốc 150°), đoạn tốc độ cao kéo hai lớp bóng ma co giãn làm motion blur; khoảnh khắc phanh vào vị trí bắn một vòng sóng xung kích mảnh (chỉ một lần);
// chữ cái trượt vào có blur lấy nét 2.5px→0; khẩu hiệu đổi thành tím lạnh cùng họ với neon, không còn là màu đỏ chọi màu nữa.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { FONT, Grain, Vignette } from '../../_fixtures/Polish';
import { BRAND, PITCH, BrandMark } from '../../_fixtures/Brand';

export const LOGO_SHRINK_WORDMARK_LOCKUP_DURATION = 132; // 4400ms @30fps

const ACCENT = '#9d94ff'; // màu nhấn khẩu hiệu: cùng sắc độ với quầng neon, tăng sáng giảm bão hòa
const WORDMARK = BRAND.name; // wordmark chữ thường toàn bộ
const ICON = 30; // kích thước chuẩn của biểu tượng (px)
const MARK = 32; // kích thước biểu tượng: thân khung ngắm ≈ 0.81×MARK ≈ 26px, vừa đủ phủ kín vòng sau khi liền lại
const WORD_W = 172; // bề rộng đo thực của hàng wordmark (22px / 700, 15 ký tự; đo từ frame render)
const GAP = 9; // khoảng cách giữa biểu tượng và wordmark
// Độ lệch vị trí trái của lockup biểu tượng gắn với mép trái hàng chữ cái: cả nhóm (biểu tượng + khoảng cách + wordmark) căn giữa khung hình
const SHIFT = -(ICON + GAP + WORD_W) / 2 + ICON / 2;
const ROW_LEFT = SHIFT + ICON / 2 + GAP; // mép trái hàng chữ cái so với đường giữa khung hình
const STAGGER = (0.7 - 0.46) / WORDMARK.length; // nhiều chữ: tính ngược khoảng cách theo (0.7-0.46)/n, đảm bảo trước 0.7 tất cả đã xuất phát
const DT = 1 / 131; // lượng tăng t ứng với một frame (132f)

// Path cung tròn (đơn vị góc độ, sweep theo chiều kim đồng hồ)
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
};

// Nhóm cung đôi: hai đoạn cung a0-a1 và đối góc của nó (+180°) — vòng có khe
const Arcs: React.FC<{ a0: number; a1: number; col: string; w: number; blur: number; opacity: number; stroke?: string }> = ({
  a0,
  a1,
  col,
  w,
  blur,
  opacity,
  stroke,
}) => (
  <g opacity={opacity}>
    {[
      [a0, a1],
      [a0 + 180, a1 + 180],
    ].map(([b0, b1], i) => (
      <path
        key={i}
        d={arcPath(15, 15, 10.5, b0, b1)}
        fill="none"
        stroke={stroke ?? col}
        strokeWidth={w}
        strokeLinecap="round"
        style={blur ? { filter: `blur(${blur}px)` } : undefined}
      />
    ))}
  </g>
);

// Đường cong thu lại chính: scale 5.4→1 (easeInOut), cuối overshoot nhẹ 1.06 phanh
const scaleAt = (t: number) => {
  const k = seg(t, 0.02, 0.28, E.inOutCubic);
  const brake = Math.sin(seg(t, 0.26, 0.37) * Math.PI) * 0.06;
  return lerp(k, 5.4, 1) * (1 + brake);
};
// Tự quay trên đường thu lại: quay giảm tốc 150° (khe “vặn chặt” khi co lại), sau khi liền lại mắt thường không thấy
const spinAt = (t: number) => -150 * seg(t, 0.0, 0.3, E.outCubic);

export const LogoShrinkWordmarkLockup: React.FC = () => {
  const t = useT();
  const s = scaleAt(t);
  const spin = spinAt(t);
  // Dịch sang trái nhường chỗ: sau khi vào vị trí t 0.34-0.47
  const shift = seg(t, 0.34, 0.47, E.inOutCubic) * SHIFT;
  // Trạng thái khe neon → chữ O trắng đặc cross-fade (theo tiến trình thu lại)
  const heal = seg(t, 0.10, 0.28, E.inOutQuad);
  // O trắng → biểu tượng brand mẫu: cú phanh vào vị trí (cùng nhịp với sóng xung kích) cross-fade đổi sang biểu tượng, lúc đổi biểu tượng đã co tới kích thước cuối
  const markIn = seg(t, 0.24, 0.32, E.inOutQuad);
  // Bóng ma co giãn: cường độ theo lượng co giãn mỗi frame, đứng yên thì bằng 0
  const ds = Math.abs(scaleAt(t) - scaleAt(t - DT));
  const trail = Math.min(1, ds / 0.35);
  // Sóng xung kích: cú phanh nảy lại (t≈0.28) bắn một vòng mảnh, lan ra và tan đi
  const wave = seg(t, 0.28, 0.46, E.outCubic);
  // Quầng năng lượng: lúc mở đầu trùm vòng lớn, sụp nhỏ lại cùng lúc thu lại, sau khi vào vị trí hạ xuống thành ánh sáng yếu sau biểu tượng
  const haloR = lerp(seg(t, 0.02, 0.3, E.inOutCubic), 150, 34);
  const haloA = 0.5 - 0.32 * seg(t, 0.3, 0.5, E.outCubic);

  // Lớp ngoài chỉ lo dịch chuyển + co giãn; vòng quay ở lớp trong — bản thân biểu tượng luôn không quay (quy chuẩn brand: góc xiên không đổi)
  const icon = (sc: number, rot: number, opacity: number, ghost = false) => (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: ICON,
        height: ICON,
        margin: `${-ICON / 2}px 0 0 ${-ICON / 2}px`,
        transform: `translateX(${shift}px) scale(${sc})`,
        opacity,
      }}
    >
      <svg viewBox="0 0 30 30" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', transform: `rotate(${rot}deg)` }}>
        {/* Quầng neon (có khe) */}
        <Arcs a0={-32} a1={122} col="rgba(118,96,255,.62)" w={6.5} blur={2.5} opacity={1 - heal} />
        {/* Lõi neon: sau khi heal quá nửa chuyển trắng thuần */}
        {!ghost && (
          <Arcs a0={-32} a1={122} col="#dfe9ff" w={3.4} blur={0} opacity={(1 - heal * 0.75) * (1 - markIn)} stroke={heal > 0.5 ? '#fff' : '#dfe9ff'} />
        )}
        {/* Chữ O trắng đặc sau khi liền lại (trạng thái chuyển tiếp, lúc phanh nhường cho biểu tượng) */}
        {!ghost && <circle cx={15} cy={15} r={10.5} fill="none" stroke="#fff" strokeWidth={5.5} opacity={heal * (1 - markIn)} />}
      </svg>
      {/* Trạng thái chuẩn sau khi liền lại: biểu tượng brand mẫu (bản trắng đảo, không phát sáng) */}
      {!ghost && markIn > 0 && (
        <BrandMark size={MARK} tone="dark" style={{ position: 'absolute', left: (ICON - MARK) / 2, top: (ICON - MARK) / 2, opacity: markIn }} />
      )}
    </div>
  );

  // Chuẩn hoá màu nền: mp4 mẫu gốc (yuv420p, không có metadata màu) giải mã #05060a về rgb(3,5,9); ở đây đổi dùng nền sâu có sắc độ
  return (
    <AbsoluteFill>
    <DesignStage bg="#06070c" raster="zoom">
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {/* Nền sâu: gradient dọc lạnh, phía trên hơi sáng */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0d0f17 0%, #07080d 60%, #05060a 100%)' }} />
        {/* Quầng năng lượng (sụp theo vòng lớn) */}
        <div
          style={{
            position: 'absolute',
            left: `calc(50% + ${shift}px - ${haloR}px)`,
            top: `calc(50% - ${haloR}px)`,
            width: haloR * 2,
            height: haloR * 2,
            borderRadius: '50%',
            opacity: haloA,
            background: 'radial-gradient(circle, rgba(110,92,255,0.42) 0%, rgba(110,92,255,0.12) 38%, rgba(110,92,255,0) 70%)',
          }}
        />
        {/* Sóng xung kích: vòng mảnh sáng + ánh sáng mềm ngoài, lan ra thì mảnh và nhạt đi */}
        {wave > 0 && wave < 1 && (
          <div
            style={{
              position: 'absolute',
              left: `calc(50% - ${lerp(wave, 16, 70)}px)`,
              top: `calc(50% - ${lerp(wave, 16, 70)}px)`,
              width: lerp(wave, 32, 140),
              height: lerp(wave, 32, 140),
              borderRadius: '50%',
              boxSizing: 'border-box',
              border: `${lerp(wave, 0.9, 0.25)}px solid rgba(214,220,255,${(0.55 * (1 - wave)).toFixed(3)})`,
              boxShadow: `0 0 ${lerp(wave, 4, 10)}px rgba(130,112,255,${(0.45 * (1 - wave)).toFixed(3)})`,
            }}
          />
        )}
        {/* Bóng ma co giãn (chỉ xuất hiện ở đoạn tốc độ cao): tỉ lệ và góc của 1f trước, 2f trước */}
        {trail > 0.02 && icon(scaleAt(t - 2 * DT), spinAt(t - 2 * DT), 0.16 * trail, true)}
        {trail > 0.02 && icon(scaleAt(t - DT), spinAt(t - DT), 0.3 * trail, true)}
        {/* Biểu tượng: vòng khe cung đôi SVG (trạng thái trình diễn) → khi thu lại khe liền, cross-fade vào biểu tượng brand mẫu (trạng thái chuẩn) */}
        {icon(s, spin, 1)}
        {/* Hàng chữ cái (bên phải biểu tượng): từ trái sang phải stagger, opacity 0→1 + translateX 8px→0 + blur lấy nét */}
        <div
          style={{
            position: 'absolute',
            left: `calc(50% + ${ROW_LEFT}px)`,
            top: '50%',
            height: ICON,
            marginTop: -ICON / 2,
            display: 'flex',
            alignItems: 'center',
            gap: 0,
          }}
        >
          {[...WORDMARK].map((ch, i) => {
            const lk = seg(t, 0.46 + i * STAGGER, 0.46 + i * STAGGER + 0.10, E.outCubic);
            return (
              <span
                key={i}
                style={{
                  color: '#f3f5fb',
                  font: `700 22px/1 ${BRAND.font}`,
                  letterSpacing: 0.66, // wordmark +0.03em
                  whiteSpace: 'pre',
                  opacity: lk,
                  transform: `translateX(${lerp(lk, 8, 0)}px)`,
                  filter: lk < 0.999 ? `blur(${lerp(lk, 2.5, 0).toFixed(2)}px)` : undefined,
                  textShadow: '0 0 12px rgba(150,140,255,0.18)',
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        {/* Khẩu hiệu màu nhấn (câu ngắn thương hiệu motto): trễ rồi mờ vào cả dòng, đồng thời nhích lên 3px vào chỗ */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 'calc(50% + 34px)',
            textAlign: 'center',
            color: ACCENT,
            font: `600 12.5px/1 ${FONT.sans}`,
            letterSpacing: 2.6, // 29 ký tự: khoảng cách chữ 4.6→2.6, bề rộng tương xứng với lockup
            opacity: seg(t, 0.72, 0.84, E.outQuad),
            transform: `translateY(${lerp(seg(t, 0.72, 0.86, E.outCubic), 3, 0)}px)`,
          }}
        >
          {PITCH.en.motto.toUpperCase()}
        </div>
      </div>
    </DesignStage>
    {/* Tối góc và hạt nhiễu đặt ngoài toạ độ thiết kế, trải theo pixel gốc 1920, hạt nhiễu không bị zoom phóng to thành khối màu */}
    <Vignette strength={0.55} inner={0.4} color="#000000" />
    <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
