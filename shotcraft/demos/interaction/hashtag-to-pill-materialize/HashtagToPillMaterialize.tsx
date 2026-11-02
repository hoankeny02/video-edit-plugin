// hashtag-to-pill-materialize (bản làm lại bear-app 18–21.5s, đối chiếu từng frame với phim gốc dày frame)
// Nhịp thực đo của phim gốc (25fps, từng frame):
//  1) Gõ "#music" giữa nền trắng: sans hình học (khí chất Futura), mực xám vừa, con trỏ đỏ đặc luôn sáng không nhấp nháy, nhịp tay người
//  2) Hiện hình thể = hard cut 1 frame: chữ + con trỏ → viên thuốc xám nhạt to rộng không viền + biểu tượng đôi nốt móc xám + "music" (cỡ chữ không đổi, # được thay bằng biểu tượng)
//  3) Dừng khoảng 0.6s → cả khối thu nhỏ mượt (→~0.55x) và dịch sang trái rơi vào vị trí nhãn trên trang (khoảng 0.55s, easeInOut)
//  4) Thêm 1 hard cut 1 frame để lộ trang ghi chú thành phẩm: nền kem, tiêu đề lớn xanh rêu đậm "My favorite shots", viên thuốc đổi sang xanh sage, thân bài ba dòng —
//     phim gốc không có đoạn "viên thuốc bay vào thẻ trượt từ dưới lên" (đoạn bay ở đợt 8 là bịa, đã cắt)
// Nâng chất cảm: hai nền đều đổi sang gradient có cảm giác giấy rất nhạt + hạt (tránh mảng màu phẳng chết); viên thuốc là "vật thể" — viền trên nhận sáng
// + highlight bên trong + gradient thể tích nhẹ + bóng mềm nhấc khỏi nền (khi hero nổi lên 10px, trong lúc thu nhỏ dịch chuyển hạ dần về 0 theo vị trí rơi, về chỗ là "gắn vào" trang);
// đoạn thu nhỏ dịch chuyển có motion blur định hướng theo tốc độ; trang thành phẩm bổ sung một dòng meta ở đầu trang (breadcrumb + thời gian sửa), bố cục đầy đủ.
// Hai hard cut, đường cong thu nhỏ dịch chuyển và mọi mốc thời gian không đổi.
// Vòng brand: từ khoá "#music" → "#shots" (dài bằng từ gốc, bố cục viên thuốc không đổi), biểu tượng nốt nhạc đổi thành bảng clapperboard,
// trang thành phẩm nói về các cảnh quay của brand mẫu (tiêu đề "My favorite shots", thân bài nhắc tên brand mẫu).
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Grain, SpeedBlur, velocity } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

// Sau khi lộ hình 83f, tĩnh thật 37f (≈1.2s nhịp thở, R1), cả đoạn 4s
export const HASHTAG_TO_PILL_MATERIALIZE_DURATION = 120;
const FONT = "Futura, 'Century Gothic', 'Avenir Next', 'Trebuchet MS', sans-serif";

const C = {
  bgWhite: 'linear-gradient(180deg, #fdfdfc 0%, #fbfbfa 60%, #f6f6f3 100%)',
  bgCream: 'linear-gradient(180deg, #f6f3e8 0%, #f3f0e4 55%, #eeeadc 100%)',
  meta: '#a7a392',
  ink: '#454543',
  cursor: '#e0453f',
  pillGray: '#e9e9e7',
  pillTextGray: '#4b4b49',
  iconGray: '#7e7e7c',
  pillSage: '#d5e0cf',
  iconSage: '#5c7a63',
  titleGreen: '#2d5c47',
  pillSageText: '#3f5e4c',
  body: '#4c4b43',
};

// ---- mulberry32 (chỉ dùng cho độ rung tay người trong nhịp gõ, có tính tất định) ----
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEXT = '#shots';
// Điểm bắt đầu gõ & khoảng cách giữa các chữ (frame), 4–8 frame có rung, mô phỏng nhịp người thật của phim gốc
const TYPE_START = 8;
const rand = mulberry32(20260717);
const TYPE_AT: number[] = (() => {
  const at: number[] = [];
  let f = TYPE_START;
  for (let i = 0; i < TEXT.length; i++) {
    at.push(f);
    f += 4 + Math.floor(rand() * 3); // 4–6 frame (phim gốc ~6 chữ/giây)
  }
  return at;
})();

