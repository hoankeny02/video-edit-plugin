// neon-triple-marquee — recap chữ chạy neon ba hàng ngược chiều (thủ pháp của clickup-30 61–64.5s)
//
// Thiết kế lại lần 2 (tường biển hiệu ban đêm · quay xiên + phản chiếu mặt đất ướt):
// - look = custom “neon”: tường gạch đen xanh + ống đèn ba màu (xanh băng / đỏ tươi / hổ phách đèn natri). Không còn là chữ viền màu trải phẳng,
//   mà là một bức tường biển hiệu neon thật: vị trí máy quay xiên (mặt tường rotateY −17°→−9° lắc gần cực chậm, phối cảnh cho dòng chữ có chiều sâu),
//   dưới tường là một mặt đất ướt, hàng đang sáng đổ xuống đất bóng phản chiếu và vũng ánh sáng màu.
// - Ống đèn ba lớp: ống thuỷ tinh trạng thái tối (cùng màu, sáng thấp, luôn sáng — cấu trúc ba hàng luôn có) → thân ống màu khi có điện + hai lớp quầng sáng → lõi gần trắng nóng;
//   ánh sáng của hàng đang sáng đồng thời tràn lên tường gạch phía sau (mạch vữa được chiếu ra), đây là “đèn ở trên tường” chứ không phải “chữ ở trên màn hình”.
// - Font đổi sang chữ đậm hẹp (Avenir Next Condensed Heavy), ba từ liền FRAME / CRAFT / SHIP (của brand mẫu:
//   “khung hình → khắc cảnh quay → giao phim”, lấy từ câu ngắn thương hiệu Frame motion. Craft the shot., dùng cho recap);
//   khoảng cách từ xếp theo bề rộng đo thực bằng canvas, dấu phân cách dùng hình thoi rỗng ◇.
// - Luân phiên: chu kỳ 42f, lệch pha 14f, một sáng hai tối; mỗi lần bật sáng trước hết đánh 2 frame chớp đánh lửa (khởi sáng của neon thật), rồi đường bao cosine mềm.
//   Lúc mở đầu ba hàng lần lượt chớp đánh lửa lên điện lúc 0/5/10f; đoạn cuối từ 124f trở đi từ trên xuống từng hàng “cắt điện” (chớp hai lần rồi tắt),
//   rơi xuống poster tắt đèn chỉ còn ống thuỷ tinh trạng thái tối (tường vẫn thấy), không mờ tới đen chết.
//
// Bảng thời gian (30fps, tổng 150f):
//   0–18     lên điện: ba hàng lần lượt chớp đánh lửa (bắt đầu 0/5/10f), ống thuỷ tinh trạng thái tối sáng lên
//   18–124   luân phiên: chu kỳ 42f, lệch pha 14f, hàng chẵn lẻ cuộn ngược chiều đều (marquee được miễn linear)
//   124–142  cắt điện: từ trên xuống mỗi hàng so le 6f chớp hai lần rồi tắt
//   142–150  hold tắt đèn: ống trạng thái tối + ánh sáng dư trên tường
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, Grain, Vignette, ramp, mix } from '../../_fixtures/Polish';
import { alpha } from '../../_fixtures/Look';

export const NEON_TRIPLE_MARQUEE_DURATION = 150;

const FONT = '"Avenir Next Condensed", "DIN Condensed", "Arial Narrow", Impact, sans-serif';
const WEIGHT = 800;
const SIZE = 286;
const GAP = SIZE * 0.36;
const PLANE_W = 2900; // bề rộng mặt tường (lúc quay xiên phối cảnh hai bên không lộ mép)
const FLOOR_Y = 900; // chân tường / đường mặt đất (toạ độ mặt tường)
const ROW_Y = [28, 318, 608];

