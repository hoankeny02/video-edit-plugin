// tape-scroll-fixed-pointer — cuộn băng định kim (thế giới động, kim không động: độ lớn của giá trị = quãng dịch chuyển nhìn thấy được)
//
// Thiết kế lại vòng hai (dụng cụ chính xác trắng sứ · ngữ pháp thang tốc độ avionics):
// - look = porcelain (trắng lạnh + xanh cobalt). Nhân vật chính là một băng vạch chia dọc xuyên suốt toàn chiều cao khung, mờ dần ra khỏi khung ở trên dưới (mỗi 10 một vạch, mỗi 50 một vạch lớn +
//   chữ số 64px), ô đọc số cobalt + khuyết kim ghim chặt ở đường giữa khung: trong ô là số đọc trắng 128px, băng vạch chia cuộn qua sau ô.
//   Không còn là thước vạch trong hộp nhỏ — bản thân băng chính là "thế giới" của khung hình.
// - Tự sự: leo chậm chạm trần giới hạn cũ (đường nét đứt "Old limit" (140k) nằm ngay phía trên ô, số đọc bị ép dừng ở 122) → nâng cấp có hiệu lực,
//   đường giới hạn cũ đứt rời mờ đi → chuẩn bị kéo ngược một chút → băng vạch chia nước rút (đỉnh ~100px/f, motion blur dọc theo tốc độ) → vượt qua 444 →
//   spring phanh lắc về 416 → lắng xuống 420, mốc giới hạn mới (tam giác cobalt kiểu bug) vừa vặn dừng vào kim.
// - Dàn chữ bên trái: tiêu đề phụ brand (brand mẫu · frames / hour) + tiêu đề 124px "Throughput", sau khi lắng xuống dòng thứ hai "tripled." cobalt nhô lên
//   (kết luận đến sau dữ liệu), rồi bật ra viên thuốc "▲ 200%" + tóm tắt đơn cách đều "140k → 420k".
//
// Bảng thời gian (30fps, tổng 150f):
//   0–14    chuẩn bị: sân khấu, băng vạch chia dừng ở 60, dòng đầu tiêu đề nhô lên
//   10–48   leo chậm 60→122 (swift: khởi đầu tăng tốc, gần giới hạn thì giảm tốc — "bị chặn lại", đường giới hạn đè đúng mép trên ô đọc số)
//   48–56   dừng dưới giới hạn; 52f đường giới hạn cũ đứt rời mờ đi (nâng cấp có hiệu lực)
//   56–61   chuẩn bị: kéo ngược 122→117 (anticip)
//   61–83   nước rút 117→444 (22f, bezier .55,0,.25,1), băng vạch chia blur dọc theo tốc độ
//   83–110  spring phanh: 444→416→420 (~16% một lần lắc về nhìn thấy được), sau 110f khoá hằng số
//   96–124  dư âm: "tripled." nhô lên (98f), viên thuốc bật ra (108f), tóm tắt mờ vào (114f)
//   110–150 hold: cả khối đẩy lại gần rất chậm 1.0→1.025, frame cuối là poster kết luận hoàn chỉnh
import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, bezier, mix, ramp, velocity } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND } from '../../_fixtures/Brand';

export const TAPE_SCROLL_FIXED_POINTER_DURATION = 150;

const L = LOOKS.porcelain;
const PXU = 5; // px / đơn vị: mỗi 10 đơn vị một vạch = 50px
const CY = 540; // đường giữa của kim (y màn hình)
const TAPE_X = 1000; // mép trái băng vạch chia
const TAPE_W = 520;
const TICK_R = TAPE_X + TAPE_W - 40; // đầu phải vạch chia (vươn sang trái)
const NUM_R = TAPE_X + 310; // đường căn phải chữ số
const WIN_X = TAPE_X - 30; // ô đọc số
const WIN_W = 400;
const WIN_H = 150;
const OLD_LIMIT = 140; // giới hạn cũ 140k ×3 = giới hạn mới 420k (▲200%)
const NEW_LIMIT = 420;

const SPRINT = bezier(0.55, 0, 0.25, 1); // nước rút: tăng tốc mạnh, phanh dài
// Spring lắc về: 444 → 420, lắc về 416 (vọt 4/24 ≈ 17%) → tính ngược độ giảm chấn
const SET_STIFF = 140;
const SET_DAMP = (() => {
  const lp = Math.log(4 / 24);
  return 2 * (-lp / Math.sqrt(Math.PI * Math.PI + lp * lp)) * Math.sqrt(SET_STIFF);
})();

// Dòng thời gian số đọc (hàm thuần theo frame, tất cả đều kẹp giới hạn)
const valueAt = (f: number): number => {
  if (f <= 10) return 60;
  if (f <= 48) return mix(60, 122, ramp(f, 10, 38, EASE.swift));
  if (f <= 56) return 122;
  if (f <= 61) return mix(122, 117, ramp(f, 56, 5, EASE.smooth));
  if (f <= 83) return mix(117, 444, SPRINT((f - 61) / 22));
  if (f >= 110) return NEW_LIMIT;
  return mix(444, NEW_LIMIT, spring({ frame: f - 83, fps: 30, config: { stiffness: SET_STIFF, damping: SET_DAMP, mass: 1 } }));
};

