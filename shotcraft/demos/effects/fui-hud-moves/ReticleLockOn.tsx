// reticle-lock-on — Tâm ngắm ngoạm khoá (HUD Iron Man / Ender's Game)
// FakeDashboard đứng yên. Khung ngắm gồm bốn góc hình chữ L bay vào từ ngoài khung (khung lớn),
// vượt đà bật lại rồi thu nhỏ áp sát bốn góc thẻ mục tiêu "tách" một cái ngoạm đóng khung; frame ngoạm khoá thẻ hơi sáng lên +
// phía trên bật ra một dòng nhãn nhỏ. Khung hình không đóng băng, là sự bắt giữ trong chuyển động.
// f0–14 bảng đứng yên; f14–24 bay vào; f20–46 thu nhỏ (gồm vượt đà bật lại); f46 ngoạm khoá;
// nhãn f48–58 bật ra; sau đó đứng yên ≥30f (tổng 90f).
//
// Nâng chất cảm: bổ sung thời lượng xuất (bàn làm việc trước đây đoán từ mã nguồn ra 24f, chỉ diễn tới nửa đoạn bay vào); khung mục tiêu dùng hình học thẻ thật của fixture
// (524×454, bản cũ cao 425 lệch 29px nên không ngoạm được mép dưới); góc ngắm từ khối đen đặc 10px đổi thành nét đầu tròn 5px màu nhấn
// + nền lót viền trắng (rõ trên mọi màu nền) + vạch chữ thập ở tâm; đoạn bay vào làm nhoè chuyển động xiên theo vận tốc;
// thu nhỏ đổi thành vượt đà liên tục chồng với bay vào, easing bất đối xứng (không còn dừng ở từng keyframe); frame ngoạm khoá góc ngắm có một lần "tách"
// xung siết lại, mục tiêu hơi sáng làm thành gradient sáng đỉnh cắt trong bo góc + viền màu nhấn, phần khung hình còn lại ép tối nhẹ để tập trung; nhãn đổi thành
// viên thuốc tối chất lượng xuất bản (chấm trạng thái + tên thẻ + mã khoá monospace); cả đoạn máy quay đẩy rất chậm về phía mục tiêu, "điểm danh trong dòng chảy".
import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { G, FakeDashboard } from '../../_fixtures/Fixtures';
import { EASE, FONT, Grain, SpeedBlur, mix, ramp } from '../../_fixtures/Polish';

export const RETICLE_LOCK_ON_DURATION = 90; // 3s: bay vào → ngoạm khoá → nhãn → đứng yên ≥1s

// Mục tiêu: thẻ thứ 2 của lưới variant A (giữa hàng đầu). Hình học fixture: thẻ 524×454 @ x=808, y=108
const CARD_X = 808;
const CARD_Y = 108;
const CARD_W = 524;
const CARD_H = 454;
const PAD = 16; // khoảng thở giữa góc ngắm và thẻ sau khi ngoạm khoá

const TCX = CARD_X + CARD_W / 2;
const TCY = CARD_Y + CARD_H / 2;

const FLY_IN = 14; // bắt đầu bay vào
const FLY_END = 24; // kết thúc bay vào (khung lớn vào vị trí)
const SHRINK0 = 20; // điểm bắt đầu thu nhỏ (chồng 4f với đoạn cuối bay vào, động tác liền mạch không dừng)
const UNDER = 40; // thời điểm thu quá đà (0.94×)
const LOCK_END = 46; // frame ngoạm khoá
const LABEL0 = LOCK_END + 2;
const LABEL_END = LOCK_END + 12;

const ARM = 58; // chiều dài cánh L
const THICK = 5; // độ dày nét L
const INK = G.accent; // màu góc ngắm: màu nhấn duy nhất

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