// ---- Trục thời gian (30fps, tổng 132 frame, nhịp căn theo phim gốc 18–21.5s) ----
const MORPH = 48;       // hard cut 1 frame hiện hình thể (gõ xong hold ~0.5s, phim gốc 0.45s)
const MOVE_START = 66;  // viên thuốc bắt đầu thu nhỏ dịch trái (sau morph 0.6s, phim gốc giống vậy)
const MOVE_END = 80;    // rơi vào vị trí (0.47s, phim gốc ~0.45s)
const REVEAL = 83;      // hard cut 1 frame lộ trang thành phẩm, sau đó đứng yên kết thúc

// ---- Hình học (1920x1080, quy đổi cùng tỉ lệ từ pixel đo thực của phim gốc 1280x720) ----
const FS = 132;                       // cỡ chữ gõ/chữ viên thuốc (quy đổi theo chiều cao glyph phim gốc)
const HERO = { x: 960, y: 540 };      // tâm viên thuốc lớn
const PILL_W = 740, PILL_H = 236;     // đo thực phim gốc 493x157 @720p ×1.5
const END_SCALE = 0.554;              // tỉ lệ khi rơi vào vị trí (phim gốc 273/493)
const SLOT = { x: 361, y: 473 };      // tâm vị trí nhãn (điểm rơi viên thuốc xám phim gốc (244.5,317.5)×1.5 thoả hiệp với vị trí lộ hình)

// Biểu tượng clapperboard (bóng đặc, cùng trọng lượng thị giác với biểu tượng nốt nhạc gốc): thân bảng + thanh clap nghiêng bản lề trái nhếch lên, vằn chéo thanh clap khoét bằng mask
const ClapperIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: 'block' }}>
      <defs>
        <mask id={`k${id}`}>
          <rect x="0" y="0" width="48" height="48" fill="#fff" />
          {[0, 1, 2].map((i) => (
            <polygon key={i} points={`${11 + i * 10},8 ${15.5 + i * 10},8 ${19.5 + i * 10},18 ${15 + i * 10},18`} fill="#000" />
          ))}
        </mask>
      </defs>
      <rect x="4" y="21" width="40" height="23" rx="3.5" fill={color} />
      <g transform="rotate(-17 5 19.5)">
        <rect x="4" y="9" width="40" height="9" rx="2" fill={color} mask={`url(#k${id})`} />
      </g>
    </svg>
  );
};

// Viên thuốc (vẽ ở cỡ chữ lớn, cả khối scale bằng transform, đảm bảo chữ ở nguyên vị trí và cùng cỡ trước/sau khi hiện hình thể)
// lift = độ cao nhấc khỏi nền (px theo toạ độ cỡ chữ lớn): nổi lên khi hero, về 0 khi rơi vào vị trí để dán vào trang
const Pill: React.FC<{ bg: string; iconColor: string; textColor: string; lift: number }> = ({ bg, iconColor, textColor, lift }) => (
  <div style={{
    width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2,
    // Không viền: cảm giác vật thể đến từ thể tích nhẹ sáng trên tối dưới + highlight mép trên + bóng mềm nhấc khỏi nền (không phải viền)
    background: `linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 46%, rgba(0,0,0,0.025) 100%), ${bg}`,
    boxShadow: `inset 0 3px 0 rgba(255,255,255,0.7), inset 0 -2px 0 rgba(40,40,30,0.03), ` +
      `0 ${(1 + lift * 0.12).toFixed(1)}px ${(2 + lift * 0.3).toFixed(1)}px rgba(40,40,30,${(0.04 + lift * 0.003).toFixed(3)}), ` +
      `0 ${(lift * 1.6).toFixed(1)}px ${(lift * 4).toFixed(1)}px ${(-lift * 0.6).toFixed(1)}px rgba(40,40,30,${(lift * 0.009).toFixed(3)})`,
    display: 'flex', alignItems: 'center', paddingLeft: 96, boxSizing: 'border-box', gap: 66,
  }}>
    <ClapperIcon size={104} color={iconColor} />
    <span style={{ fontSize: FS, fontWeight: 500, color: textColor, letterSpacing: 2 }}>shots</span>
  </div>
);

