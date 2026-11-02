// text-column-converge — bản làm lại raycast-teams (đoạn 28–36s của tư liệu đo thực tế):
// Số đo từ video gốc (rộng 1280): mép trái NEW cố định ở x=412, mép phải từ tính năng cố định ở x=867,
// hai từ cách mép trái/phải màn hình bằng nhau (412 vs 413), trong lúc xoay vòng khoảng cách hoàn toàn không co lại;
// chỉ khi từ đổi sang RAYCAST mới xảy ra đúng một lần khép lại — trượt liên tục khoảng 1.2s ease-in-out
// (mép trái 412→554 / mép phải 867→725), "NEW RAYCAST" dừng hình căn giữa theo đường giữa màn hình;
// sau khi dừng hình khoảng 0.6s, chữ nghiêng "COMING 2026" hiện ra bên dưới gần như cắt cứng.
// (Phần trên là ghi chép số đo từ video gốc; nội dung demo đã đổi sang brand mẫu: từ tính năng xoay vòng → khép lại thành "NEW brand mẫu",
//  chữ nhỏ là nửa sau của câu ngắn thương hiệu "CRAFT THE SHOT."; điểm đích khi khép lại được tính lại theo số ký tự của wordmark.)
//
// Nâng chất cảm (nhịp/cố định/một lần khép lại duy nhất đều giữ nguyên):
// - Nền tối không còn là #050506 đen chết: nền sâu ngả màu lạnh + đèn đỉnh rất nhạt phía trên đường giữa + vignette + hạt soft-light.
// - Lúc đổi từ sáng lên 1 frame (cảm giác xuống dòng của máy đánh chữ ở video gốc; >1f đọc thành glitch nên chỉ cho 1f).
// - Trong lúc xoay vòng, NEW là xám thứ cấp (như nhãn trang mục lục), khi khép lại sáng dần theo tiến độ tới cùng màu với từ tính năng — hai nửa thành một câu.
// - Khi trượt khép lại, motion blur ngang theo tốc độ thực (hai từ ngược chiều nhau), đứng yên thì bằng 0; sau khi chốt, quầng sáng phía sau sáng nhẹ lên.
// - Chữ nghiêng nhỏ hạ xuống màu cấp ba để phân cấp rõ; bổ sung hằng số thời lượng xuất (workbench gốc suy ra 16f nên chỉ còn nửa giây đầu).
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { FONT, Grain, SpeedBlur, Vignette, ramp, EASE } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

// Bảng xoay từ: số frame dừng không đều (nhịp máy móc), suốt quá trình cố định ở mép phải, không co khoảng cách
// Nội dung đổi sang brand mẫu: tám từ tính năng xoay vòng, từ cuối là wordmark brand mẫu viết toàn chữ thường (quy cách wordmark: không viết hoa toàn bộ)
const BRAND_WORD: string = BRAND.short;
const STEPS: { word: string; dur: number }[] = [
  { word: 'SHOT RECIPE CARDS', dur: 16 },
  { word: 'PAGE CAPTURES', dur: 12 },
  { word: '2.5D CAMERA MOVES', dur: 9 },
  { word: 'BEAT-SYNCED CUTS', dur: 8 },
  { word: 'FILM-GRADE SFX', dur: 7 },
  { word: 'MOTION WORKBENCH', dur: 8 },
  { word: 'REMOTION RENDER', dur: 10 },
  { word: 'JIANYING EXPORT', dur: 12 },
  { word: BRAND_WORD, dur: 999 }, // Từ cuối: sau khi dừng ổn, kích hoạt đúng một lần khép lại
];

const START = 8; // Mở màn tối đứng yên

// Quy đổi rộng 1280 gốc → rộng 1920 (×1.5)
const NEW_LEFT_EDGE = 618; // 412×1.5: mép trái NEW (= lề trái màn hình)
const WORD_RIGHT_EDGE = 1302; // 868×1.5: mép phải từ tính năng (= lề phải màn hình, 1920-1302=618 đối xứng)

const FS = 42; // Chữ ở video gốc rất nhỏ (720p cap ~20px → 1080p ~30px → cỡ chữ ~42)
const LSP = 3; // letterSpacing
// Điểm đích khi khép lại tính theo bước tiến thực của font này (monospace: 0.6em + letterSpacing),
// đảm bảo "NEW brand mẫu" khớp đúng một dấu cách, cả dòng căn giữa tại 960, không chồng lên nhau
const ADV = 0.6 * FS + LSP; // Bước tiến mỗi ký tự
const LINE_W = (4 + BRAND_WORD.length) * ADV; // "NEW " + wordmark, tổng 19 ký tự
const MERGED_LEFT = 960 - LINE_W / 2; // Mép trái NEW sau khi khép lại
const MERGED_RIGHT = 960 + LINE_W / 2; // Mép phải wordmark sau khi khép lại
const CONVERGE_DUR = 36; // Thời lượng khép lại: video gốc ~1.2s ≈ 36 frame
const CONVERGE_DELAY = 10; // Wordmark dừng ổn xong nghỉ 10 frame rồi mới khép lại (video gốc 32.4→32.7s)
const SUB_DELAY = 18; // Sau khi khép lại chốt hình ~0.6s thì hiện chữ nghiêng nhỏ

// 8f tối + 82f xoay vòng + 10f dừng ổn + 36f khép lại + 18f chốt hình + 4f chữ nhỏ + 22f nghỉ = 180f (6.0s)
export const TEXT_COLUMN_CONVERGE_DURATION = 180;

