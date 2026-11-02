// list-reveal — menu tìm vị trí từng mục + trôi chậm toàn thể (hai lớp chuyển động không liên quan)
//
// Thiết kế lại lần hai (cảnh tối than chì · poster sidebar):
// - look = graphite (cảnh tối gần đơn sắc, trắng là màu nhấn, vàng champagne chỉ điểm xuyết). Chủ thể là một cột mục sidebar 700×92
//   (Home / Shots / Renders / Reviews / Settings / Sign out — sidebar bàn làm việc brand mẫu), chữ 46px, biểu tượng nét 34px,
//   phím tắt đơn cách 26px; mục hiện tại Home là một thanh đặc trắng sứ đón sáng (điểm sáng duy nhất của cả video), huy hiệu chưa đọc dùng vàng champagne.
//   Bên phải một câu tiêu đề 120px "Every shot, within reach." + câu phụ 36px, tạo thành poster ra mắt với danh sách bên trái, tiêu đề bên phải.
// - Thủ pháp tự nó (giữ lại và làm cho rõ): hai lớp chuyển động tách rời hoàn toàn —
//   ① tìm vị trí từng mục: mỗi mục 24f, scale 0.82→1 + dịch lên 44→0 + mờ lấy nét 8px→0, back vượt mềm (~1.5%,
//      gần như không đọc ra, chỉ "chốt" một cái ở frame đặt xuống); so le 10f (khoảng cách "đọc được từng mục"), khoảng 2–3 mục kề nhau cùng chuyển động;
//      biểu tượng trễ 2f, phím tắt trễ 4f mới yên vị (theo sau).
//   ② trôi toàn thể: container danh sách dịch lên đều 96px suốt cảnh (≈0.8px/f), độ lớn gấp 2 lần dịch chuyển của một mục, nhưng tốc độ chậm hơn một bậc,
//      nên đọc là "khung hình đang thở" chứ không phải "cùng bay lên". Frame cuối không về vị trí cũ (khớp với định nghĩa thẻ).
// - Tiêu đề đợi danh sách trải ra một nửa mới vào (Q5: mở đầu chỉ cho danh sách một nhân vật chính), từng dòng nhô lên từ dưới đường kẻ.
//
// Bảng thời gian (30fps, tổng 120f):
//   0–2     ánh sáng sân khấu đã có, container bắt đầu trôi
//   2–26    Home tìm vị trí (thanh trắng sứ, nhịp đầu)
//   12–86   năm mục còn lại so le 10f tìm vị trí (đường phân cách trước Sign out hiện theo)
//   46–80   tiêu đề bên phải nhô lên từng dòng, câu phụ mờ hiện
//   86–120  hold: trôi tiếp, ánh sáng thở, frame cuối là poster hoàn chỉnh
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, bezier, ramp } from '../../_fixtures/Polish';
import { Dust, LOOKS, Sheen, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND } from '../../_fixtures/Brand';

export const LIST_REVEAL_DURATION = 120;

const L = LOOKS.graphite;

const ITEMS = [
  { label: 'Home', key: '⌘1' },
  { label: 'Shots', key: '⌘2' },
  { label: 'Renders', key: '⌘3' },
  { label: 'Reviews', key: '' },
  { label: 'Settings', key: '⌘,' },
  { label: 'Sign out', key: '' },
];

const ROW_W = 700;
const ROW_H = 92;
const GAP = 14;
const LIST_X = 170;
const LIST_Y = 236; // đỉnh danh sách ở điểm giữa của lượt trôi
const DRIFT = 96; // tổng độ trôi cả cảnh (+48 → −48)

const START = 2; // điểm bắt đầu của mục đầu tiên
const STAGGER = 10;
const EACH = 24;
const softBack = bezier(0.3, 1.18, 0.5, 1); // vượt mềm ~1.5%

