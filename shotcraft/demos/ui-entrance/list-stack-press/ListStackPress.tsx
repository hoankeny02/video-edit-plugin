// list-stack-press — thẻ danh sách từ đáy bay lên chồng từng thẻ, mỗi thẻ hạ xuống ép nảy cả chồng, bộ đếm đồng bộ nhảy ô
// "Chồng có trọng lượng": mỗi thẻ mới đặt lên, cả chồng đã yên vị bị ép xuống rồi nảy lại — từ phản hồi vật lý đọc ra
// "đây là thứ thực sự tích lũy nên". Mã tham khảo tách từ template ScenePapers:
// nhịp chuẩn bị (bộ đếm sáng lên và thu nhẹ trước thẻ đầu 4–6f, dẫn mắt tới vùng chồng); 5 thẻ nhịp đều 12f
// nâng lên từ đáy 600px (xen kẽ nghiêng ±2° rồi phẳng lại + scale 1.06→1); khi thẻ sau tới thì cả chồng ép xuống
// 6px, nảy lại 8f (xung stackPress — nét quyết định cho cảm giác "có trọng lượng"); sau khi đặt xuống thanh highlight trễ 2–4f
// mọc ra; cuối cùng một vệt glaze quét qua cả chồng; bộ đếm DigitRoll trong không gian màn hình đặt một thẻ cuộn một ô.
// Máy quay nhìn thẳng (cảnh chồng/danh sách phải nhìn thẳng, Q6), máy quay đi xuống theo chồng.
// Lớp chất cảm (bản chỉnh):
// · Máy quay từ 5 đoạn keyframe (mỗi đoạn tự ease in-out, tốc độ về không ở keyframe) đổi thành một đường cong liên tục cấp từng frame cho PageCam2D
// · Thẻ bay thêm mờ chuyển động dọc theo tốc độ; bóng đổi thành hai lớp thay đổi theo độ cao so với mặt đất (bóng tiếp xúc + bóng môi trường)
// · Thanh highlight căn theo ảnh chụp đo thực vào đúng hàng tên dự án "liên quan đến dự án", multiply chồng dưới chữ (bút dạ quang), không còn che chính văn
// · glaze đổi thành quét qua sau khi thẻ cuối đặt xuống, và cắt vào trong góc bo của từng thẻ (Q4)
// · Chữ số của bộ đếm dùng rõ ràng sans-serif hệ thống + tabular-nums (trước đây rơi về serif mặc định của trình duyệt), khi cuộn có vệt mờ dọc
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { PageCam2D, CamKey2D } from '../../_fixtures/PageCam2D';
import { FONT, SpeedBlur, bezier, softShadow, velocity } from '../../_fixtures/Polish';
import layout from '../../_textures/live-layout.json';

export const LIST_STACK_PRESS_DURATION = 88; // 18–88f rơi trong shot ở offset 0

const cards = layout.papers.cards;
const PAGE_H = layout.papers.pageH;
const MONO = FONT.mono;
const AMBER = 'oklch(52% 0.115 65)';
const FILES = ['paper1.png', 'paper2.png', 'paper3.png', 'paper4.png', 'paper5.png'];
// Đo thực từ ảnh chụp: hàng tên dự án "liên quan đến dự án" trong mỗi thẻ (px trang, tọa độ trong thẻ) — thanh highlight chỉ phủ đúng hàng này
const HL_TOP = 156, HL_H = 20, HL_LEFT = 16;
const HL_W = [187, 244, 247, 240, 191];

const CUES = [6, 18, 30, 42, 54]; // trước thẻ đầu chừa 6f cho nhịp chuẩn bị của bộ đếm (anticipation)
const DUR = 22;
const FLY_EASE = Easing.bezier(0.45, 0.05, 0.25, 1.12);
const TILTS = [2, -2, 2, -2, 2];

// Nhịp chuẩn bị: bộ đếm sáng lên trước thẻ đầu + thu nhẹ (0.96→1), dẫn mắt tới vùng chồng (một lần ở cấp đoạn)
const ANTICIPATE_START = 0;
const ANTICIPATE_END = 6;

// Máy quay: một đường cong liên tục (cận cảnh đầu trang 1.35 → toàn cảnh cả chồng 0.86), đi xuống theo chồng;
// vị trí dọc đi trước, đẩy/kéo kết thúc hơi muộn, sau 82f đứng yên để dành cho vệt quét và bộ đếm đặt xuống
const CAM_END = 82;
const CY_EASE = bezier(0.42, 0, 0.2, 1);
const Z_EASE = bezier(0.3, 0, 0.18, 1);
const camAt = (f: number) => {
  const u = Math.min(1, Math.max(0, f / CAM_END));
  return { cx: 960, cy: 270 + (815 - 270) * CY_EASE(u), zoom: 1.35 + (0.86 - 1.35) * Z_EASE(u) };
};
// Keyframe từng frame + nội suy tuyến tính = giao nguyên đường cong liên tục cho PageCam2D (easing theo đoạn của nó sẽ khựng ở keyframe)
const CAM_KEYS: CamKey2D[] = Array.from({ length: LIST_STACK_PRESS_DURATION }, (_, f) => ({ frame: f, ...camAt(f) }));
const LINEAR = (t: number) => t;