// Dịch chuyển bay vào (px): cả khung xông vào từ ngoài khung phía dưới phải, ease-out cubic
const flyAt = (f: number) => {
  const t = interpolate(f, [FLY_IN, FLY_END], [0, 1], { easing: Easing.out(Easing.cubic), ...clamp });
  return { x: (1 - t) * 1100, y: (1 - t) * 620 };
};
// Tỷ lệ thu nhỏ: 2.2 → 0.94 (swift easing bất đối xứng, vượt quá đà) → 1 (ease-out bật lại hạ vị trí)
const shrinkAt = (f: number) =>
  f < UNDER ? mix(2.2, 0.94, ramp(f, SHRINK0, UNDER - SHRINK0, EASE.swift)) : mix(0.94, 1, ramp(f, UNDER, LOCK_END - UNDER, EASE.out));

export const ReticleLockOn: React.FC = () => {
  const frame = useCurrentFrame();

  const fly = flyAt(frame);
  const fly0 = flyAt(frame - 0.5);
  const fly1 = flyAt(frame + 0.5);
  const shrink = shrinkAt(frame);
  // Ngoạm khoá "tách": khoảnh khắc khoá góc ngắm siết thêm vào trong 6px rồi bật lại (4f)
  const bite = interpolate(frame, [LOCK_END, LOCK_END + 1, LOCK_END + 5], [0, 1, 0], clamp);
  const hw = (CARD_W / 2 + PAD) * shrink - 6 * bite;
  const hh = (CARD_H / 2 + PAD) * shrink - 6 * bite;

  // Frame ngoạm khoá: thẻ hơi sáng (chớp nhanh 0.55 rồi dừng ở 0.28; cắt trong bo góc thẻ)
  const glow = interpolate(frame, [LOCK_END, LOCK_END + 3, LOCK_END + 10], [0, 0.55, 0.28], clamp);
  // Tập trung: ngoài mục tiêu ép tối nhẹ (trong 10f sau khoá đạt 0.10)
  const focus = interpolate(frame, [LOCK_END - 2, LOCK_END + 10], [0, 1], { easing: Easing.out(Easing.cubic), ...clamp });

  // Nhãn: sau ngoạm khoá bật ra từ phía trên góc ngắm trái trên (scale back vượt đà + hiện dần)
  const labelT = interpolate(frame, [LABEL0, LABEL_END], [0, 1], { easing: Easing.out(Easing.back(1.8)), ...clamp });

  // Máy quay: suốt cảnh đẩy rất chậm về phía mục tiêu (1 → 1.035), smooth in-out, không đổi vận tốc đột ngột ở đầu cuối
  const cam = mix(1, 1.035, ramp(frame, 0, RETICLE_LOCK_ON_DURATION - 1, EASE.smooth));

  const showReticle = frame >= FLY_IN;
  const locked = frame >= LOCK_END;
  const reticleOp = interpolate(frame, [FLY_IN, FLY_IN + 3], [0, 1], clamp);

  // Bốn góc L: vị trí = tâm ± (hw, hh), mỗi góc lật gương
  const corners = [
    { x: TCX - hw, y: TCY - hh, sx: 1, sy: 1 },
    { x: TCX + hw, y: TCY - hh, sx: -1, sy: 1 },
    { x: TCX - hw, y: TCY + hh, sx: 1, sy: -1 },
    { x: TCX + hw, y: TCY + hh, sx: -1, sy: -1 },
  ];
  // Nét L: nền lót trắng (mở rộng 2px) + lõi màu nhấn, đầu tròn
  const stroke = (w: number, h: number, under: boolean): React.CSSProperties => ({
    position: 'absolute', left: under ? -2 : 0, top: under ? -2 : 0,
    width: w + (under ? 4 : 0), height: h + (under ? 4 : 0), borderRadius: 4,
    background: under ? 'rgba(255,255,255,0.92)' : INK,
    boxShadow: under ? '0 2px 6px rgba(16,18,40,0.18)' : 'none',
  });

  return (
    <div style={{ width: 1920, height: 1080, background: G.bg, overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: `${TCX}px ${TCY}px` }}>
        <FakeDashboard variant="A" />
        {/* Tập trung ép tối: một box-shadow khổng lồ quanh thẻ mục tiêu (khoét rỗng ở mục tiêu, bo góc nhất quán) */}
        {focus > 0 && (
          <div style={{
            position: 'absolute', left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_H, borderRadius: 14,
            boxShadow: `0 0 0 3000px rgba(16,18,28,${(0.1 * focus).toFixed(3)})`, pointerEvents: 'none',
          }} />
        )}
        {/* Lớp hơi sáng khi ngoạm khoá: render có điều kiện, trước khi khoá không tồn tại; gradient sáng đỉnh nhạt đáy cắt trong bo góc + viền mảnh màu nhấn */}
        {locked && (
          <div style={{
            position: 'absolute', left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_H, borderRadius: 14,
            overflow: 'hidden', pointerEvents: 'none',
            boxShadow: `0 0 0 1.5px rgba(91,99,211,${(0.55 * focus).toFixed(3)}), 0 18px 48px -16px rgba(91,99,211,${(0.35 * focus).toFixed(3)})`,
          }}>
            <div style={{
              position: 'absolute', inset: 0, opacity: glow,
              background: 'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.55) 60%, rgba(255,255,255,0.35) 100%)',
            }} />
          </div>
        )}
        {showReticle && (
          <SpeedBlur vx={fly1.x - fly0.x} vy={fly1.y - fly0.y} amount={0.3} max={22}>
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${fly.x}px, ${fly.y}px)`, opacity: reticleOp }}>
              {corners.map((c, i) => (
                <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, transform: `scale(${c.sx}, ${c.sy})`, transformOrigin: '0 0' }}>
                  {/* Góc ngắm hình L: cánh ngang + cánh dọc (lót nền trước rồi lõi) */}
                  <div style={stroke(ARM, THICK, true)} />
                  <div style={stroke(THICK, ARM, true)} />
                  <div style={stroke(ARM, THICK, false)} />
                  <div style={stroke(THICK, ARM, false)} />
                </div>
              ))}
              {/* Vạch chữ thập ở tâm: thấy được khi bay, mờ đi sau khoá (bàn giao ngữ nghĩa tâm ngắm→khung ngắm) */}
              {[0, 1].map((k) => (
                <div key={k} style={{
                  position: 'absolute', left: TCX - (k ? 1.5 : 14), top: TCY - (k ? 14 : 1.5), width: k ? 3 : 28, height: k ? 28 : 3,
                  borderRadius: 2, background: INK, opacity: 0.8 * (1 - focus), boxShadow: '0 0 0 2px rgba(255,255,255,0.85)',
                }} />
              ))}
            </div>
          </SpeedBlur>
        )}
        {/* Nhãn nhỏ: bật ra ngay phía trên góc ngắm trái trên (rơi vào vùng trống thanh trên, không đè tiêu đề thẻ lân cận) */}
        {frame >= LABEL0 && (
          <div style={{
            position: 'absolute', left: TCX - hw + 2, top: TCY - hh - 70,
            transform: `scale(${labelT})`, transformOrigin: '0 100%', opacity: Math.min(1, labelT * 1.5),
            display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #23252c 0%, #17181d 100%)', color: '#fff', fontFamily: FONT.sans,
            padding: '10px 16px 10px 14px', borderRadius: 12,
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10), 0 0 0 1px rgba(0,0,0,0.25), 0 2px 4px rgba(16,18,24,0.18), 0 16px 32px -10px rgba(16,18,24,0.45)',
          }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: '#8a91ff', boxShadow: '0 0 0 4px rgba(138,145,255,0.22)' }} />
            <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-0.015em' }}>Top pages</span>
            <span style={{
              fontFamily: FONT.mono, fontSize: 18, fontWeight: 500, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.55)',
              padding: '4px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.07)',
            }}>LOCK 02</span>
          </div>
        )}
      </div>
      <Grain opacity={0.035} />
    </div>
  );
};
