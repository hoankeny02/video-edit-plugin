// stroke-segment-build — nét đứt thành chữ (kiểu “Alien”): tiêu đề tách thành hơn chục nét rời nhau, sáng lên từng đoạn theo thứ tự xáo trộn,
// 70% đầu không đọc ra chữ, khoảnh khắc vài đoạn “đoạn khoá” cuối cùng vào vị trí thì nghĩa “tách” một cái thành lập.
//
// Thiết kế lại lần 2 (đêm cực quang · biển hiệu neon):
// - look = aurora. “SHIP” được vẽ lại thành chữ hình học một nét cao 400px (S dùng hai đoạn cung ngược chiều, P có bụng tròn), tách thành 16
//   ống neon rời nhau (giữa các ống chừa khe điện cực), treo trên một bức tường tím đậm. Mỗi ống “sáng lên” là neon khởi sáng:
//   sáng—tắt—sáng—nửa sáng—sáng, chớp 7f, sau đó ổn định ở độ sáng 0.58; trước lúc lộ chữ cả tấm biển ở trạng thái “mảnh nửa sáng”.
// - Nhịp “thưa → dày → nín thở → một, hai, ba → bùng”: điểm bắt đầu của 13 đoạn đầu phân bố theo ease-out (khoảng cách 9f dày dần tới 3f),
//   rồi nín thở 14f (chỉ có dòng điện trong ống ù nhẹ), 3 đoạn khoá cuối (sống S, ngang H, đáy bụng P) rơi xuống theo nhịp 7f/6f,
//   ở frame đoạn cuối vào vị trí cả tấm biển dâng dòng điện: mọi ống 0.58→1 rồi vọt lên 1.25 và hạ lại, quầng sáng rộng của biển dâng lên một lần, tường và sàn được chiếu sáng.
// - Không gian: ánh sáng môi trường của tường = số ống đã sáng (vật lý: đèn càng nhiều tường càng sáng); bên dưới là một mặt sàn bóng, phản chiếu nửa dưới của biển
//   (blur + mờ dần) + một dải sáng trên sàn; cả cảnh quay đẩy lại gần cực chậm 1→1.035.
// - Phụ đề chỉ nổi lên sau khi lộ chữ (không tiết lộ sớm): wordmark brand mẫu (chữ thường toàn bộ) ● ONE PROMPT, ONE FILM.
//
// Bảng thời gian (30fps, tổng 165f):
//   0–12    tường tối + ánh sáng tường rất nhạt (mở đầu không phải đen chết)
//   12–72   13 đoạn đầu sáng lên theo thứ tự xáo trộn, khoảng cách 9f → 3f (nhanh dần)
//   72–86   nín thở 14f: không thêm gì, chỉ có ống ù nhẹ
//   86/93/99 ba đoạn khoá: sống S → ngang H → đáy bụng P
//   105     đoạn cuối khởi sáng xong = lộ chữ: dòng điện dâng + quầng sáng + tường/sàn sáng lên
//   113–129 phụ đề nổi lên
//   129–165 hold: biển ổn định phát sáng, cảnh quay đẩy lại gần cực chậm
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { EASE, FONT, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, stagger } from '../../_fixtures/Look';
import { BRAND } from '../../_fixtures/Brand';

export const STROKE_SEGMENT_BUILD_DURATION = 165;

const L = LOOKS.aurora;
const TUBE = '#ff5cab'; // màu gốc của ống (hồng neon)
const GLOW = L.accent2; // quầng sáng
const CORE = '#fff2f8'; // lõi trắng nóng

// — Hình chữ: mỗi chữ 260×400, khoảng cách chữ 70; chữ hình học một nét, nét rộng 30 —
const LW = 260;
const LH = 400;
const ADV = LW + 70;
const WORD_W = ADV * 3 + LW; // 1250
const OX = (1920 - WORD_W) / 2;
const OY = 190;
const SW = 30;

