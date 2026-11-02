// letterspace-materialize v3 — sửa theo ý kiến người dùng đợt 11 (ảnh chụp superhuman, 4 ảnh):
// ① Tỉ lệ hình chữ đổi sang rộng hơn: v2 dọc dài (60x100), đối chiếu ảnh trạng thái cuối thấy chiều cao chữ≈50/bề rộng chữ≈58 (tỉ lệ rộng/cao≈1.15),
//    v3 vẽ lại toàn bộ hình chữ khung xương về khung nhìn 78x64 (mặt chữ 58x54), vuông vức hơi rộng + nét mảnh + khoảng cách chữ lớn;
// ② Mọi chữ cái bắt đầu cùng lúc và hoàn thành cùng lúc: bỏ so le từng chữ của v2 (PER/jitter), toàn bộ ký tự hạ nét ở cùng một frame,
//    pathLength chuẩn hoá đảm bảo các chữ có độ dài nét khác nhau cùng thu về ở một frame (trạng thái nửa chừng cả dòng chạy song song ở ảnh 2/3).
// v4 chất cảm: nền từ “ba khối màu mờ” làm lại thành cảnh hồ hoàng hôn — gradient bầu trời nhiều lớp + hai lớp dải núi theo thủ tục (phối cảnh khí quyển: xa nhạt gần đậm)
//    + ráng chiều đường chân trời bề ngang rộng (trải ra ngoài khung, không lộ hai đầu dải sáng) + mặt nước (phản chiếu ánh trời + sóng lấp lánh mảnh trôi chậm) + phản chiếu wordmark trên mặt nước;
//    hạt nhiễu chống dải màu gradient; nền đẩy lại gần cực chậm 3% (núi xa/núi gần khác tốc độ, thị sai nhẹ), bản thân wordmark không dịch chuyển.
// Vòng brand: SUPERHUMAN → brand mẫu (wordmark chữ thường toàn bộ), thư viện hình chữ đổi sang 13 hình chữ thường khung xương hình học (xem GLYPHS),
//    nhịp vẽ nét, thu về đồng bộ, nền và thời lượng không đổi.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { bezier, ramp, EASE, Grain, Vignette } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

// Vòng brand: wordmark đổi sang brand mẫu (quy chuẩn brand yêu cầu chữ thường toàn bộ), hình chữ khung xương vẽ lại thành thể một nét hình học chữ thường.
// Thống nhất khung nhìn cao 64: đường cơ sở y=59, chiều cao x y=22, nét lên y=5 (cao bằng mặt chữ hoa gốc), mỗi hình chữ có bề rộng w riêng;
// khi render phóng to cả khối ×GLYPH_SCALE (chiều cao x của chữ thường thấp hơn chữ hoa, sau phóng to có sự hiện diện ngang wordmark SUPERHUMAN gốc, bề rộng cả dòng gần nhau),
// bề rộng nét co ngược lại, trên màn hình vẫn là nét mảnh 5.5px. Thứ tự nét con = thứ tự vẽ nét.
const GLYPHS: Record<string, { w: number; d: string }> = {
  v: { w: 42, d: 'M 4 22 L 21 59 L 38 22' },
  i: { w: 14, d: 'M 7 22 L 7 59 M 7 9.5 L 7 10' },
  d: { w: 46, d: 'M 41.5 40.5 A 18.5 18.5 0 0 0 4.5 40.5 A 18.5 18.5 0 0 0 41.5 40.5 M 41.5 5 L 41.5 59' },
  e: { w: 46, d: 'M 4.5 40.5 L 41.5 40.5 A 18.5 18.5 0 1 0 37.2 52.4' },
  o: { w: 46, d: 'M 23 22 A 18.5 18.5 0 0 0 23 59 A 18.5 18.5 0 0 0 23 22' },
  '-': { w: 28, d: 'M 5 41 L 23 41' },
  s: { w: 39, d: 'M 32.6 27.5 C 26.4 21.3, 7.9 20.6, 6.2 28.9 C 4.6 36.4, 14.1 38.4, 19.7 39.8 C 25.8 41.2, 34.8 43.9, 33.1 51.5 C 31.4 59, 9.6 60.4, 4 52.8' },
  h: { w: 41, d: 'M 5 5 L 5 59 M 5 38 C 5 27, 12 22, 20.5 22 C 30 22, 36 27, 36 37 L 36 59' },
  t: { w: 26, d: 'M 12 8 L 12 59 M 3 22 L 23 22' },
  c: { w: 42, d: 'M 37.2 28.6 A 18.5 18.5 0 1 0 37.2 52.4' },
  r: { w: 28, d: 'M 5 22 L 5 59 M 5 38 C 5 27, 13 22, 24 23' },
  a: { w: 46, d: 'M 41.5 40.5 A 18.5 18.5 0 0 0 4.5 40.5 A 18.5 18.5 0 0 0 41.5 40.5 M 41.5 22 L 41.5 59' },
  f: { w: 26, d: 'M 23 7 C 17 4, 11 6, 11 14 L 11 59 M 3 22 L 22 22' },
};

