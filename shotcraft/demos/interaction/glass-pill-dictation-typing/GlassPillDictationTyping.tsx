// glass-pill-dictation-typing — Glass Pill Dictation (viên thuốc kính đọc chính tả)
// Một viên thuốc kính rộng cố định nổi lên lớn hơn khoảng 1.25 lần, hạ chậm vào vị trí; bên trong viên thuốc trải một lớp ánh sáng ấm từ nhạt bên trái đến đậm bên phải ("đang chờ bạn mở lời");
// con trỏ đi trước, sau đó câu đọc chính tả được gõ ra đều đều, ánh sáng lui dần theo tiến độ gõ, kết thúc thành một thanh kính mờ trung tính.
// Nhịp yên tĩnh nhất của cả phim: chỉ làm ba việc — hạ vào vị trí, gõ chữ, ánh sáng lui.
//
// Thiết kế lại vòng hai (ánh nắng cát · kính mờ):
// - look = sand (be + đất nung). Từ nền gần đen đổi sang nền sáng ánh nắng buổi chiều: sau viên thuốc là một "mặt trời" màu ấm và vài đám sáng mềm,
//   viên thuốc dùng backdrop-filter làm kính mờ thật (ánh sáng phía sau bị nó làm nhoè), vạch highlight trắng ở mép trên, thể tích trên sáng dưới tối, hai lớp bóng đổ ấm xuống nền.
// - Chủ thể phóng to tới mức "thấy được chất liệu": viên thuốc 1240×132, chữ đọc chính tả 56px, nút sóng âm tròn 92px; khung hình chỉ có viên thuốc + một nhãn brand nhỏ của brand mẫu ở dưới đáy.
// - Nhân quả của ánh sáng làm đủ ba lớp, đều treo trên cùng một g (1→0): gradient đất nung→mơ trong viên thuốc, mặt trời ấm phía sau, ánh phản chiếu mặt đất dưới viên thuốc,
//   cùng lui theo việc gõ chữ; nút sóng âm lui từ "đặc màu ấm" thành "viền màu trung tính".
// - Đường cong: hạ vào vị trí scale 1.25→1 dùng ease-out mạnh (snappy, 20f), opacity đầy ngay trong 2f đầu (trước "có mặt" rồi mới hạ xuống),
//   nửa đầu lúc hạ có chút làm nhoè độ sâu trường ảnh (gần ống kính hơn); gõ chữ đều 2f/chữ (đọc chính tả không do dự); ánh sáng lui smooth in-out.
//
// Bảng thời gian (30fps, tổng 100f):
//   0–2      cả viên thuốc xuất hiện (opacity đầy), ánh sáng sáng nhất
//   0–20     hạ vào vị trí: scale 1.25→1 (snappy) + nhoè 6px→0 (14f đầu); 2f con trỏ đi trước
//   8–64     gõ chữ: 28 chữ đều (2f/chữ)
//   10–72    ánh sáng lui: g 1→0 (smooth), ba lớp sáng và nút sóng âm đồng bộ
//   66–74    gỡ con trỏ
//   74–100   hold: thanh kính mờ trung tính + câu chữ, ánh sáng môi trường thở rất chậm
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp, mix } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const GLASS_PILL_DICTATION_TYPING_DURATION = 100;

const L = LOOKS.sand;
// Ánh sáng nhúng: đất nung → mơ (đổi màu brand chỉ sửa hai màu này)
const WARM = '#d9643a';
const APRICOT = '#ffb070';

const PW = 1240; // rộng cố định: không co giãn theo việc gõ (co giãn sẽ đọc thành chip chứ không phải thanh nhập)
const PH = 132;
const PX = (1920 - PW) / 2;
const PY = 540 - PH / 2;
const BTN = 92;
const BARS = [30, 16, 24, 13, 20]; // chiều cao cơ sở các thanh sóng âm (icon đọc chính tả cao trái thấp phải)
const TEXT = 'Cut a launch film for my app'; // 28 chữ, dài bằng câu gốc: cửa sổ gõ 8–64f không đổi
const TYPE0 = 8;
const CPF = 2; // frame/chữ (đều)

