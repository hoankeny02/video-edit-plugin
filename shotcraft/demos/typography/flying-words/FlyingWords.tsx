// flying-words — đường hầm chiều sâu của từ: từ khoá sinh ra ở xa theo chiều sâu, bay dọc trục z về phía camera rồi lướt qua, độ trong suốt đổi theo
// đường vòng đời [0,1,0.5,0.2,0]; camera đứng yên, phần tử chuyển động, spawn hoàn toàn xác định, chạy đủ 2 vòng nguyên đầu cuối liền mạch.
//
// Thiết kế lại lần hai (xanh đêm sâu · đường hầm tốc độ ánh sáng + wordmark tiền cảnh):
// - look = midnight (đen xanh sâu · xanh điện). Vẽ nguyên bản 1920×1080 (không còn phóng từ 480×270), phối cảnh tính tay
//   s = P/(P−z) (P=4400, z −7000→+3200, tương đương từng điểm với CSS perspective), nên mỗi phần tử đều có thể làm hiệu ứng theo tốc độ trên màn hình.
// - Ba lớp chiều sâu: ① thành đường hầm — 10 vòng elip dẹt đường tóc cùng tốc độ đẩy về phía ống kính ("cấu trúc" của đường hầm, gần thì dày lên, nhạt dần rồi ra khỏi khung);
//   ② vệt tốc độ ánh sáng — 56 hạt bụi vẽ thành đoạn thẳng kéo dài theo hướng xuyên tâm (độ dài = dịch chuyển trên màn hình của frame này, càng gần càng dài), lực chính tạo cảm giác tốc độ;
//   ③ 22 từ khoá năng lực sản phẩm: rải vị trí theo góc vàng, xa nhỏ gần to, xa thì sương khí quyển mất nét, gần thì theo tốc độ kéo 6 lớp bóng mờ dần dọc hướng chuyển động
//   (text-shadow kéo đuôi theo hướng, rẻ hơn nhiều so với filter SVG toàn màn hình) + mất nét khi lao tới trước mắt.
// - Phân tầng chữ: chủ yếu sans 700 ba bậc trắng lạnh, 6 từ khoá dùng serif nghiêng, 4 từ nhấn xanh điện kèm bloom (chỉ cho từ nhấn có sáng).
// - Cuối đường hầm: quầng sáng xanh điện ở giữa thở 2 lần/phim (căn theo CYCLES), cả đường hầm lăn cực chậm ±2.5° theo sin(2πt),
//   khung hình không lúc nào đứng yên nhưng không lắc (lăn là chu kỳ, đầu cuối khớp nhau).
// - Tiền cảnh: đường vòng đời đoạn giữa ép xuống 0.5 là để nhường tiền cảnh — demo đè chính giữa một nhóm wordmark tĩnh (dòng mở đề mono + tiêu đề 112px +
//   một lớp màn tối xuyên tâm; từ bay vào vùng elip của wordmark thì ép xuống 20%), chứng minh đường hầm làm lớp nền không đánh nhau; wordmark đứng yên = vòng lặp liền mạch.
// - Thương hiệu: dòng mở đề = biểu tượng brand mẫu + chữ nhỏ brand mẫu, tiêu đề = câu ngắn thương hiệu; bảng từ trộn thêm các từ năng lực của brand mẫu.
//
// Trục thời gian: t = frame / DURATION (frame sau frame cuối = frame 0, loop liền mạch thật sự); CYCLES = 2 vòng nguyên.
//   Mỗi phần tử u = (t·CYCLES + pha) mod 1: 0 sinh ở xa → 0.25 sáng tới đầy → 0.6 ép xuống nửa trong suốt → 1 lướt qua ra khỏi khung.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT } from '../../_fixtures/Polish';
import { LOOKS, SERIF, Stage, alpha } from '../../_fixtures/Look';
import { BRAND, PITCH, BrandMark } from '../../_fixtures/Brand';

export const FLYING_WORDS_DURATION = 180; // 6000ms @30fps

const L = LOOKS.midnight;
const CYCLES = 2; // Số vòng nguyên → đầu cuối khớp nhau

// Bảng từ khoá: đổi thành từ khoá của dự án là được, số từ/độ dài ký tự gần nhau thì không ảnh hưởng nhịp (ở đây là các từ năng lực của brand mẫu)
const WORDS = ['Timeline', 'Keyframes', 'Easing', 'Camera', 'Depth', 'Parallax', 'Motion blur', 'Springs',
  'Layers', 'Shot cards', 'Typography', 'Lighting', 'Grain', 'Remotion', 'Beat grid', 'Stagger',
  'Transitions', 'Color', 'Workbench', 'Audio sync', 'Storyboard', 'Orbit'];