export const TapeScrollFixedPointer: React.FC = () => {
  const frame = useCurrentFrame();
  const v = valueAt(frame);
  const vy = velocity((f) => valueAt(f) * PXU, frame); // tốc độ băng vạch chia (px/frame)
  const speed = Math.abs(vy);
  const yOf = (u: number) => CY + (v - u) * PXU; // y màn hình của đơn vị u (số lớn ở trên)

  // Vạch chia (chỉ vẽ trong tầm nhìn)
  const ticks: React.ReactNode[] = [];
  const uMin = Math.floor((v - 130) / 10) * 10;
  for (let u = Math.max(0, uMin); u <= v + 130; u += 10) {
    const y = yOf(u);
    const major = u % 50 === 0;
    ticks.push(
      <div key={`t${u}`} style={{
        position: 'absolute', left: TICK_R - (major ? 150 : 70), top: y - (major ? 2 : 1), width: major ? 150 : 70, height: major ? 4 : 2,
        borderRadius: 2, background: major ? L.ink : alpha(L.ink, 0.32),
      }} />,
    );
    if (major) {
      // Chữ số mờ đi trước khi trượt ra sau ô đọc số (không lòi nửa chừng ở mép ô)
      const near = Math.min(1, Math.max(0, (Math.abs(y - CY) - WIN_H / 2 - 36) / 30));
      ticks.push(
        <div key={`n${u}`} style={{ opacity: near,
          position: 'absolute', left: NUM_R - 260, width: 260, top: y - 40, height: 80, lineHeight: '80px', textAlign: 'right',
          ...type(64, 600), letterSpacing: '-0.03em', color: alpha(L.ink, 0.82),
        }}>{u}</div>,
      );
    }
  }

  // Đường giới hạn cũ: 52f đứt rời mờ đi (hai nửa tự trượt ra ngoài)
  const brk = ramp(frame, 52, 14, EASE.out);
  const oldY = yOf(OLD_LIMIT);
  // Bug giới hạn mới: cuộn theo băng, sau khi lắng xuống khi bug trùng kim thì sáng lên
  const newY = yOf(NEW_LIMIT);
  const locked = ramp(frame, 104, 10, EASE.out);

  const head = ramp(frame, 0, 20, EASE.snappy);
  const push = 1 + 0.025 * ramp(frame, 90, 60, EASE.smooth);
  const readBlur = Math.min(6, speed * 0.06);
  const chip = ramp(frame, 108, 14, EASE.overshoot);
  const recap = ramp(frame, 114, 16, EASE.out);
  const glowK = Math.min(1, speed / 60); // quầng sáng ngoài cobalt của ô đọc số khi nước rút

  return (
    <AbsoluteFill style={{ fontFamily: FONT.sans, overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.68, y: 0.3 }} fill={null} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(4)})`, transformOrigin: '62% 50%' }}>
        {/* ── Lớp thế giới: băng vạch chia (cả khối đang động) ── */}
        <div style={{
          position: 'absolute', left: TAPE_X, top: 0, width: TAPE_W, height: 1080,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        }}>
          {/* Mặt băng: gradient trắng nhẹ + đường tóc hai bên */}
          <div style={{
            position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${alpha('#ffffff', 0.35)} 0%, ${alpha('#ffffff', 0.85)} 60%, ${alpha('#ffffff', 0.6)} 100%)`,
            borderLeft: `1px solid ${L.line}`, borderRight: `1px solid ${L.line}`,
          }} />
        </div>
        <div style={{
          position: 'absolute', inset: 0,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 2%, #000 24%, #000 76%, transparent 98%)',
          maskImage: 'linear-gradient(180deg, transparent 2%, #000 24%, #000 76%, transparent 98%)',
        }}>
          <SpeedBlur vx={0} vy={vy} amount={0.12} max={12}>
            {ticks}
            {/* Giới hạn cũ: nét đứt + nhãn, sau nâng cấp đứt rời */}
            {brk < 1 && oldY > -40 && oldY < 1120 && (
              <>
                <div style={{
                  position: 'absolute', left: TAPE_X - 10 - brk * 80, top: oldY - 1.5, width: TAPE_W / 2 + 10, height: 3, opacity: 1 - brk,
                  backgroundImage: `repeating-linear-gradient(90deg, ${L.ink2} 0 14px, transparent 14px 24px)`,
                }} />
                <div style={{
                  position: 'absolute', left: TAPE_X + TAPE_W / 2 + brk * 80, top: oldY - 1.5, width: TAPE_W / 2 - 16, height: 3, opacity: 1 - brk,
                  backgroundImage: `repeating-linear-gradient(90deg, ${L.ink2} 0 14px, transparent 14px 24px)`,
                }} />
                <div style={{
                  position: 'absolute', left: TAPE_X + TAPE_W + 28, top: oldY - 22, opacity: 1 - brk, whiteSpace: 'nowrap',
                  ...type(32, 600, { caps: true }), letterSpacing: '0.1em', color: L.ink2,
                }}>Old limit</div>
              </>
            )}
            {/* Bug giới hạn mới: tam giác cobalt, dán vào mép phải vạch chia */}
            {newY > -60 && newY < 1140 && (
              <>
                <svg width={44} height={56} style={{ position: 'absolute', left: TICK_R + 6, top: newY - 28, overflow: 'visible' }}>
                  <path d="M 4 28 L 40 6 L 40 50 Z" fill={L.accent} stroke={L.accent} strokeWidth={6} strokeLinejoin="round" />
                </svg>
                <div style={{
                  position: 'absolute', left: TAPE_X + TAPE_W + 28, top: newY - 22, whiteSpace: 'nowrap',
                  ...type(32, 700, { caps: true }), letterSpacing: '0.1em', color: L.accent,
                  opacity: 0.55 + 0.45 * locked,
                }}>New limit</div>
              </>
            )}
          </SpeedBlur>
        </div>

        {/* ── Lớp cố định: ô đọc số + khuyết kim (kim không động) ── */}
        <div style={{
          position: 'absolute', left: WIN_X, top: CY - WIN_H / 2, width: WIN_W, height: WIN_H, borderRadius: 26,
          background: `linear-gradient(180deg, ${L.accent} 0%, #2448d8 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 24px 50px -16px ${alpha(L.shadow, 0.45)}, 0 4px 10px ${alpha(L.shadow, 0.16)}, 0 0 ${(30 + 50 * glowK).toFixed(1)}px ${alpha(L.accent, 0.18 + 0.32 * glowK)}`,
          overflow: 'hidden', opacity: head,
        }}>
          {/* Số đọc trong ô (khi nước rút blur dọc theo tốc độ) */}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end',
            paddingRight: 48, paddingTop: 10, boxSizing: 'border-box', color: L.onAccent, whiteSpace: 'nowrap',
          }}>
            <span style={{ ...type(128, 700), letterSpacing: '-0.04em', lineHeight: '140px', filter: readBlur > 0.4 ? `blur(${readBlur.toFixed(2)}px)` : undefined }}>
              {Math.round(v)}
            </span>
            <span style={{ ...type(48, 600), marginLeft: 10, opacity: 0.75 }}>k</span>
          </div>
          {/* Highlight mép trên của mặt ô */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '45%', background: 'linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0))' }} />
        </div>
        {/* Kim: kim mảnh cobalt vươn từ phải ô đọc số về phía vạch chia + tam giác */}
        <div style={{ position: 'absolute', left: WIN_X + WIN_W - 2, top: CY - 2, width: TICK_R - (WIN_X + WIN_W) + 2, height: 4, background: L.accent, opacity: head, borderRadius: 2 }} />
        <svg width={40} height={44} style={{ position: 'absolute', left: WIN_X + WIN_W - 6, top: CY - 22, overflow: 'visible', opacity: head }}>
          <path d="M 2 4 L 30 22 L 2 40 Z" fill={L.accent} stroke={L.accent} strokeWidth={4} strokeLinejoin="round" />
        </svg>
      </div>

      {/* ── Dàn chữ bên trái ── */}
      <div style={{ position: 'absolute', left: 150, top: 300, width: 760 }}>
        <div style={{ ...type(26, 650, { caps: true }), letterSpacing: '0.24em', color: L.accent, opacity: head, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 36, height: 3, background: L.accent, borderRadius: 2 }} />
          <span><span style={{ fontFamily: BRAND.font, fontWeight: 700, textTransform: 'none', letterSpacing: '0.03em' }}>{BRAND.name}</span> · frames / hour</span>
        </div>
        <div style={{ marginTop: 34, ...type(124, 750), color: L.ink }}>
          <TextReveal text="Throughput" by="word" variant="rise" start={2} each={18} gap={5} />
        </div>
        <div style={{ ...type(124, 750), color: L.accent, height: 130 }}>
          <TextReveal text="tripled." by="char" variant="rise" start={98} each={14} gap={1.6} />
        </div>
        <div style={{ marginTop: 40, height: 60, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{
            height: 60, padding: '0 24px', borderRadius: 30, display: 'flex', alignItems: 'center', background: alpha(L.accent2, 0.12),
            border: `1px solid ${alpha(L.accent2, 0.35)}`, color: '#00866f', ...type(34, 700), whiteSpace: 'nowrap',
            opacity: Math.min(1, chip * 1.5), transform: `scale(${mix(0.6, 1, chip).toFixed(4)})`, transformOrigin: '0% 50%',
          }}>▲ 200%</div>
          <div style={{ ...type(36, 500, { mono: true }), color: L.ink2, opacity: recap, transform: `translateX(${mix(-16, 0, recap).toFixed(2)}px)`, whiteSpace: 'nowrap' }}>
            140k → 420k
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