// odometer digit column — đồng hồ cây số liên tục, không remount: `pos` là vị trí liên tục trên dải chữ số
// (0→5), mỗi thẻ đặt xuống cho pos cuộn thêm một ô. Cuộn một ô phải ngắn hơn khoảng cách 12f giữa các thẻ,
// và ô cuối phải yên vị trước khi cảnh quay kết thúc — cách viết remount key cuộn lại từ 0 trong 22f vi phạm cả hai
// (ô trước không bao giờ cuộn xong, frame cuối dừng ở 4).
const DIGITS = '0123456789';
const ROLL_DUR = 8; // số frame cuộn một ô, < 12f khoảng cách giữa các thẻ
const ROLL_EASE = Easing.bezier(0.25, 0.8, 0.25, 1);
const rollAt = (frame: number) => {
  let pos = 0;
  for (const c of CUES) {
    pos += interpolate(frame, [c + DUR, c + DUR + ROLL_DUR], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ROLL_EASE,
    });
  }
  return pos;
};
const DigitRoll: React.FC<{ pos: number; lineH: number; color: string; blur: number }> = ({ pos, lineH, color, blur }) => (
  <span style={{ display: 'inline-flex', overflow: 'hidden', height: lineH, verticalAlign: 'bottom' }}>
    <span style={{ display: 'inline-block', height: lineH }}>
      <span style={{ display: 'block', transform: `translateY(${-pos * lineH}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
        {(DIGITS + DIGITS).split('').map((d, j) => (
          <span
            key={j}
            style={{
              display: 'block', fontFamily: FONT.sans, fontWeight: 500, fontSize: 104, letterSpacing: '-0.04em',
              lineHeight: `${lineH}px`, color, fontVariantNumeric: 'tabular-nums',
            }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  </span>
);

// Tiến độ bay (gồm vượt quá) và dịch dọc, là hàm thuần của frame — mờ tốc độ cần tính ở frame lân cận
const flyT = (i: number, f: number) =>
  interpolate(f, [CUES[i], CUES[i] + DUR], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: FLY_EASE });
const flyY = (i: number, f: number) => 600 * (1 - flyT(i, f));

export const ListStackPress: React.FC = () => {
  const frame = useCurrentFrame();
  // Vị trí liên tục của bộ đếm: mỗi thẻ đặt xuống (cue+DUR) thì cuộn tiến một ô, 8f cuộn xong.
  // Thẻ cuối đặt xuống ở f76, cuộn xong ở f84, sớm hơn f88 khi cảnh quay kết thúc.
  const rollPos = rollAt(frame);
  const rollV = Math.abs(velocity(rollAt, frame)); // ô/frame

  // Nhịp chuẩn bị: bộ đếm 0→6f từ scale 0.96 thu nhẹ về 1 và sáng lên, mắt được dẫn tới vùng chồng trước
  const antT = interpolate(frame, [ANTICIPATE_START, ANTICIPATE_END], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad),
  });
  const counterScale = 0.96 + 0.04 * antT;
  const counterOpacity = 0.3 + 0.7 * antT;

  // when a *later* card enters, the settled stack gets pressed down 6px then
  // springs back over ~8 frames
  const stackPress = (settledIndex: number) => {
    let press = 0;
    for (let j = settledIndex + 1; j < CUES.length; j++) {
      const cue = CUES[j];
      const p = interpolate(frame, [cue, cue + 4, cue + 8], [0, 6, 0], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin),
      });
      press = Math.max(press, p);
    }
    return press;
  };

  // glaze: thẻ cuối đặt xuống ở f76 rồi quét từ trên trái qua cả chồng (tọa độ trang), chỉ thấy trong góc bo của thẻ
  const glazeX = interpolate(frame, [74, 87], [-500, 2300], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.35, 1),
  });
  const glazeVis = interpolate(frame, [74, 77, 84, 87], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#faf7f2' }}>
      <PageCam2D src="textures/live/papers-full.png" pageH={PAGE_H} keys={CAM_KEYS} ease={LINEAR}>
        {/* cover the printed cards so blank slots stack in */}
        {cards.map((c, i) => (
          <div
            key={`slot-${i}`}
            style={{
              position: 'absolute', left: c.x - 12, top: c.y - 10,
              width: c.w + 24, height: c.h + 20, background: '#faf7f2',
              opacity: frame >= CUES[i] + DUR - 2 ? 0 : 1,
            }}
          />
        ))}

        {cards.map((c, i) => {
          const cue = CUES[i];
          const t = flyT(i, frame);
          if (t <= 0) return null;
          const settled = t >= 0.999;
          const dy = flyY(i, frame) + (settled ? stackPress(i) : 0);
          const rot = TILTS[i] * (1 - t);
          const scale = 1.06 - 0.06 * t;
          // Độ cao so với mặt đất: đoạn bay ánh xạ 0–56px theo hành trình còn lại, đặt xuống 3px (bị ép thì sát đất hơn)
          const elev = settled ? 3 - stackPress(i) * 0.3 : 3 + 53 * Math.min(1, Math.max(0, 1 - t));
          const vy = settled ? 0 : velocity((f) => flyY(i, f), frame);

          // Thanh highlight: sau khi đặt xuống trễ 3f mọc ra; thẻ cuối cách điểm cắt chỉ còn 12f, nhịp nén còn dài 5f + mờ 4f
          const lastCard = i === CUES.length - 1;
          const hlStart = cue + DUR + (lastCard ? 2 : 3);
          const hlLen = lastCard ? 5 : 7;
          const hlGrow = interpolate(frame, [hlStart, hlStart + hlLen], [0, 1], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 0, 0.2, 1),
          });
          const hlFade = interpolate(frame, [hlStart + hlLen, hlStart + hlLen + (lastCard ? 4 : 5)], [1, 0], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          });

          const card = (
            <div
              style={{
                position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h,
                transform: `translateY(${dy.toFixed(3)}px) rotate(${rot.toFixed(4)}deg) scale(${scale.toFixed(5)})`,
                transformOrigin: 'center center', borderRadius: 12,
                boxShadow: softShadow(elev, { color: '#3c2d1e', strength: 1.15 }),
              }}
            >
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, overflow: 'hidden' }}>
                <Img src={staticFile(`textures/live/${FILES[i]}`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
                {hlGrow > 0 && hlFade > 0 ? (
                  // Bút dạ quang: multiply chồng dưới chữ, chữ giữ độ đậm gốc
                  <div
                    style={{
                      position: 'absolute', left: HL_LEFT, top: HL_TOP, height: HL_H,
                      width: HL_W[i] * hlGrow, borderRadius: 3,
                      background: 'oklch(90% 0.075 82)', mixBlendMode: 'multiply', opacity: 0.85 * hlFade,
                      pointerEvents: 'none',
                    }}
                  />
                ) : null}
                {/* glaze: một vệt sáng mềm xiên, quét liên tục qua cả chồng theo tọa độ trang, bị góc bo của từng thẻ cắt */}
                {glazeVis > 0 && (
                  <div
                    style={{
                      position: 'absolute', top: -200, height: c.h + 400, left: glazeX - c.x - (c.y - 200) * 0.25, width: 360,
                      transform: 'rotate(14deg)', opacity: glazeVis * 0.55, mixBlendMode: 'soft-light',
                      background: 'linear-gradient(90deg, rgba(255,236,200,0), rgba(255,226,170,0.95) 45%, rgba(255,226,170,0.95) 55%, rgba(255,236,200,0))',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </div>
              {/* viền sáng 1px phía trên + đường chân tóc (ảnh chụp thẻ vốn có viền nhạt, ở đây chỉ bổ sung đón sáng) */}
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)', pointerEvents: 'none' }} />
            </div>
          );
          return Math.abs(vy) > 1 ? (
            <SpeedBlur key={FILES[i]} vx={0} vy={vy} amount={0.22} max={14}>
              {card}
            </SpeedBlur>
          ) : (
            <React.Fragment key={FILES[i]}>{card}</React.Fragment>
          );
        })}
      </PageCam2D>

      {/* screen-space counter, top-right — lands one digit per card */}
      <div
        style={{
          position: 'absolute', top: 70, right: 96, textAlign: 'right',
          pointerEvents: 'none', opacity: counterOpacity,
          transform: `scale(${counterScale})`, transformOrigin: 'top right',
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 500, letterSpacing: '0.18em', color: 'oklch(48% 0.008 82)', textTransform: 'uppercase' }}>
          Paper Radar
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
          <DigitRoll pos={rollPos} lineH={104 * 1.12} color={AMBER} blur={Math.min(6, rollV * 30)} />
        </div>
        <div style={{ height: 1, background: 'oklch(80% 0.01 82)', margin: '8px 0 10px auto', width: 220 }} />
        <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: '0.14em', color: 'oklch(52% 0.008 82)', textTransform: 'uppercase' }}>
          Of 31 Fetched Today
        </div>
      </div>
    </AbsoluteFill>
  );
};