const WORD: string = BRAND.short;
const GLYPH_SCALE = 1.3; // khung nhìn → hệ số phóng to trên màn hình
const GLYPH_H = 64 * GLYPH_SCALE; // chiều cao dòng chữ (px màn hình)
const TRACK = 30; // khoảng cách chữ (px màn hình): khoảng cách chữ lớn là bản sắc của thẻ này
const START = 16;   // khung bắt đầu vẽ thống nhất cho mọi ký tự (không so le)
const DUR = 52;     // số frame vẽ xong thống nhất cho mọi ký tự (pathLength chuẩn hoá → cùng frame thu về)
export const LETTERSPACE_MATERIALIZE_DURATION = 105; // tĩnh 16f + vẽ nét 52f + hold trạng thái cuối 37f (>1s, R1)

const HORIZON = 640; // đường chân trời nước-trời y
const MARK_Y = 470; // y tâm wordmark (rơi vào vùng ráng chiều, phía trên đường chân trời nước-trời)
// Đường cong vẽ: hạ nét chậm, giữa nhanh, thu nét hơi dài (viết tay: hạ bút → đi bút → thu bút)
const strokeEase = bezier(0.5, 0, 0.3, 1);

// Dải núi theo thủ tục: đường viền tất định do vài sóng sin chồng lên nhau (không có nguồn ngẫu nhiên)
const ridge = (seed: number, base: number, amp: number) => {
  const pts: string[] = [];
  for (let x = -60; x <= 1980; x += 20) {
    const y =
      base -
      amp * (0.55 * Math.sin(x / 233 + seed) + 0.3 * Math.sin(x / 97 + seed * 2.1) + 0.15 * Math.sin(x / 41 + seed * 3.7) + 0.6);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M -60 ${HORIZON + 2} L ${pts.join(' L ')} L 1980 ${HORIZON + 2} Z`;
};
const FAR_RIDGE = ridge(1.3, HORIZON, 70);
const NEAR_RIDGE = ridge(4.1, HORIZON + 2, 34);

// Sóng lấp lánh mảnh trên mặt nước: một số vệt sáng ngắn nằm ngang tất định, trôi chậm trái phải
const GLINTS = Array.from({ length: 22 }, (_, i) => {
  const s = Math.sin(i * 91.7) * 43758.5453;
  const r = s - Math.floor(s);
  const s2 = Math.sin(i * 47.3 + 5) * 24634.6345;
  const r2 = s2 - Math.floor(s2);
  const depth = (i + 0.5) / 22; // 0 = gần đường chân trời nước-trời, 1 = gần đáy khung hình
  return {
    y: HORIZON + 8 + depth * depth * 400,
    x: 960 + (r - 0.5) * (500 + depth * 1100),
    w: 40 + r2 * 120 + depth * 160,
    a: 0.05 + (1 - depth) * 0.12,
    ph: r * 6.28,
  };
});

const Word: React.FC<{ e: number; glowAmt: number }> = ({ e, glowAmt }) => (
  <div style={{ display: 'flex', gap: TRACK, alignItems: 'center' }}>
    {WORD.split('').map((ch, li) => {
      const g = GLYPHS[ch];
      return (
        <svg key={li} width={g.w * GLYPH_SCALE} height={GLYPH_H} viewBox={`0 0 ${g.w} 64`} style={{ overflow: 'visible', display: 'block' }}>
          {e > 0 && (
            <path
              d={g.d}
              fill="none"
              stroke="#f6f3fa"
              strokeWidth={5.5 / GLYPH_SCALE}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - e}
              style={{
                filter: `drop-shadow(0 0 ${(5 + glowAmt * 10) / GLYPH_SCALE}px rgba(245,225,240,${0.3 + glowAmt * 0.38}))`,
              }}
            />
          )}
        </svg>
      );
    })}
  </div>
);

export const LetterspaceMaterialize: React.FC = () => {
  const frame = useCurrentFrame();

  // Mọi ký tự dùng chung một tiến độ: cùng bắt đầu, cùng hoàn thành
  const e = ramp(frame, START, DUR, strokeEase);
  // Ngay lúc vẽ xong sáng lên nhẹ rồi hạ lại (kết tinh thu lại) — mọi ký tự xảy ra cùng frame; 30% cuối khi thu nét sáng dần tích luỹ
  const rise = ramp(frame, START + DUR * 0.7, DUR * 0.3, EASE.swift);
  const fall = 1 - ramp(frame, START + DUR, 14, EASE.out);
  const glowAmt = e >= 1 ? fall : rise;

  // Nền đẩy lại gần cực chậm: núi xa 1→1.02, cận cảnh/mặt nước 1→1.035 (thị sai nhẹ); wordmark đứng yên
  const push = ramp(frame, 0, LETTERSPACE_MATERIALIZE_DURATION, EASE.smooth);
  const sFar = 1 + 0.02 * push;
  const sNear = 1 + 0.035 * push;
  // Ráng chiều sáng lên nhẹ theo kết tinh (wordmark “thắp sáng” chân trời)
  const dawn = 0.85 + 0.15 * ramp(frame, START + DUR * 0.5, DUR, EASE.out);

  return (
    <AbsoluteFill style={{ background: '#120f24', overflow: 'hidden' }}>
      {/* Bầu trời + núi xa (lớp xa) */}
      <AbsoluteFill style={{ transform: `scale(${sFar})`, transformOrigin: `50% ${HORIZON}px` }}>
        <AbsoluteFill
          style={{
            background:
              `linear-gradient(180deg, #17153a 0%, #24204f 24%, #3a2f63 42%, #5f4270 53%, #8a5878 ${((HORIZON - 14) / 1080) * 100}%, #1c1838 ${(HORIZON / 1080) * 100}%, #0b0a17 100%)`,
          }}
        />
        {/* Ráng chiều đường chân trời bề ngang rộng: elip trải ra ngoài khung, hai đầu không đứt */}
        <div
          style={{
            position: 'absolute', left: -480, right: -480, top: HORIZON - 260, height: 520, opacity: dawn,
            background: 'radial-gradient(ellipse 50% 50% at 54% 50%, rgba(246,168,170,0.42) 0%, rgba(214,130,160,0.2) 35%, rgba(140,100,170,0.06) 65%, rgba(0,0,0,0) 80%)',
          }}
        />
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="lm-far" x1="0" y1={HORIZON - 120} x2="0" y2={HORIZON} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#5a4473" />
              <stop offset="1" stopColor="#3e3260" />
            </linearGradient>
          </defs>
          {/* Núi xa: sáng hơn, ngả sắc ráng (phối cảnh khí quyển) */}
          <path d={FAR_RIDGE} fill="url(#lm-far)" opacity={0.75} style={{ filter: 'blur(1.2px)' }} />
        </svg>
      </AbsoluteFill>

      {/* Núi gần + mặt nước (lớp gần, đẩy nhanh hơn) */}
      <AbsoluteFill style={{ transform: `scale(${sNear})`, transformOrigin: `50% ${HORIZON}px` }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d={NEAR_RIDGE} fill="#271f43" />
        </svg>
        {/* Mặt nước: phản chiếu ánh trời (ráng chiều kéo dài nhạt dần trong nước) + đậm dần xuống đáy khung hình */}
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: HORIZON, bottom: 0,
            background:
              'radial-gradient(ellipse 46% 40% at 54% 0%, rgba(230,150,165,0.22) 0%, rgba(150,105,160,0.08) 50%, rgba(0,0,0,0) 80%), ' +
              'linear-gradient(180deg, #2a2346 0%, #18142e 30%, #0d0b1a 100%)',
          }}
        />
        {/* Một đường viền sáng cực mảnh ở đường chân trời nước-trời */}
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: HORIZON - 1, height: 2,
            background: 'linear-gradient(90deg, rgba(255,200,210,0) 8%, rgba(255,200,210,0.35) 54%, rgba(255,200,210,0) 92%)',
          }}
        />
        {/* Sóng lấp lánh mảnh: trôi chậm */}
        {GLINTS.map((g, i) => (
          <div
            key={i}
            style={{
              position: 'absolute', top: g.y, height: 1.5, borderRadius: 1, width: g.w,
              left: g.x - g.w / 2 + Math.sin(frame / 38 + g.ph) * 14,
              background: `linear-gradient(90deg, rgba(255,215,225,0), rgba(255,215,225,${(g.a * (0.75 + 0.25 * Math.sin(frame / 23 + g.ph))).toFixed(3)}), rgba(255,215,225,0))`,
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Phản chiếu wordmark trên mặt nước: lật gương lấy đường chân trời nước-trời làm trục, độ trong suốt thấp + hơi mờ + mờ dần xuống dưới */}
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 2 * HORIZON - MARK_Y - GLYPH_H / 2, height: GLYPH_H,
          display: 'flex', justifyContent: 'center',
          transform: 'scaleY(-1)', opacity: 0.12, filter: 'blur(2.4px)',
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 100%)',
          maskImage: 'linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 100%)',
        }}
      >
        <Word e={e} glowAmt={glowAmt * 0.5} />
      </div>

      {/* Wordmark khoảng cách chữ lớn: mọi ký tự vẽ nét liên tục song song */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: MARK_Y - GLYPH_H / 2, height: GLYPH_H, display: 'flex', justifyContent: 'center' }}>
        <Word e={e} glowAmt={glowAmt} />
      </div>

      <Vignette strength={0.45} inner={0.5} color="#05040c" cy={0.5} />
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};