const Icon: React.FC<{ i: number; color: string }> = ({ i, color }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={34} height={34} viewBox="0 0 24 24">
      {i === 0 && (<><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" {...p} /><path d="M9.5 20.5v-6h5v6" {...p} /></>)}
      {i === 1 && <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" {...p} />}
      {i === 2 && (<><rect x={3.5} y={5} width={17} height={14} rx={2.5} {...p} /><path d="M10.2 9.2v5.6l4.6-2.8Z" {...p} /></>)}
      {i === 3 && <path d="M4 6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V14a2 2 0 0 1-2 2h-7l-4.5 3.5V16H6a2 2 0 0 1-2-2Z" {...p} />}
      {i === 4 && (<><circle cx={12} cy={12} r={3} {...p} /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" {...p} /></>)}
      {i === 5 && (<><path d="M14 4h3.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" {...p} /><path d="M10 8l-4 4 4 4M6 12h9" {...p} /></>)}
    </svg>
  );
};

export const ListReveal: React.FC = () => {
  const frame = useCurrentFrame();
  // Trôi toàn thể: đều tốc cả cảnh (lớp "thở", cố ý tuyến tính, không liên quan đến đường cong từng mục)
  const drift = DRIFT / 2 - (DRIFT * frame) / (LIST_REVEAL_DURATION - 1);

  return (
    <AbsoluteFill style={{ background: L.bg[2], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.26, y: 0.02 }} fill={{ x: 0.85, y: 0.9 }} intensity={0.5} breathe={0.5} grain={0.09} vignette={0.6}>
        <Dust look={L} count={22} seed={7} drift={0.12} opacity={0.3} />
      </Stage>

      {/* danh sách: lớp trôi toàn thể */}
      <div style={{ position: 'absolute', left: LIST_X, top: LIST_Y, width: ROW_W, transform: `translateY(${drift.toFixed(3)}px)` }}>
        {ITEMS.map((it, i) => {
          const t0 = START + i * STAGGER;
          const lin = ramp(frame, t0, EACH, EASE.linear);
          const p = softBack(lin);
          const pIcon = softBack(ramp(frame, t0 + 2, EACH, EASE.linear));
          const pKey = ramp(frame, t0 + 4, EACH - 4, EASE.out);
          const active = i === 0;
          const last = i === ITEMS.length - 1;
          const y = i * (ROW_H + GAP) + (last ? 22 : 0);
          const blur = (1 - EASE.out(lin)) * 8;
          return (
            <React.Fragment key={i}>
              {last && (
                <div style={{
                  position: 'absolute', left: 24, right: 24, top: y - 18, height: 1, background: alpha('#ffffff', 0.1),
                  transform: `scaleX(${ramp(frame, t0, EACH, EASE.snappy).toFixed(4)})`, transformOrigin: '0 50%',
                }} />
              )}
              <div style={{
                position: 'absolute', left: 0, top: y, width: ROW_W, height: ROW_H, borderRadius: 24, boxSizing: 'border-box',
                display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px 0 30px',
                background: active ? 'linear-gradient(180deg, #f7f6f2 0%, #e9e8e3 100%)' : 'linear-gradient(180deg, #1c1d21 0%, #161719 100%)',
                boxShadow: active
                  ? `inset 0 1px 0 #ffffff, 0 18px 40px -14px rgba(0,0,0,0.75), 0 0 60px -10px ${alpha('#ffffff', 0.16)}`
                  : `inset 0 0 0 1px ${alpha('#ffffff', 0.07)}, inset 0 1px 0 ${alpha('#ffffff', 0.06)}, 0 14px 30px -14px rgba(0,0,0,0.8)`,
                opacity: Math.min(1, lin * 2.2),
                filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
                transform: `translateY(${((1 - p) * 44).toFixed(2)}px) scale(${(0.82 + 0.18 * p).toFixed(4)})`,
                transformOrigin: '30% 50%', overflow: 'hidden',
              }}>
                {/* quét sáng một lần sau khi mục hiện tại đặt xuống (Q4: chỉ cho nhân vật chính một lần, cắt vào góc bo) */}
                {active && <Sheen progress={ramp(frame, 22, 26, EASE.swift)} strength={0.6} width={0.18} />}
                <div style={{
                  width: 56, height: 56, borderRadius: 16, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: active ? alpha('#000000', 0.06) : alpha('#ffffff', 0.05),
                  transform: `scale(${(0.72 + 0.28 * pIcon).toFixed(4)})`, opacity: Math.min(1, Math.max(0, pIcon) * 2),
                }}>
                  <Icon i={i} color={active ? '#141416' : last ? L.ink3 : L.ink2} />
                </div>
                <div style={{ ...type(46, active ? 680 : 560), color: active ? '#0f0f11' : last ? L.ink3 : L.ink, whiteSpace: 'nowrap' }}>{it.label}</div>
                <div style={{ marginLeft: 'auto', opacity: pKey, transform: `translateX(${((1 - pKey) * 14).toFixed(2)}px)` }}>
                  {i === 3 ? (
                    <div style={{
                      minWidth: 50, height: 40, padding: '0 14px', boxSizing: 'border-box', borderRadius: 20, background: L.accent2,
                      color: '#1a1408', display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(26, 750),
                      boxShadow: `0 0 24px -4px ${alpha(L.accent2, 0.7)}`,
                    }}>3</div>
                  ) : it.key ? (
                    <div style={{ ...type(26, 500, { mono: true }), color: active ? alpha('#000000', 0.45) : L.ink3 }}>{it.key}</div>
                  ) : null}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* tiêu đề bên phải: đợi danh sách trải ra một nửa mới vào */}
      <div style={{ position: 'absolute', left: 1010, top: 336, width: 780 }}>
        <div style={{ ...type(24, 600, { mono: true }), letterSpacing: '0.16em', color: L.accent2, opacity: ramp(frame, 40, 16, EASE.out) }}>
          {BRAND.name} · workbench
        </div>
        <div style={{ ...type(120, 760), color: L.ink, marginTop: 26 }}>
          <TextReveal text={'Every shot,\nwithin reach.'} by="line" start={46} each={22} gap={7} />
        </div>
        <div style={{
          ...type(36, 450), color: L.ink2, marginTop: 34, lineHeight: 1.35, maxWidth: 760, whiteSpace: 'pre-line',
          opacity: ramp(frame, 66, 18, EASE.out), transform: `translateY(${((1 - ramp(frame, 66, 18, EASE.snappy)) * 16).toFixed(2)}px)`,
        }}>
          {'Every recipe, render and storyboard,\none keystroke away.'}
        </div>
      </div>
    </AbsoluteFill>
  );
};