const WALL = '#0a0b14';
// Kết cấu tường gạch: hai hàng gạch xen kẽ mạch (ô nhỏ SVG lát), mạch vữa rất nhạt — được ánh đèn chiếu tới mới thấy
const BRICK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='120'>" +
  "<rect width='300' height='120' fill='none'/>" +
  "<g stroke='rgba(255,255,255,0.04)' stroke-width='3'>" +
  "<line x1='0' y1='1.5' x2='300' y2='1.5'/><line x1='0' y1='61.5' x2='300' y2='61.5'/>" +
  "<line x1='1.5' y1='0' x2='1.5' y2='60'/><line x1='151.5' y1='0' x2='151.5' y2='60'/>" +
  "<line x1='76.5' y1='60' x2='76.5' y2='120'/><line x1='226.5' y1='60' x2='226.5' y2='120'/></g></svg>",
)}")`;

// Bề rộng chữ đo thực (cùng font cùng cỡ, tất định); không có DOM thì lùi về ước lượng bề rộng
const widthCache = new Map<string, number>();
const measure = (text: string) => {
  const hit = widthCache.get(text);
  if (hit !== undefined) return hit;
  let w = text.length * SIZE * 0.6;
  if (typeof document !== 'undefined') {
    const ctx = document.createElement('canvas').getContext('2d');
    if (ctx) {
      ctx.font = `${WEIGHT} ${SIZE}px ${FONT}`;
      w = ctx.measureText(text).width + text.length * SIZE * 0.02; // letterSpacing 0.02em
    }
  }
  widthCache.set(text, w);
  return w;
};

type Row = { word: string; color: string; core: string; dir: 1 | -1; speed: number };
const ROWS: Row[] = [
  { word: 'FRAME', color: '#38d9ff', core: '#e9fbff', dir: 1, speed: 9 },
  { word: 'CRAFT', color: '#ff3d9a', core: '#ffe6f3', dir: -1, speed: 11 },
  { word: 'SHIP', color: '#ffae34', core: '#fff3dc', dir: 1, speed: 9 },
];

// Chuỗi chớp đánh lửa (tất định): cổng 0/1, sau 6 frame luôn là 1
const IGNITE = [0, 1, 0.15, 0, 0.9, 0.6];
const ignite = (f: number, at: number) => {
  const k = Math.floor(f - at);
  if (k < 0) return 0;
  return k < IGNITE.length ? IGNITE[k] : 1;
};
// Chuỗi cắt điện: chớp hai lần rồi tắt
const KILL = [1, 0.2, 0.85, 0.1, 0.5, 0];
const kill = (f: number, at: number) => {
  const k = Math.floor(f - at);
  if (k < 0) return 1;
  return k < KILL.length ? KILL[k] : 0;
};

const PERIOD = 42;
const SLOT = PERIOD / 3; // mỗi hàng 14f
// Độ sáng luân phiên: mỗi hàng sáng lên trong khe 14f của chính nó — 2 frame đầu chớp khởi sáng, 3f lên đầy, bình nguyên, 4f cuối ease-in tắt và với hàng kế
// chồng 2f bàn giao (bất cứ lúc nào luôn có một hàng đang sáng, “một sáng hai tối” không xuất hiện nhịp trống tối hoàn toàn)
const pulse = (f: number, i: number) => {
  if (f < 18) return 0;
  const ph = ((((f - 18) - i * SLOT) % PERIOD) + PERIOD) % PERIOD;
  const len = SLOT + 2;
  if (ph >= len) return 0;
  const fl = ph < 1 ? 0.6 : ph < 2 ? 0.25 : 1; // khởi sáng
  const up = ramp(ph, 1, 3, EASE.out);
  const down = 1 - ramp(ph, len - 5, 5, EASE.exit);
  return Math.max(up * down, 0) * fl;
};