const hexRgb = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixHex = (a: string, b: string, t: number) => {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

export const GlassPillDictationTyping: React.FC = () => {
  const f = useCurrentFrame();

  const appear = ramp(f, 0, 2, EASE.linear);
  const land = ramp(f, 0, 20, EASE.snappy);
  const s = mix(1.25, 1, land);
  const defocus = 6 * (1 - ramp(f, 0, 14, EASE.out));
  const n = Math.floor(Math.min(1, Math.max(0, (f - TYPE0) / (TEXT.length * CPF))) * TEXT.length + 1e-6);
  const caret = ramp(f, 2, 2, EASE.linear) * (1 - ramp(f, 66, 8, EASE.out));
  const g = 1 - ramp(f, 10, 62, EASE.smooth); // ánh sáng: lui theo việc gõ chữ
  const breathe = 0.5 + 0.5 * Math.sin(f / 22);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.36, y: 0.12 }} fill={{ x: 0.8, y: 0.9 }} vignette={0.22}>
        {/* "Mặt trời" sau viên thuốc: khối ánh sáng ấm chính, cùng ánh sáng trong viên thuốc lui đến chỉ còn chút hơi ấm */}
        {/* Tâm sáng nằm ngay sau đoạn phải của viên thuốc: kính mờ làm nhoè nó, đọc thành "ánh sáng ở sau/trong lớp kính" */}
        <div style={{
          position: 'absolute', left: 1330, top: 470, width: 1100, height: 900, marginLeft: -550, marginTop: -450, borderRadius: '50%',
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(APRICOT, 0.15 + 0.6 * g)} 0%, ${alpha(APRICOT, 0.1 + 0.42 * g)} 18%, ${alpha(WARM, 0.06 + 0.26 * g)} 40%, ${alpha(WARM, 0.02 + 0.08 * g)} 62%, ${alpha(WARM, 0)} 80%)`,
        }} />
        {/* Vài đám sáng mềm ở hậu cảnh (sau kính mờ phải có thứ để làm nhoè) */}
        {[
          { x: 520, y: 470, r: 220, c: '#fff4e4', a: 0.9 },
          { x: 820, y: 620, r: 160, c: '#e9b08a', a: 0.35 },
          { x: 1460, y: 610, r: 200, c: '#f6d2a8', a: 0.55 },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute', left: b.x - b.r + Math.sin(f / 40 + i) * 6, top: b.y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(b.c, b.a)} 0%, ${alpha(b.c, 0)} 70%)`,
          }} />
        ))}
        {/* Phản chiếu mặt đất: một vệt màu ấm dưới viên thuốc, tắt theo g */}
        <div style={{
          position: 'absolute', left: PX + PW * 0.35, width: PW * 0.75, top: PY + PH * 0.9, height: 220,
          background: `radial-gradient(ellipse 50% 40% at 60% 20%, ${alpha(WARM, 0.22 * g)} 0%, ${alpha(WARM, 0)} 72%)`,
          opacity: appear,
        }} />
      </Stage>

      {/* Thân viên thuốc */}
      <div style={{
        position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: PH / 2, overflow: 'hidden', boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', padding: `0 20px 0 58px`, opacity: appear,
        transform: `scale(${s})`, filter: defocus > 0.05 ? `blur(${defocus.toFixed(2)}px)` : undefined,
        background: `linear-gradient(180deg, ${alpha('#ffffff', 0.62)} 0%, ${alpha('#fffaf3', 0.42)} 55%, ${alpha('#f3e7d8', 0.5)} 100%)`,
        backdropFilter: 'blur(26px) saturate(1.3)', WebkitBackdropFilter: 'blur(26px) saturate(1.3)',
        border: `1.5px solid ${alpha('#ffffff', 0.85)}`,
        // Hai lớp bóng đổ (gần đất nhỏ mà đặc + xa đất lớn mà nhoè, siết lại khi hạ vào vị trí) gắn thẳng lên viên thuốc, cùng bo góc với kính
        boxShadow: `0 0 0 1px ${alpha(L.shadow, 0.07)}, inset 0 2px 0 ${alpha('#ffffff', 0.95)}, inset 0 -10px 24px ${alpha('#c9a888', 0.22)}, ` +
          `0 ${mix(10, 4, land).toFixed(1)}px ${mix(20, 10, land).toFixed(1)}px ${alpha(L.shadow, 0.12)}, 0 ${mix(60, 36, land).toFixed(1)}px 70px -28px ${alpha(L.shadow, 0.4)}, ` +
          `0 0 ${60 * g}px ${alpha(APRICOT, 0.45 * g)}`,
      }}>
        {/* Ánh sáng ấm nhúng: nhạt trái đậm phải, lui theo việc gõ chữ (ánh sáng ở trong kính, không phải quầng sáng bên ngoài) */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: g,
          background: `linear-gradient(90deg, ${alpha(WARM, 0)} 0%, ${alpha(WARM, 0.18)} 38%, ${alpha(WARM, 0.62)} 78%, ${alpha(APRICOT, 0.95)} 100%)`,
        }} />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: g * 0.7, mixBlendMode: 'screen',
          background: `radial-gradient(ellipse 34% 130% at 100% 100%, ${alpha('#ffe2b8', 0.9)} 0%, ${alpha('#ffe2b8', 0)} 70%)`,
        }} />
        {/* Vạch highlight mép trên: hai đầu mờ dần, cắt trong bo góc */}
        <div style={{
          position: 'absolute', left: PH * 0.45, right: PH * 0.45, top: 3, height: 1.5, pointerEvents: 'none',
          background: `linear-gradient(90deg, ${alpha('#ffffff', 0)}, ${alpha('#ffffff', 0.95)} 20%, ${alpha('#ffffff', 0.7)} 75%, ${alpha('#ffffff', 0)})`,
        }} />
        {/* Chữ đọc chính tả + con trỏ */}
        <div style={{ position: 'relative', ...type(56, 500), letterSpacing: '-0.015em', color: L.ink, whiteSpace: 'pre', flex: 'none' }}>
          {TEXT.slice(0, n)}
        </div>
        <div style={{
          position: 'relative', width: 4, height: 62, marginLeft: 4, borderRadius: 2, flex: 'none', opacity: caret,
          background: mixHex(L.ink, WARM, 0.8 * g),
        }} />
        {/* Nút sóng âm: đặc màu ấm → viền trung tính */}
        <div style={{
          position: 'relative', marginLeft: 'auto', width: BTN, height: BTN, borderRadius: BTN / 2, flex: 'none', boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          background: `linear-gradient(180deg, ${alpha('#ffffff', 0.35 * g)}, ${alpha('#ffffff', 0)}), ${alpha(WARM, 0.92 * g)}`,
          border: `1.5px solid ${g > 0.5 ? alpha('#ffffff', 0.5) : alpha(L.ink, 0.16 + 0.1 * (1 - g))}`,
          boxShadow: `inset 0 1.5px 0 ${alpha('#ffffff', 0.5)}, 0 ${6 * g}px ${18 * g}px -6px ${alpha(WARM, 0.8 * g)}`,
        }}>
          {BARS.map((h, i) => (
            <div key={i} style={{
              width: 5, borderRadius: 3, height: h + 2.4 * Math.sin(f * 0.5 + i * 1.7),
              background: mixHex(L.ink2, '#fffaf3', g),
            }} />
          ))}
        </div>
      </div>

      {/* Nhãn brand nhỏ (tĩnh, xuất hiện cùng viên thuốc, không giành sự chú ý) */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 112, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14,
        opacity: ramp(f, 4, 16, EASE.out) * (0.9 + 0.1 * breathe),
      }}>
        <BrandMark size={34} tone="light" />
        <span style={{ ...type(30, 650), color: L.ink2 }}>{BRAND.name}</span>
        <span style={{ ...type(30, 450), color: L.ink3 }}>· speak or type</span>
      </div>
    </AbsoluteFill>
  );
};