type Seg = { d: string; key?: boolean };
const at = (k: number) => (x: number) => x + ADV * k;
const S = at(0);
const H = at(1);
const I = at(2);
const P = at(3);
const SEGS: Seg[] = [
  // S — 6 đoạn (hai đoạn cung ngược chiều tách rời)
  { d: `M ${S(228)} 92 C ${S(214)} 44 ${S(176)} 20 ${S(130)} 20` }, // 0 móc đỉnh
  { d: `M ${S(130)} 20 C ${S(72)} 20 ${S(34)} 54 ${S(34)} 104` }, // 1 cung trên trái
  { d: `M ${S(34)} 104 C ${S(34)} 156 ${S(78)} 178 ${S(130)} 196` }, // 2 sống trên
  { d: `M ${S(130)} 196 C ${S(186)} 214 ${S(228)} 240 ${S(228)} 296`, key: true }, // 3 sống dưới (khoá)
  { d: `M ${S(228)} 296 C ${S(228)} 348 ${S(186)} 380 ${S(130)} 380` }, // 4 cung dưới phải
  { d: `M ${S(130)} 380 C ${S(80)} 380 ${S(42)} 356 ${S(30)} 306` }, // 5 móc đuôi
  // H — 4 đoạn
  { d: `M ${H(34)} 20 L ${H(34)} 196` }, // 6 thanh trái trên
  { d: `M ${H(34)} 204 L ${H(34)} 380` }, // 7 thanh trái dưới
  { d: `M ${H(226)} 20 L ${H(226)} 380` }, // 8 thanh phải
  { d: `M ${H(58)} 200 L ${H(202)} 200`, key: true }, // 9 ngang giữa (khoá)
  // I — 2 đoạn
  { d: `M ${I(130)} 20 L ${I(130)} 196` }, // 10 trên
  { d: `M ${I(130)} 204 L ${I(130)} 380` }, // 11 dưới
  // P — 4 đoạn
  { d: `M ${P(34)} 20 L ${P(34)} 196` }, // 12 thanh trên
  { d: `M ${P(34)} 204 L ${P(34)} 380` }, // 13 thanh dưới
  { d: `M ${P(58)} 20 L ${P(140)} 20 C ${P(196)} 20 ${P(228)} 56 ${P(228)} 108` }, // 14 đỉnh bụng
  { d: `M ${P(228)} 108 C ${P(228)} 160 ${P(196)} 196 ${P(140)} 196 L ${P(58)} 196`, key: true }, // 15 đáy bụng (khoá)
];

// Bảng xáo trộn: 13 đoạn đầu nhảy lung tung giữa các chữ (không đọc ra), đoạn khoá (sống dưới S / ngang giữa H / đáy bụng P) dồn xuống cuối
const ORDER = [14, 5, 8, 10, 0, 13, 6, 1, 11, 4, 12, 7, 2, 3, 9, 15];
const FIRST = 12;
const SPAN = 60; // 13 đoạn đầu có điểm bắt đầu phân bố trong 12–72
const KEY_AT = [86, 93, 99]; // ba nhịp sau 14f nín thở
const STRIKE = 7; // thời lượng khởi sáng của một ống
const REVEAL = KEY_AT[2] + 6; // 105
const startOf = (rank: number) => (rank < 13 ? FIRST + stagger(rank, 13, SPAN, EASE.out) : KEY_AT[rank - 13]);