const INK = '#eeeef2';
const INK_NEW = '#8a8c96'; // Xám thứ cấp của NEW khi đang xoay vòng
const INK_SUB = '#a3a5ae';

// Tiến độ khép lại (lấy frame làm biến, để tính vận tốc)
const LAST_START = START + STEPS.slice(0, -1).reduce((a, s) => a + s.dur, 0);
const cvAt = (frame: number) =>
  interpolate(frame - LAST_START - CONVERGE_DELAY, [0, CONVERGE_DUR], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

// Trộn màu hex đơn giản (NEW sáng dần từ xám thứ cấp lên màu chính)
const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, k) => Math.round(v + (pb[k] - v) * t)).join(',')})`;
};

export const TextColumnConverge: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - START;

  // Xác định bước hiện tại
  let acc = 0;
  let idx = 0;
  let stepStart = 0;
  for (let i = 0; i < STEPS.length; i++) {
    if (t >= acc) { idx = i; stepStart = acc; }
    acc += STEPS[i].dur;
  }
  const cur = STEPS[idx];
  const isLast = idx === STEPS.length - 1;
  const local = t - stepStart;

  // Một lần khép lại duy nhất: sau khi wordmark dừng ổn CONVERGE_DELAY frame, trượt liên tục ease-in-out
  const cvT = isLast ? local - CONVERGE_DELAY : -1;
  const cv = interpolate(cvT, [0, CONVERGE_DUR], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Mép trái NEW: 618 → 692; mép phải từ tính năng: 1302 → 1228
  const newLeft = interpolate(cv, [0, 1], [NEW_LEFT_EDGE, MERGED_LEFT]);
  const wordRight = interpolate(cv, [0, 1], [WORD_RIGHT_EDGE, MERGED_RIGHT]);

  const converged = cv >= 1;

  // Chữ nghiêng nhỏ: SUB_DELAY frame sau khi khép lại chốt hình, gần như cắt cứng (fade-in nhanh 4 frame, không dịch chuyển)
  const subT = converged ? cvT - CONVERGE_DUR - SUB_DELAY : -1;
  const subOp = interpolate(subT, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  const visible = t >= 0;

  const font: React.CSSProperties = {
    fontFamily: FONT.mono,
    fontWeight: 500,
    fontSize: FS,
    letterSpacing: LSP,
    color: INK,
    whiteSpace: 'nowrap',
    lineHeight: 1,
  };

  // Lúc đổi từ sáng lên 1 frame (từ đầu không nháy)
  const flash = local === 0 && idx > 0 ? 1 : 0;
  const wordColor = flash ? '#ffffff' : INK;
  const wordGlow = flash ? '0 0 14px rgba(200,210,255,0.35)' : 'none';

  // Vận tốc khép lại (px/frame) → motion blur ngang; hai từ đi ngược chiều nhau
  const span = MERGED_LEFT - NEW_LEFT_EDGE;
  const v = (cvAt(f + 0.5) - cvAt(f - 0.5)) * span;
  // Quầng sáng phía sau sau khi chốt
  const glow = ramp(cvT, CONVERGE_DUR - 6, 24, EASE.out);

  return (
    <AbsoluteFill style={{ background: '#08090c', overflow: 'hidden' }}>
      {/* Nền sâu ngả màu lạnh + đèn đỉnh rất nhạt phía trên đường giữa */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 40%, rgba(120,130,170,0.10), rgba(120,130,170,0) 70%), ' +
            'linear-gradient(180deg, #0d0e12 0%, #08090c 60%, #060709 100%)',
        }}
      />
      {/* Quầng sáng phía sau hơi sáng lên sau khi khép lại chốt hình */}
      <div
        style={{
          position: 'absolute', left: 960 - 520, top: 540 - 150, width: 1040, height: 300,
          background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(170,180,230,0.10), rgba(170,180,230,0) 70%)',
          opacity: glow,
        }}
      />
      {visible && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* NEW: định vị theo mép trái (trong lúc xoay vòng cố định ở lề trái màn hình); sáng dần từ xám thứ cấp theo quá trình khép lại */}
          <SpeedBlur vx={v} amount={0.35} max={4}>
            <div style={{
              ...font, position: 'absolute',
              left: newLeft, top: 519,
              color: mixHex(INK_NEW, INK, ramp(cvT, 0, CONVERGE_DUR * 0.8, EASE.smooth)),
            }}>
              NEW
            </div>
          </SpeedBlur>
          {/* Từ tính năng: định vị theo mép phải (từ đổi dài hay ngắn thì mép phải không động) */}
          <SpeedBlur vx={-v} amount={0.35} max={4}>
            <div style={{
              ...font, position: 'absolute',
              right: 1920 - wordRight, top: 519,
              color: wordColor, textShadow: wordGlow,
            }}>
              {cur.word}
            </div>
          </SpeedBlur>

          {/* Chữ nghiêng nhỏ: hiện ngay dưới cả dòng sau khi khép lại, cùng mép trái với cả dòng */}
          <div style={{
            ...font,
            fontStyle: 'italic',
            color: INK_SUB,
            position: 'absolute',
            left: MERGED_LEFT, top: 519 + FS + 14,
            opacity: subOp,
          }}>
            CRAFT THE SHOT.
          </div>
        </div>
      )}
      <Vignette strength={0.5} inner={0.45} color="#000000" />
      <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
