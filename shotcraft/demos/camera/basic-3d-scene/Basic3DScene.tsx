// basic-3d-scene — bước không gian kiểu impress.js (thiết kế lại lần hai)
// Thủ pháp không đổi: các thẻ rải trong không gian 3D (mỗi thẻ có x·y·z + xoay + tỉ lệ), camera lấy nghịch đảo tư thế của mỗi trạm để lần lượt bay căn chỉnh,
// trạm cuối kéo xa thành tổng quan OVERVIEW. Công thức cốt lõi camera = stepTransform.inverse().
//
// Quyết định thiết kế
// - look: graphite (nền tối gần đơn sắc, trắng làm màu nhấn, vàng champagne chỉ để điểm xuyết) — như câu chuyện không gian "ba chương" trong buổi ra mắt.
//   Sản phẩm là brand mẫu, ba trạm = ba chương tách từ câu ngắn của thương hiệu: Frame / Craft / Ship,
//   trạm tổng quan là màn kết thương hiệu "Craft the shot." (biểu tượng + wordmark làm tiêu đề nhỏ).
// - Thẻ là poster thiết kế cho cảnh quay chứ không phải UI nhỏ: dàn bản gốc 1:1 1240×700 (khi căn vị trí thì trên màn hình là pixel gốc,
//   không qua phóng to DesignStage, chữ không nhoè), tiêu đề 150px + chú thích 44px + số chương cỡ lớn nét mảnh 420px (bị mép thẻ cắt mất, cảm giác biên tập).
// - Cảm giác không gian: trong thế giới rải 70 hạt bụi 3D thật (mỗi hạt có z, khi camera bay/xoay có thị sai thật); thẻ không phải thẻ hiện tại thì mất nét tối đi theo "khoảng cách trạm";
//   giữa đoạn bay camera kéo xa thêm ~30% (hop) để khán giả thấy "còn những thẻ khác trong không gian", rồi đẩy gần vào vị trí.
// - Khi dừng ở mỗi trạm, ở đáy thẻ một đường tiến độ vàng chạy đầy (như đồng hồ bấm giờ slide), đoạn dừng không phải frame chết; trước khi vào vị trí 8f tiêu đề từng từ nhô lên từ dưới vạch,
//   mỗi thẻ chỉ hé lộ một lần, sau đó trong tổng quan giữ trạng thái đã đọc.
// - Motion blur: đoạn bay làm lấy mẫu theo thời gian (màn trập 0.5f, 3–8 subframe thích ứng theo dịch chuyển camera), đoạn dừng không tốn chi phí.
//
// Bảng thời gian (30fps, 225f = 7.5s)
//   0–36    trạm 1 Capture: camera từ khoảng cách 1.06 lần đẩy chậm vào vị trí (snappy 30f); từ 2f tiêu đề nhô lên từng từ; đường tiến độ chạy đầy
//   36–64   bay 1→2 (28f): dịch sang phải + thế giới xoay trái 38°, giữa đường hop kéo xa 30%
//   64–96   trạm 2 Connect dừng 32f
//   96–128  bay 2→3 (32f): khung hình nằm nghiêng 90° được xoay thẳng — đoạn dài nhất, khán giả phải hiểu được "thế giới đang xoay"
//   128–158 trạm 3 Ship dừng 30f
//   158–190 bay 3→tổng quan (32f): camera kéo xa 1/2.7, ba thẻ và màn kết thương hiệu cùng khung
//   184–212 màn kết: tiêu đề nhỏ giãn chữ siết lại → "Craft the shot." nhô lên từng từ → câu phụ hiện dần
//   206–224 hold: đẩy gần rất chậm 1.5%, frame cuối là một poster hoàn chỉnh
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, SERIF, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const BASIC_3D_SCENE_DURATION = 225; // 7.5s @30fps

const L = LOOKS.graphite;
const GOLD = L.accent2;
const CW = 1240; // kích thước gốc của thẻ (khi căn vị trí thì màn hình 1:1)
const CH = 700;
const PERSP = 2600;

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
// Mỗi trạm: pose của chính thẻ (camera lấy nghịch đảo). Trạm 2 thế giới xoay trái 38°, trạm 3 khung hình nằm nghiêng 90°, tổng quan s=2.7 kéo xa
const POSES: Pose[] = [
  { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 },
  { x: 1690, y: -260, z: -650, rx: 0, ry: -38, rz: 0, s: 1 },
  { x: 2590, y: 830, z: -850, rx: 0, ry: 0, rz: 90, s: 1 },
  { x: 594, y: 480, z: -400, rx: 0, ry: 0, rz: 0, s: 2.7 },
];
const CHAPTERS = [
  { no: '01', kicker: 'Frame', title: 'Frame.', body: 'Real page captures, staged for the camera.' },
  { no: '02', kicker: 'Craft', title: 'Craft.', body: 'Shot recipe cards turn moves into code.' },
  { no: '03', kicker: 'Ship', title: 'Ship.', body: 'One prompt to a finished promo.' },
];