const N = WORDS.length;
const ACCENT = new Set([3, 7, 12, 19]); // Camera / Springs / Grain / Audio sync
const SERIF_IDX = new Set([1, 5, 10, 14, 17, 21]);
const INKS = ['#f2f5ff', '#c3cbe2', '#8a95b5'];

const P = 4400; // Khoảng cách phối cảnh
const Z0 = -7000;
const Z1 = 3200;
const CX = 960;
const CY = 540;

const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ITEMS = WORDS.map((w, i) => {
  // Rải theo góc vàng + bán kính tránh chính giữa (gần không dồn thành một cụm)
  const a = i * 2.39996 + rand(i * 7 + 1) * 0.8;
  const r = 330 + rand(i * 13 + 2) * 660;
  const accent = ACCENT.has(i);
  return {
    text: w, accent, serif: SERIF_IDX.has(i),
    size: 64 + rand(i + 3) * 56,
    color: accent ? '#86a8ff' : INKS[Math.floor(rand(i + 5) * 3)],
    x: Math.cos(a) * r, y: Math.sin(a) * r * 0.6, rz: (rand(i + 21) - 0.5) * 12, ph: i / N,
  };
});

const DUST = Array.from({ length: 56 }, (_, i) => {
  const a = i * 2.39996 + rand(i * 5 + 77) * 1.2;
  const r = 180 + rand(i * 3 + 91) * 1500;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.62, ph: rand(i * 9 + 13), w: 1 + rand(i + 50) * 1.6 };
});

const RINGS = Array.from({ length: 10 }, (_, k) => ({ ph: k / 10 }));

// Đường trong suốt vòng đời [0,1,0.5,0.2,0] @ [0,0.25,0.6,0.85,1], tuyến tính từng đoạn
const OP = [0, 1, 0.5, 0.2, 0];
const OT = [0, 0.25, 0.6, 0.85, 1];
const curve = (u: number) => {
  for (let k = 0; k < 4; k++) {
    if (u <= OT[k + 1]) return OP[k] + ((OP[k + 1] - OP[k]) * (u - OT[k])) / (OT[k + 1] - OT[k]);
  }
  return 0;
};

// z tiến tuyến tính; drift = 0.5 + u·1.35 (xa thì co lại, càng gần càng toả ra ngoài); roll = góc lăn của cả đường hầm
const project = (x: number, y: number, u: number, roll: number, drift = true) => {
  const z = Z0 + (Z1 - Z0) * u;
  const d = drift ? 0.5 + u * 1.35 : 1;
  const s = P / (P - z);
  const c = Math.cos(roll), sn = Math.sin(roll);
  const rx = x * c - y * sn, ry = x * sn + y * c;
  return { sx: CX + rx * d * s, sy: CY + ry * d * s, s };
};

