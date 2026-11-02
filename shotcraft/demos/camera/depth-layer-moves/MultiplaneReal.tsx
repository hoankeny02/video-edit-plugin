// multiplane parallax (thiết kế lại lần hai) — trang thật được tách 3 lớp độ sâu rồi trượt ngang: cùng một đường drive dịch chuyển nhân với hệ số từng lớp
// (xa 0.35x / giữa 0.7x / gần 1.4x), gradient tốc độ biến một cú trượt ngang thành cảm giác "lướt qua trong không gian".
//
// Quyết định thiết kế
// - look: sand (be + đất nung, ấm, cảm giác giấy). Trang projects thật vốn có màu giấy trắng ấm, hợp tự nhiên với sand —
//   cảnh quay này là một nhóm tĩnh vật sản phẩm trên mặt bàn ánh sáng ấm được camera ray trượt qua, chứ không phải trang web đang pan.
// - Ba lớp đều có đủ điểm neo độ sâu:
//   hậu cảnh: ảnh chụp cả trang thu nhỏ một bậc, mất nét 5px, giảm bão hoà, sương mỏng ấm đậm trên nhạt dưới (lùi thành môi trường);
//   trung cảnh: 10 thẻ dự án thật (440px, lớp đọc chính, tuyệt đối sắc nét, hai lớp bóng mềm ấm đổ xuống "mặt bàn");
//   tiền cảnh: 5 viên nhãn đất nung / mực được phóng to (lấy từ nhãn thật trên thẻ) lướt qua ống kính, mờ theo độ sâu trường ảnh + vệt kéo ngang theo tốc độ.
// - Chữ cố định trên khung hình (lớp 0x): tiêu đề nhỏ phía trên bên trái (biểu tượng + tên brand mẫu) + tiêu đề 120px "Your page, in depth." + câu phụ, là điểm tham chiếu tĩnh của cả video —
//   chữ đứng yên, thế giới chuyển động, parallax lại càng dễ đọc.
// - Thanh trượt có điểm cuối: khi drive hạ xuống thì card4 vừa đúng dừng ở giữa khung hình, rồi nổi lên (elevation 6→26, 1.035x) + viền đất nung +
//   nhãn góc "In focus", frame cuối là một poster hoàn chỉnh.
//
// Bảng thời gian (30fps, 165f)
//   0–6     mở đầu: ba lớp đã có trong khung, tiêu đề bắt đầu nhô lên từng từ (frame 1 không phải khung trống)
//   6–136   thanh trượt 130f: in-out bất đối xứng (khởi động mềm, giữa đều, hạ rất mềm), tổng dịch chuyển trung cảnh 1020px
//   4–40    tiêu đề: giãn chữ tiêu đề nhỏ siết lại (4) → tiêu đề nhô lên từng từ (8) → câu phụ (26)
//   122–144 nhân vật chính nổi lên: card4 nâng lên + viền + nhãn góc (đường out, trễ hơn lúc vị trí hội tụ ~8f)
//   144–164 hold 20f: hậu cảnh trôi rất chậm 4px, khung hình vẫn sống
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import layout from '../../_textures/live-layout.json';
import { EASE, SpeedBlur, bezier, mix, ramp, softShadow, velocity } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const MULTIPLANE_DUR = 165;

const L = LOOKS.sand;
const CARDS = layout.projects.cards;
const DRIVE_EASE = bezier(0.45, 0, 0.18, 1);
const HERO = 3; // card4
const MID_W = 440;
const GAP = 500; // bước cách giữa các thẻ trung cảnh
const ROW_X = 260; // mép trái của thẻ số 0 (toạ độ lớp trung cảnh)
const ROW_Y = 410;
// Tổng drive: khi trung cảnh (0.7x) hạ xuống thì tâm card4 đúng ở tâm màn hình
const MID_END = 960 - (ROW_X + HERO * GAP + MID_W / 2);
const DRIVE = -MID_END / 0.7;
const driveAt = (f: number) => DRIVE * ramp(f, 6, 130, DRIVE_EASE) + 4 * ramp(f, 136, 29, EASE.smooth);

// Viên nhãn tiền cảnh: nhãn lấy từ tag thật trên thẻ; x là toạ độ lớp tiền cảnh, y là toạ độ màn hình.
// Khi hạ xuống (dịch chuyển tiền cảnh −2040) chỉ còn hai viên EdgeAI / ASR đè ở mép dưới khung hình làm khung viền tiền cảnh, các viên còn lại đã trượt ra ngoài
const PILLS = [
  { t: 'Calibration', x: 1200, y: 880, tone: 'accent' },
  { t: 'Routing', x: 1640, y: 296, tone: 'ink' },
  { t: 'EdgeAI', x: 2600, y: 905, tone: 'paper' },
  { t: 'Benchmark', x: 4300, y: 300, tone: 'ink' },
  { t: 'ASR', x: 3720, y: 860, tone: 'accent' },
] as const;