// Bảng thời gian bay (frame): [bắt đầu, kết thúc]
const FLIGHTS: [number, number][] = [[36, 64], [96, 128], [158, 190]];
const ARRIVE = [0, 64, 128, 190]; // frame vào vị trí của mỗi trạm (trạm 0 có mặt ngay từ mở đầu)
const HOLD_END = [36, 96, 158, 225];
const FLY_EASE = bezier(0.62, 0, 0.16, 1); // in-out bất đối xứng khởi động vững, hạ rất mềm
const HOP = 0.3; // tỉ lệ kéo xa thêm giữa đường bay giữa các trạm

// Tư thế camera (hàm thuần của frame, có thể lấy frame lẻ: dùng cho lấy mẫu subframe của motion blur)
const camAt = (f: number) => {
  const cam: Pose = { ...POSES[0] };
  // mở đầu: từ khoảng cách 1.06 lần đẩy chậm vào vị trí (không phải khởi đầu bằng frame chết)
  cam.s = mix(1.06, 1, ramp(f, 0, 30, EASE.snappy));
  let af = 0; // tiến độ bay cộng dồn (0..3, số lẻ = đang giữa đường)
  let hop = 0;
  FLIGHTS.forEach(([a, b], i) => {
    const u = ramp(f, a, b - a, FLY_EASE);
    af += u;
    const p = POSES[i + 1];
    (Object.keys(cam) as (keyof Pose)[]).forEach((k) => {
      cam[k] = mix(cam[k], p[k], u);
    });
    if (i < 2 && u > 0 && u < 1) hop = HOP * Math.sin(Math.PI * u);
  });
  cam.s *= 1 + hop;
  // đoạn dừng đẩy gần rất chậm 1.5%: sau khi vào vị trí từ từ ăn vào, khi đoạn bay kế tiếp khởi động thì khôi phục theo cùng đường cong (khung hình sống mà không lắc)
  let creep = 0;
  for (let i = 0; i < 3; i++) {
    creep += ramp(f, ARRIVE[i] + 4, HOLD_END[i] - ARRIVE[i], EASE.smooth) * (1 - ramp(f, FLIGHTS[i][0], 14, EASE.smooth));
  }
  cam.s *= 1 - 0.015 * creep;
  // sau khi tổng quan dừng đẩy gần rất chậm 1.5% (đoạn hold sống, không lắc)
  cam.s *= 1 - 0.015 * ramp(f, 196, 29, EASE.smooth);
  return { cam, af };
};

const camTransform = (c: Pose) =>
  `scale(${(1 / c.s).toFixed(5)}) rotateZ(${(-c.rz).toFixed(4)}deg) rotateY(${(-c.ry).toFixed(4)}deg) rotateX(${(-c.rx).toFixed(4)}deg) translate3d(${(-c.x).toFixed(3)}px,${(-c.y).toFixed(3)}px,${(-c.z).toFixed(3)}px)`;
const poseTransform = (p: Pose) =>
  `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`;

const hash = (n: number) => {
  const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
  return x - Math.floor(x);
};
// Bụi 3D thật trong thế giới: vị trí cố định theo toạ độ thế giới, toàn bộ thị sai đến từ camera
const MOTES = Array.from({ length: 70 }, (_, i) => ({
  x: -2600 + hash(i * 3.1) * 6800,
  y: -2000 + hash(i * 5.7 + 1) * 4800,
  z: -3200 + hash(i * 7.3 + 2) * 3600,
  r: 3 + hash(i * 11.9 + 3) * 7,
  a: 0.25 + hash(i * 13.1 + 4) * 0.55,
}));