export const FlyingWords: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FLYING_WORDS_DURATION;
  const roll = (2.5 * Math.PI / 180) * Math.sin(t * Math.PI * 2);
  const du = CYCLES / FLYING_WORDS_DURATION; // Gia số u của mỗi frame
  const glowB = 0.82 + 0.14 * Math.sin(t * Math.PI * 4);

  return (
    <AbsoluteFill>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.5 }} fill={null} intensity={0.5} vignette={0.7} grain={0.08}>
        {/* Quầng sáng cuối đường hầm: thở 2 lần/phim, căn theo CYCLES */}
        <div style={{
          position: 'absolute', left: CX - 520, top: CY - 360, width: 1040, height: 720, borderRadius: '50%', opacity: glowB,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.light, 0.42)} 0%, ${alpha(L.light, 0.12)} 38%, ${alpha(L.light, 0)} 70%)`,
        }} />
      </Stage>

      {/* ① Thành đường hầm + ② vệt tốc độ ánh sáng (một SVG) */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {RINGS.map((rg, k) => {
          const u = (t * CYCLES + rg.ph) % 1;
          const p = project(0, 0, u, roll, false);
          const rx = 1150 * p.s;
          const op = Math.min(1, u / 0.3) * (1 - Math.min(1, Math.max(0, (u - 0.55) / 0.3)));
          if (op <= 0.01) return null;
          return (
            <ellipse key={`r${k}`} cx={CX} cy={CY} rx={rx} ry={rx * 0.6} fill="none"
              stroke={L.accent} strokeOpacity={op * 0.16} strokeWidth={1 + p.s * 0.8}
              transform={`rotate(${(roll * 180) / Math.PI} ${CX} ${CY})`} />
          );
        })}
        {DUST.map((d, i) => {
          const u = (t * CYCLES + d.ph) % 1;
          const u0 = Math.max(0, u - du * 2.6);
          const a = project(d.x, d.y, u0, roll);
          const b = project(d.x, d.y, u, roll);
          const op = curve(u) * 0.75;
          if (op <= 0.01) return null;
          return (
            <line key={`d${i}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} stroke="#cfdcff" strokeOpacity={op}
              strokeWidth={d.w * Math.min(2.4, b.s)} strokeLinecap="round" />
          );
        })}
      </svg>

      {/* ③ Từ khoá: sương ở xa, rõ ở giữa, kéo đuôi theo hướng + mất nét ở gần */}
      {ITEMS.map((it, i) => {
        const u = (t * CYCLES + it.ph) % 1;
        const p = project(it.x, it.y, u, roll);
        const q = project(it.x, it.y, Math.max(0, u - du), roll);
        const vx = p.sx - q.sx, vy = p.sy - q.sy; // Tốc độ trên màn hình px/frame
        // Từ trong vùng wordmark tiền cảnh (elip) ép xuống 20%: như bị màn tối che, không đánh nhau với tiêu đề
        const k = ((p.sx - CX) / 760) ** 2 + ((p.sy - CY) / 190) ** 2;
        const occl = k < 1 ? 0.2 + 0.8 * k * k : 1;
        const op = curve(u) * occl;
        if (op <= 0.005) return null;
        const fog = u < 0.22 ? (1 - u / 0.22) * 2.2 : 0;
        const near = u > 0.86 ? (u - 0.86) * 60 : 0;
        const blur = fog + near;
        const sp = Math.hypot(vx, vy);
        const trail = sp > 6
          ? [1, 2, 3, 4, 5, 6].map((j) => {
            const k = (j / 6) * 0.9 / p.s;
            return `${(-vx * k).toFixed(1)}px ${(-vy * k).toFixed(1)}px ${(j * 0.8).toFixed(1)}px ${alpha(it.color, 0.2 - j * 0.026)}`;
          }).join(', ')
          : '';
        const glowS = it.accent ? `0 0 18px ${alpha(L.accent, 0.55)}, 0 0 48px ${alpha(L.accent, 0.3)}` : '';
        return (
          <div key={i} style={{
            position: 'absolute', left: p.sx, top: p.sy, whiteSpace: 'nowrap', lineHeight: 1,
            transform: `translate(-50%,-50%) scale(${p.s.toFixed(4)}) rotate(${it.rz + (roll * 180) / Math.PI}deg)`,
            fontFamily: it.serif ? SERIF : FONT.sans, fontStyle: it.serif ? 'italic' : undefined,
            fontWeight: it.serif ? 500 : 700, fontSize: it.size, letterSpacing: it.serif ? '-0.01em' : '-0.03em',
            color: it.color, opacity: op,
            textShadow: [glowS, trail].filter(Boolean).join(', ') || undefined,
            filter: blur > 0.05 ? `blur(${(blur / Math.max(0.6, p.s)).toFixed(2)}px)` : undefined,
          }}>
            {it.text}
          </div>
        );
      })}

      {/* Wordmark tiền cảnh: tĩnh (vòng lặp liền mạch), một lớp màn tối xuyên tâm rất nhạt tách nó khỏi đường hầm */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{
          position: 'absolute', left: CX - 760, top: CY - 260, width: 1520, height: 520, borderRadius: '50%',
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('#04060d', 0.7)} 0%, ${alpha('#04060d', 0.38)} 45%, ${alpha('#04060d', 0)} 72%)`,
        }} />
        <div style={{ position: 'relative', textAlign: 'center' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18,
            fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.3em', color: L.accent, marginBottom: 30,
          }}>
            <BrandMark size={42} tone="dark" />
            <span>{BRAND.name}</span>
          </div>
          <div style={{
            fontFamily: FONT.sans, fontSize: 112, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1, color: L.ink,
            textShadow: `0 4px 40px ${alpha('#000', 0.6)}`,
          }}>
            {PITCH.en.motto}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