// Neon khởi sáng: sáng—tắt—sáng—nửa sáng—sáng → ổn định ở 0.58 (sau lộ chữ lên 1)
const strike = (f: number, s: number) =>
  interpolate(f, [s, s + 1, s + 2, s + 3, s + 4, s + 5, s + STRIKE], [0, 1, 0.12, 0.95, 0.4, 1, 0.58], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

// “Ù điện” tất định: dao động độ sáng cực nhỏ (mỗi ống một pha khác nhau)
const hum = (f: number, i: number) => 1 + 0.035 * Math.sin(f * 0.9 + i * 2.3) * Math.sin(f * 0.37 + i);

// “Quầng sáng một lần” lúc lộ chữ không vẽ vệt sáng riêng, mà để quầng sáng rộng của chính biển dâng lên một nhịp theo dòng điện (hình dạng chính là chữ, Q4 chỉ dành cho nhân vật chính)
const Sign: React.FC<{ frame: number; surge: number; reveal: number; idPrefix: string }> = ({ frame, surge, reveal, idPrefix }) => {
  const lit = SEGS.map((seg, i) => {
    const s = startOf(ORDER.indexOf(i));
    if (frame < s) return null; // đoạn chưa sáng thì không render (đứng yên thật / không tiết lộ sớm)
    const b = strike(frame, s);
    const settled = frame >= s + STRIKE;
    const level = settled ? 0.58 + 0.42 * reveal : b;
    return { i, d: seg.d, b: level * (settled ? hum(frame, i) : 1) * (1 + 0.25 * surge) };
  }).filter((x): x is NonNullable<typeof x> => x !== null);
  // Khe điện cực: hai đầu mỗi ống chừa 4% không vẽ
  const dash = { pathLength: 1, strokeDasharray: '0.92 1', strokeDashoffset: -0.04 } as const;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <filter id={`${idPrefix}w`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id={`${idPrefix}n`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <g transform={`translate(${OX} ${OY})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Quầng sáng rộng (hào quang trên tường) */}
        <g filter={`url(#${idPrefix}w)`}>
          {lit.map((g) => <path key={g.i} d={g.d} stroke={GLOW} strokeWidth={SW + 46} opacity={Math.min(1, 0.4 * g.b + 0.4 * surge)} {...dash} />)}
        </g>
        {/* Quầng sáng gần (vầng quanh ống) */}
        <g filter={`url(#${idPrefix}n)`}>
          {lit.map((g) => <path key={g.i} d={g.d} stroke={TUBE} strokeWidth={SW + 12} opacity={Math.min(1, 0.75 * g.b)} {...dash} />)}
        </g>
        {/* Thân ống + lõi trắng nóng */}
        {lit.map((g) => <path key={g.i} d={g.d} stroke={TUBE} strokeWidth={SW} opacity={Math.min(1, 0.35 + 0.65 * g.b)} {...dash} />)}
        {lit.map((g) => <path key={g.i} d={g.d} stroke={CORE} strokeWidth={SW * 0.32} opacity={Math.min(1, g.b)} {...dash} />)}
      </g>
    </svg>
  );
};

export const StrokeSegmentBuild: React.FC = () => {
  const frame = useCurrentFrame();
  const litCount = ORDER.reduce((n, _, rank) => n + (frame >= startOf(rank) + 1 ? 1 : 0), 0);
  // Lộ chữ: ống 0.72 → 1; dòng điện dâng (vọt lên 1.25 rồi hạ lại)
  const reveal = ramp(frame, REVEAL, 8, EASE.snappy);
  const surge = interpolate(frame, [REVEAL, REVEAL + 3, REVEAL + 22], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
  const pulse = 1 + 0.02 * surge;
  const ambient = 0.12 + 0.5 * (litCount / SEGS.length) + 0.35 * reveal + 0.3 * surge; // ánh sáng chiếu lên tường
  const push = 1 + 0.035 * ramp(frame, 0, STROKE_SEGMENT_BUILD_DURATION, EASE.smooth);
  const kicker = ramp(frame, REVEAL + 8, 16, EASE.out);

  const FLOOR = 780; // đường giao giữa tường và sàn
  return (
    <AbsoluteFill style={{ background: L.bg[2] }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 45%' }}>
        <Stage look={L} keyLight={{ x: 0.5, y: 0.0 }} fill={null} intensity={0.35} vignette={0.7}>
          {/* Tường: một vầng sáng hồng tím do biển chiếu (tăng theo số ống đã sáng) */}
          <div style={{
            position: 'absolute', left: 160, top: -40, width: 1600, height: 960, opacity: Math.min(1, ambient),
            background: `radial-gradient(ellipse 50% 46% at 50% 46%, ${alpha(GLOW, 0.28)} 0%, ${alpha(L.light, 0.12)} 45%, ${alpha(L.light, 0)} 72%)`,
          }} />
          {/* Sàn: tối hơn một bậc + một dải sáng ở đường giao */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: FLOOR, bottom: 0, background: `linear-gradient(180deg, ${alpha('#05030a', 0.55)} 0%, ${alpha('#05030a', 0.85)} 100%)` }} />
          <div style={{
            position: 'absolute', left: 260, width: 1400, top: FLOOR - 40, height: 120, opacity: Math.min(1, ambient * 0.9),
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(GLOW, 0.3)} 0%, ${alpha(GLOW, 0)} 70%)`,
          }} />
        </Stage>

        {/* Phản chiếu trên sàn: biển lật gương theo đường giao với sàn, blur, mờ dần */}
        <div style={{
          position: 'absolute', inset: 0, transform: `translateY(${2 * FLOOR}px) scaleY(-1)`, transformOrigin: '0 0', opacity: 0.42,
          filter: 'blur(5px)', // mặt nạ nằm trong toạ độ cục bộ trước lúc lật gương: y cục bộ ≥ FLOOR sẽ lật lên tường nên phải trong suốt hoàn toàn; càng lên cao (càng xa sàn) càng nhạt
          WebkitMaskImage: `linear-gradient(180deg, transparent ${FLOOR - 340}px, rgba(0,0,0,0.9) ${FLOOR - 40}px, #000 ${FLOOR - 1}px, transparent ${FLOOR}px)`,
        }}>
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `960px ${OY + LH / 2}px` }}>
            <Sign frame={frame} surge={surge} reveal={reveal} idPrefix="ssbr" />
          </div>
        </div>

        {/* Biển hiệu */}
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `960px ${OY + LH / 2}px` }}>
          <Sign frame={frame} surge={surge} reveal={reveal} idPrefix="ssb" />
        </div>

        {/* Phụ đề sau lộ chữ: chỉ xuất hiện sau khi vào vị trí */}
        <div style={{
          position: 'absolute', left: 0, right: 0, top: OY + LH + 62, textAlign: 'center', fontFamily: FONT.sans,
          fontSize: 32, fontWeight: 600, letterSpacing: '0.34em', color: L.ink2, opacity: kicker,
          transform: `translateY(${((1 - kicker) * 14).toFixed(2)}px)`,
        }}>
          {/* Wordmark theo quy chuẩn brand viết thường toàn bộ, thu hẹp khoảng cách chữ; nửa câu sau dùng lại khoảng cách chữ rộng viết hoa của phụ đề gốc */}
          <span style={{ fontFamily: BRAND.font, fontWeight: 700, letterSpacing: '0.06em', color: L.ink }}>{BRAND.name}</span>
          <span style={{ color: TUBE, margin: '0 0.5em 0 0.8em' }}>●</span> ONE PROMPT, ONE FILM
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