// ───────── Thẻ chương ─────────
const ChapterCard: React.FC<{ i: number; frame: number; focus: number }> = ({ i, frame, focus }) => {
  const c = CHAPTERS[i];
  const arrive = ARRIVE[i];
  const reveal = arrive - (i === 0 ? -2 : 8); // tiêu đề bắt đầu nhô lên trước khi vào vị trí một nhịp
  const hold = ramp(frame, arrive, HOLD_END[i] - arrive, EASE.smooth); // đường tiến độ
  const numIn = ramp(frame, reveal - 4, 26, EASE.out);
  const bodyIn = ramp(frame, reveal + 8, 18, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '74px 84px', boxSizing: 'border-box', fontFamily: FONT.sans }}>
      {/* số chương cỡ lớn nét mảnh: bị mép phải thẻ cắt mất một đoạn (cảm giác biên tập), chỉ làm lớp texture */}
      <div style={{
        position: 'absolute', right: -36, bottom: -118, ...type(560, 200), letterSpacing: '-0.06em',
        color: 'transparent', backgroundImage: `linear-gradient(170deg, ${alpha('#ffffff', 0.16)} 10%, ${alpha('#ffffff', 0.02)} 70%)`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text',
        transform: `translateY(${((1 - numIn) * 60).toFixed(1)}px)`, opacity: numIn,
      }}>{c.no}</div>
      {/* tiêu đề nhỏ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...type(26, 600, { mono: true }), letterSpacing: '0.14em', color: L.ink3, textTransform: 'uppercase' }}>
        <span style={{ color: GOLD }}>{c.no}</span>
        <span style={{ width: 44, height: 1, background: alpha(GOLD, 0.6) }} />
        <span>Chapter · {c.kicker}</span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, textTransform: 'none', fontFamily: BRAND.font, fontSize: 28, fontWeight: 700, letterSpacing: '0.03em', color: L.ink2 }}>
          <BrandMark size={32} tone="dark" />{BRAND.name}
        </span>
      </div>
      {/* tiêu đề: từng từ nhô lên từ dưới vạch */}
      <div style={{ marginTop: 150, ...type(156, 760), color: L.ink }}>
        <TextReveal text={c.title} by="char" variant="rise" start={reveal} each={20} gap={1.8} />
      </div>
      <div style={{
        marginTop: 34, maxWidth: 820, ...type(44, 420), lineHeight: 1.3, color: L.ink2, textWrap: 'balance',
        opacity: bodyIn, transform: `translateY(${((1 - bodyIn) * 18).toFixed(1)}px)`,
      }}>{c.body}</div>
      {/* phía dưới: tiến độ ba đoạn chương, đoạn hiện tại màu vàng chạy đầy */}
      <div style={{ position: 'absolute', left: 84, right: 84, bottom: 70, display: 'flex', gap: 14 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ flex: 1, height: 3, borderRadius: 2, background: alpha('#ffffff', 0.1), overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${(k < i ? 1 : k === i ? hold : 0) * 100}%`,
              background: k === i ? `linear-gradient(90deg, ${alpha(GOLD, 0.7)}, ${GOLD})` : alpha('#ffffff', 0.45),
              boxShadow: k === i ? `0 0 ${10 * focus}px ${alpha(GOLD, 0.6)}` : undefined,
            }} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────── Màn kết tổng quan (treo trong thế giới ở trạm tổng quan: dàn bản phóng s lần, camera 1/s nhìn lại = màn hình 1:1) ─────────
const OverviewPlate: React.FC<{ frame: number }> = ({ frame }) => {
  const st = 184;
  const kick = ramp(frame, st, 22, EASE.snappy);
  const sub = ramp(frame, st + 20, 18, EASE.out);
  return (
    <div style={{ position: 'absolute', left: -960, top: -540, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 120, bottom: 128 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...type(24, 600, { mono: true }), letterSpacing: `${mix(0.6, 0.16, kick).toFixed(3)}em`, color: GOLD, opacity: kick, textTransform: 'uppercase' }}>
          <BrandMark size={40} tone="dark" />
          <span style={{ textTransform: 'none', fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, letterSpacing: '0.03em', color: L.ink }}>{BRAND.name}</span>
          <span>· Three chapters, one film</span>
        </div>
        <div style={{ marginTop: 26, ...type(150, 400, { serif: true }), letterSpacing: '-0.035em', color: L.ink }}>
          <TextReveal text="Craft the shot." by="word" variant="rise" start={st + 6} each={22} gap={5} />
        </div>
        <div style={{ marginTop: 22, ...type(38, 420), color: L.ink2, opacity: sub, transform: `translateY(${((1 - sub) * 14).toFixed(1)}px)` }}>
          Shot recipes for cinematic product films.
        </div>
      </div>
    </div>
  );
};

// Một thế giới hoàn chỉnh (cho trước frame, có thể là frame lẻ)
const World: React.FC<{ f: number; frame: number }> = ({ f, frame }) => {
  const { cam, af } = camAt(f);
  const over = ramp(f, FLIGHTS[2][0], FLIGHTS[2][1] - FLIGHTS[2][0], EASE.smooth);
  const plateOn = ramp(frame, 176, 16, EASE.out);
  return (
    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, transformStyle: 'preserve-3d', transform: camTransform(cam) }}>
      {MOTES.map((m, k) => (
        <div key={k} style={{
          position: 'absolute', left: -m.r, top: -m.r, width: m.r * 2, height: m.r * 2, borderRadius: '50%',
          transform: `translate3d(${m.x}px,${m.y}px,${m.z}px)`,
          background: `radial-gradient(circle, ${alpha('#f4efe4', m.a)} 0%, ${alpha('#f4efe4', 0)} 70%)`,
        }} />
      ))}
      {CHAPTERS.map((_, i) => {
        const p = POSES[i];
        // enter/exit: mất nét tối đi theo "khoảng cách trạm"; khi tổng quan tất cả trở về đọc được (nhưng hơi tối, nhường chính phụ cho màn kết)
        const d = Math.min(1, Math.abs(af - i));
        const focus = Math.max(1 - d, over * 0.85);
        const lift = (1 - d) * 18;
        return (
          <div key={i} style={{
            position: 'absolute', left: -CW / 2, top: -CH / 2, width: CW, height: CH, borderRadius: 34, overflow: 'hidden',
            transform: `${poseTransform(p)} translateZ(${lift.toFixed(2)}px)`,
            background: `radial-gradient(ellipse 80% 90% at 18% 0%, ${alpha('#ffffff', 0.07)} 0%, ${alpha('#ffffff', 0)} 60%), linear-gradient(165deg, #202226 0%, #16171a 55%, #111214 100%)`,
            border: `1.5px solid ${alpha('#ffffff', 0.08 + 0.08 * focus)}`,
            boxShadow: `inset 0 1.5px 0 ${alpha('#ffffff', 0.12)}, 0 30px 80px -10px rgba(0,0,0,0.7), 0 6px 18px rgba(0,0,0,0.5)`,
            opacity: 0.22 + 0.78 * focus,
            filter: focus < 0.985 ? `blur(${((1 - focus) * 7).toFixed(2)}px)` : undefined,
          }}>
            {/* đường đón sáng ở mép trên: giữa sáng hai đầu ẩn */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 2, background: `linear-gradient(90deg, transparent, ${alpha('#ffffff', 0.35 * (0.4 + 0.6 * focus))}, transparent)` }} />
            <ChapterCard i={i} frame={frame} focus={focus} />
          </div>
        );
      })}
      {/* màn kết tổng quan: ở tư thế trạm tổng quan (dàn bản phóng 2.7 lần), chỉ bắt đầu hiện ra ở đoạn bay cuối */}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: poseTransform(POSES[3]), opacity: plateOn }}>
        <OverviewPlate frame={frame} />
      </div>
    </div>
  );
};