export const HashtagToPillMaterialize: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- Gõ ----
  const typedCount = TYPE_AT.filter((t) => frame >= t).length;
  const typed = TEXT.slice(0, typedCount);

  // ---- Thu nhỏ dịch trái ----
  const moveAt = (f: number) => interpolate(f, [MOVE_START, MOVE_END], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.5, 0, 0.25, 1),
  });
  const pxAt = (f: number) => interpolate(moveAt(f), [0, 1], [HERO.x, SLOT.x]);
  const pyAt = (f: number) => interpolate(moveAt(f), [0, 1], [HERO.y, SLOT.y]);
  const moveT = moveAt(frame);
  const px = pxAt(frame);
  const py = pyAt(frame);
  const ps = interpolate(moveT, [0, 1], [1, END_SCALE]);
  // Đỉnh thu nhỏ dịch chuyển ~70px/frame: đổ vệt theo hướng chuyển động tuỳ tốc độ, lúc bắt đầu/kết thúc tốc độ→0 tự động không blur
  const vx = velocity(pxAt, frame);
  const vy = velocity(pyAt, frame);
  // Nhấc khỏi nền: hero hold thì nổi 10px, nửa sau thu nhỏ dịch chuyển hạ xuống, rơi vào vị trí thì dán phẳng (Q9: về chỗ là gắn vào trang)
  const lift = 10 * (1 - interpolate(moveT, [0.35, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  // Khoảnh khắc hiện hình thể lắng xuống rất nhẹ (phim gốc gần như hard cut, chỉ 3 frame 1.03→1, tránh cứng đờ)
  const settle = interpolate(frame, [MORPH, MORPH + 3], [1.03, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad),
  });

  const revealed = frame >= REVEAL;

  return (
    <AbsoluteFill style={{ background: revealed ? C.bgCream : C.bgWhite, fontFamily: FONT }}>
      {/* Trang thành phẩm (hard cut lộ hình, sau đó hoàn toàn tĩnh) */}
      {revealed && (
        <>
          {/* Meta đầu trang: breadcrumb + thời gian sửa, làm bố cục "trang thành phẩm" đầy đủ (chữ phụ 32px, tương phản thấp không lấn tiêu đề) */}
          <div style={{
            position: 'absolute', left: 164, right: 160, top: 86, display: 'flex', alignItems: 'center',
            fontSize: 32, fontWeight: 500, color: C.meta, letterSpacing: 0.6,
          }}>
            <span>Notes</span>
            <span style={{ margin: '0 18px', opacity: 0.7 }}>/</span>
            <span>Shots</span>
            <span style={{ marginLeft: 'auto' }}>Edited just now</span>
          </div>
          <div style={{
            position: 'absolute', left: 164, right: 160, top: 144, height: 1,
            background: 'linear-gradient(90deg, rgba(120,112,80,0.16), rgba(120,112,80,0.06))',
          }} />
          <div style={{
            position: 'absolute', left: 160, top: 168,
            fontSize: 122, fontWeight: 700, color: C.titleGreen, letterSpacing: 0.5,
          }}>
            My favorite shots
          </div>
          <div style={{
            position: 'absolute', left: 152, top: 618,
            fontSize: 70, fontWeight: 500, color: C.body, lineHeight: 1.33, letterSpacing: 0.3,
          }}>
            A few camera moves I keep stealing from<br />
            {BRAND.short}: the crash zoom, the orbit,<br />
            the whip pan. Welcome. Bring popcorn.
          </div>
        </>
      )}

      {/* Lớp gõ: chữ + con trỏ đỏ luôn sáng (con trỏ phim gốc không nhấp nháy), frame hiện hình thể thì cả lớp biến mất */}
      {frame < MORPH && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: FS, fontWeight: 500, color: C.ink, letterSpacing: 2, whiteSpace: 'pre' }}>
              {typed}
            </span>
            <span style={{
              display: 'inline-block', width: 7, height: 150,
              background: C.cursor, marginLeft: 8, borderRadius: 2,
            }} />
          </div>
        </AbsoluteFill>
      )}

      {/* Lớp viên thuốc: hiện hình thể hard cut 1 frame → hold → thu nhỏ dịch trái rơi vào vị trí → frame lộ hình đổi sang xanh sage */}
      {frame >= MORPH && (
        <SpeedBlur vx={vx} vy={vy} amount={0.1} max={7}>
        <div style={{
          position: 'absolute', left: 0, top: 0,
          // origin phải là 0 0: translate đưa gốc về tâm đích trước, scale phóng quanh điểm đó,
          // nếu không mặc định 50% 50% sẽ làm tâm trôi (1-s)*nửa rộng khi rơi vào vị trí
          transformOrigin: '0 0',
          transform: `translate(${px}px, ${py}px) scale(${ps * settle})`,
        }}>
          <div style={{ transform: 'translate(-50%, -50%)' }}>
            {revealed
              ? <Pill bg={C.pillSage} iconColor={C.iconSage} textColor={C.pillSageText} lift={0} />
              : <Pill bg={C.pillGray} iconColor={C.iconGray} textColor={C.pillTextGray} lift={lift} />}
          </div>
        </div>
        </SpeedBlur>
      )}
      {/* Hạt giấy rất nhẹ: tránh dải màu trên nền sáng diện rộng, frame lộ hình cắt cứng cùng nền (cùng một lớp, không chuyển tiếp) */}
      <Grain opacity={0.05} step={2} />
    </AbsoluteFill>
  );
};