export const MultiplaneReal: React.FC = () => {
  const frame = useCurrentFrame();
  const drive = driveAt(frame);
  const vFg = -1.4 * velocity(driveAt, frame); // tốc độ màn hình của tiền cảnh (px/frame)
  const lift = ramp(frame, 122, 22, EASE.out);
  const ring = ramp(frame, 128, 16, EASE.snappy);
  const kick = ramp(frame, 4, 20, EASE.snappy);
  const sub = ramp(frame, 26, 18, EASE.out);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.0 }} fill={{ x: 0.85, y: 1 }} grain={0.06}>
        {/* hậu cảnh 0.35x: thu nhỏ cả trang một bậc, mất nét, giảm bão hoà (khoảng trắng của trang cùng màu với nền, trượt ngang không lộ biên) */}
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${(-drive * 0.35).toFixed(2)}px)`, filter: 'blur(5px) saturate(0.7)', opacity: 0.75 }}>
          <Img src={staticFile('textures/live/projects-full.png')} style={{ position: 'absolute', left: -40, top: -170, width: 2100 }} />
        </div>
        {/* phối cảnh khí quyển: một lớp sương mỏng ấm phía trên hậu cảnh, phần trên đậm hơn */}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${alpha(L.bg[0], 0.82)} 0%, ${alpha(L.bg[1], 0.62)} 50%, ${alpha(L.bg[2], 0.55)} 100%)` }} />
        {/* mặt bàn: mặt đỡ bóng đổ của thẻ trung cảnh, một đường ánh sáng chân trời rất nhạt */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: ROW_Y + 330, height: 340, background: `linear-gradient(180deg, ${alpha(L.shadow, 0)}, ${alpha(L.shadow, 0.06)} 40%, ${alpha(L.shadow, 0.02)})` }} />
      </Stage>

      {/* trung cảnh 0.7x: nhóm thẻ thật xếp ngang (lớp đọc chính, không blur) */}
      <div style={{ position: 'absolute', left: 0, top: ROW_Y, transform: `translateX(${(-drive * 0.7).toFixed(2)}px)` }}>
        {CARDS.map((c, k) => {
          const hero = k === HERO;
          const h = (MID_W * c.h) / c.w;
          const e = hero ? mix(6, 26, lift) : 6;
          return (
            <div key={c.file} style={{
              position: 'absolute', left: ROW_X + k * GAP, top: (312 - c.h) * (MID_W / c.w) * 0.5, width: MID_W, height: h, borderRadius: 12, overflow: 'hidden',
              transform: hero ? `translateY(${(-14 * lift).toFixed(2)}px) scale(${(1 + 0.035 * lift).toFixed(4)})` : undefined,
              boxShadow: `0 0 0 ${hero ? (2.5 * ring).toFixed(2) : 0}px ${alpha(L.accent, 0.9)}, ${softShadow(e, { color: L.shadow, strength: 1.2 })}`,
            }}>
              <Img src={staticFile(`textures/live/${hero ? 'card4-hires.png' : c.file}`)} style={{ width: '100%', height: '100%' }} />
            </div>
          );
        })}
        {/* nhãn góc của nhân vật chính: sau khi nổi lên thì rơi xuống từ mép trên thẻ */}
        <div style={{
          position: 'absolute', left: ROW_X + HERO * GAP + 2, top: -64, height: 44, padding: '0 18px', borderRadius: 22, display: 'flex', alignItems: 'center', gap: 10,
          background: L.accent, color: L.onAccent, ...type(22, 700, { caps: true }), letterSpacing: '0.14em', whiteSpace: 'nowrap',
          opacity: ring, transform: `translateY(${((1 - ring) * 14 - 14 * lift).toFixed(2)}px)`,
          boxShadow: softShadow(8, { color: L.shadow }),
        }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: L.onAccent }} />
          In focus
        </div>
      </div>

      {/* tiền cảnh 1.4x: viên nhãn phóng to lướt qua ống kính (mờ theo độ sâu trường ảnh, bóng đổ đậm và xa hơn), chỉ ở đoạn nhanh mới có vệt kéo ngang */}
      <SpeedBlur vx={vFg} amount={0.2} max={10}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(-drive * 1.4).toFixed(2)}px)` }}>
          {PILLS.map((p) => {
            const bg = p.tone === 'accent' ? L.accent : p.tone === 'ink' ? L.ink : L.surface;
            const fg = p.tone === 'paper' ? L.ink : L.onAccent;
            return (
              <div key={p.t} style={{
                position: 'absolute', left: p.x, top: p.y, height: 128, padding: '0 56px', borderRadius: 64, display: 'flex', alignItems: 'center',
                background: bg, color: fg, ...type(60, 650), filter: 'blur(7px)', opacity: 0.92,
                boxShadow: `0 40px 70px -10px ${alpha(L.shadow, 0.35)}`,
              }}>{p.t}</div>
            );
          })}
        </div>
      </SpeedBlur>

      {/* lớp 0x: tiêu đề cố định trên khung hình */}
      <div style={{ position: 'absolute', left: 120, top: 96 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...type(22, 700, { caps: true }), letterSpacing: `${mix(0.5, 0.18, kick).toFixed(3)}em`, color: L.accent, opacity: kick }}>
          <BrandMark size={34} tone="light" />
          <span style={{ textTransform: 'none', fontFamily: BRAND.font, fontSize: 26, fontWeight: 700, letterSpacing: '0.03em', color: L.ink }}>{BRAND.name}</span>
          <span style={{ width: 28, height: 2, background: L.accent }} />
          2.5D camera moves
        </div>
        <div style={{ marginTop: 18, ...type(120, 760), color: L.ink }}>
          <TextReveal text="Your page, in depth." by="word" variant="rise" start={8} each={20} gap={4} />
        </div>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 196, width: 520, textAlign: 'right', ...type(34, 450), lineHeight: 1.35, color: L.ink2, opacity: sub, transform: `translateY(${((1 - sub) * 14).toFixed(1)}px)` }}>
        Screenshots, split into layers and flown in 2.5D.
      </div>
    </AbsoluteFill>
  );
};