// Lấy mẫu theo thời gian ở đoạn bay: trong 0.5 frame màn trập N subframe chồng từng lớp opacity 1/(i+1) = trung bình đều trọng số; N thích ứng theo dịch chuyển camera
const SHUTTER = 0.5;
const samplesAt = (f: number) => {
  const a = camAt(f).cam, b = camAt(f - SHUTTER).cam;
  const disp = Math.hypot(a.x - b.x, a.y - b.y) / a.s + Math.abs(a.z - b.z) * 0.4
    + (Math.abs(a.ry - b.ry) + Math.abs(a.rz - b.rz)) * 14 + Math.abs(Math.log(a.s / b.s)) * 1400;
  return Math.max(1, Math.min(8, Math.ceil(disp / 5)));
};

export const Basic3DScene: React.FC = () => {
  const frame = useCurrentFrame();
  const flying = FLIGHTS.some(([a, b]) => frame > a && frame < b);
  const n = flying ? samplesAt(frame) : 1;
  return (
    <AbsoluteFill style={{ background: L.bg[2] }}>
      <Stage look={L} keyLight={{ x: 0.5, y: -0.08 }} fill={{ x: 0.85, y: 1.05 }} breathe={0.6} intensity={0.55} />
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        {Array.from({ length: n }, (_, i) => (
          <AbsoluteFill key={i} style={{ perspective: `${PERSP}px`, opacity: 1 / (i + 1) }}>
            <World f={n > 1 ? frame - (SHUTTER * i) / (n - 1) : frame} frame={frame} />
          </AbsoluteFill>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