const MarqueeRow: React.FC<{ row: Row; f: number; y: number; lit: number; glass: number; cheap?: boolean }> = ({ row, f, y, lit, glass, cheap }) => {
  const wordW = measure(row.word);
  const dotW = SIZE * 0.42;
  const unitW = wordW + GAP + dotW + GAP;
  const copies = Math.ceil(PLANE_W / unitW) + 3;
  const raw = (f * row.speed) % unitW;
  const offset = row.dir === 1 ? -unitW * 1.5 + raw : -unitW * 0.5 - raw;
  const base: React.CSSProperties = {
    position: 'absolute', top: y, left: 0, width: PLANE_W, height: SIZE * 1.05,
    transform: `translateX(${offset.toFixed(2)}px)`,
    fontFamily: FONT, fontWeight: WEIGHT, fontSize: SIZE, letterSpacing: '0.02em', lineHeight: 1, color: 'transparent',
  };
  // Dấu phân cách: hình thoi rỗng (màu viền / độ dày giống ống đèn cùng lớp, bản thân chữ chỉ viền không tô)
  const text = (sep: string, bw: number) => Array.from({ length: copies }).map((_, i) => (
    <span key={i} style={{ position: 'absolute', left: i * unitW, top: 0, whiteSpace: 'nowrap' }}>
      {row.word}
      <span style={{
        position: 'absolute', left: wordW + GAP + dotW * 0.2, top: SIZE * 0.34, width: dotW * 0.6, height: dotW * 0.6,
        transform: 'rotate(45deg)', boxSizing: 'border-box', border: `${bw.toFixed(2)}px solid ${sep}`, borderRadius: 6,
      }} />
    </span>
  ));
  const tube = 6 + lit * 4;
  const core = 2 + lit * 1.8;
  return (
    <>
      {/* Ống thuỷ tinh trạng thái tối: cùng màu sáng thấp, cấu trúc ba hàng luôn có */}
      <div style={{ ...base, WebkitTextStroke: `6px ${alpha(row.color, 0.3 * glass)}` }}>{text(alpha(row.color, 0.3 * glass), 6)}</div>
      {lit > 0.02 && (
        <>
          {/* Thân ống có điện + hai lớp quầng sáng */}
          <div style={{
            ...base, WebkitTextStroke: `${tube.toFixed(2)}px ${row.color}`, opacity: Math.min(1, lit * 1.1),
            filter: cheap ? undefined : `drop-shadow(0 0 ${(3 + lit * 6).toFixed(1)}px ${row.color}) drop-shadow(0 0 ${(14 + lit * 22).toFixed(1)}px ${row.color}) drop-shadow(0 0 ${(40 + lit * 50).toFixed(1)}px ${alpha(row.color, 0.9)})`,
          }}>{text(row.color, tube)}</div>
          {/* Lõi nóng: đường mảnh gần trắng, chỉ sáng khi có điện — mấu chốt giữa “neon” và “viền màu” */}
          <div style={{ ...base, WebkitTextStroke: `${core.toFixed(2)}px ${row.core}`, opacity: Math.min(1, lit * 1.3), filter: cheap ? undefined : `drop-shadow(0 0 2px ${alpha(row.core, 0.9)})` }}>
            {text(row.core, core)}
          </div>
        </>
      )}
    </>
  );
};

export const NeonTripleMarquee: React.FC = () => {
  const f = useCurrentFrame();

  // Cấp điện mỗi hàng: lên điện chớp đánh lửa × cắt điện
  const power = ROWS.map((_, i) => ignite(f, i * 5) * kill(f, 124 + i * 6));
  // Thuỷ tinh trạng thái tối: sau khi lên điện luôn sáng, sau khi cắt điện vẫn giữ 0.6 (poster tắt đèn: ống thấy được)
  const glass = ROWS.map((_, i) => Math.max(ignite(f, i * 5), f >= 124 ? 1 : 0) * (1 - 0.25 * ramp(f, 124 + i * 6 + 4, 8, EASE.out)));
  // Độ sáng: lúc mở đầu lên điện cả hàng chớp sáng một cái (0.7) → luân phiên
  const lit = ROWS.map((_, i) => {
    const boot = f < 18 ? 0.7 * ignite(f, i * 5) * (1 - ramp(f, 12, 6, EASE.out)) : 0;
    const killFlash = f >= 124 ? 0.55 * kill(f, 124 + i * 6) * (f < 124 + i * 6 ? 0 : 1) : 0;
    return Math.max(boot, pulse(f, i) * power[i], killFlash);
  });

  // Vị trí máy: mặt tường quay xiên, rotateY −17° → −9° lắc gần cực chậm (smooth), cả khối đẩy nhẹ
  const cam = ramp(f, 0, 150, EASE.smooth);
  const rotY = mix(-17, -9, cam);
  const scale = mix(1.0, 1.05, cam);

  return (
    <AbsoluteFill style={{ background: '#05050a', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 45%' }}>
        <div style={{
          position: 'absolute', left: (1920 - PLANE_W) / 2, top: 40, width: PLANE_W, height: 1200,
          transform: `rotateY(${rotY.toFixed(3)}deg) scale(${scale.toFixed(4)})`, transformOrigin: '50% 40%',
        }}>
          {/* Tường gạch: màu nền + mạch vữa rất nhạt (được ánh đèn chiếu tới mới thấy) */}
          <div style={{
            position: 'absolute', left: 0, top: -40, width: PLANE_W, height: FLOOR_Y + 40, background: WALL,
            backgroundImage: BRICK, backgroundSize: '300px 120px',
          }} />
          {/* Ánh sáng tràn lên tường: sau mỗi hàng một dải sáng mềm cùng màu, thở theo độ sáng (screen chồng lên tường gạch) */}
          {ROWS.map((r, i) => (
            <div key={`spill${i}`} style={{
              position: 'absolute', left: 0, right: 0, top: ROW_Y[i] - 200, height: SIZE + 400, mixBlendMode: 'screen',
              background: `radial-gradient(ellipse 50% 44% at 50% 50%, ${alpha(r.color, 0.6)} 0%, ${alpha(r.color, 0.12)} 45%, ${alpha(r.color, 0)} 72%)`,
              opacity: 0.05 * glass[i] + lit[i] * 0.55,
            }} />
          ))}
          {ROWS.map((r, i) => (
            <MarqueeRow key={r.word} row={r} f={f} y={ROW_Y[i]} lit={lit[i]} glass={glass[i]} />
          ))}
          {/* Mặt đất ướt: dưới chân tường một mặt phản chiếu tối màu, bóng phản chiếu chỉ lấy hàng dưới cùng (lật, làm mờ, mờ dần) */}
          <div style={{ position: 'absolute', left: 0, top: FLOOR_Y, width: PLANE_W, height: 300, background: 'linear-gradient(180deg, #08080e 0%, #040407 100%)' }} />
          <div style={{
            position: 'absolute', left: 0, top: FLOOR_Y, width: PLANE_W, height: 300, overflow: 'hidden',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)',
            filter: 'blur(3px)',
          }}>
            {/* Gương: điểm ở y_w trên tường được ánh xạ xuống dưới mặt đất (FLOOR_Y − y_w); lớp trong cao 600, lật quanh tâm chính nó → hàng đặt ở y_w − 300 */}
            <div style={{ position: 'absolute', left: 0, top: 0, width: PLANE_W, height: 600, transform: 'scaleY(-1)', transformOrigin: '50% 50%' }}>
              <MarqueeRow row={ROWS[2]} f={f} y={ROW_Y[2] - 300} lit={lit[2]} glass={glass[2]} cheap />
            </div>
          </div>
          {/* Vũng ánh sáng màu trên mặt đất: ánh sáng mỗi hàng rơi xuống đất (hàng xa yếu hơn) */}
          {ROWS.map((r, i) => (
            <div key={`pool${i}`} style={{
              position: 'absolute', left: 0, right: 0, top: FLOOR_Y - 40, height: 220, mixBlendMode: 'screen',
              background: `radial-gradient(ellipse 46% 40% at 50% 30%, ${alpha(r.color, 0.55)} 0%, ${alpha(r.color, 0)} 70%)`,
              opacity: lit[i] * [0.18, 0.28, 0.5][i],
            }} />
          ))}
          {/* Mối nối chân tường: một đường highlight sợi tóc, ngăn tường và đất */}
          <div style={{ position: 'absolute', left: 0, top: FLOOR_Y, width: PLANE_W, height: 2, background: 'rgba(255,255,255,0.06)' }} />
        </div>
      </div>
      <Vignette strength={0.62} inner={0.36} color="#020205" />
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};
