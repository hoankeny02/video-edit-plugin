// Lật mặt thẻ tính năng 3D (card-flip-reveal) — đoạn lật của Apple bento.
// Thủ pháp không đổi: một hàng thẻ tính năng lần lượt so le lật 180° quanh trục Y (perspective + hai mặt backface hidden), mặt trước là giao diện tính năng,
// mặt sau là con số kết luận cỡ lớn mà nó mang lại (ngữ nghĩa thành cặp); cuối cú lật quá đà rồi hạ về, ở chỗ cạnh mỏng nhất có một vệt đón sáng chạy theo góc.
//
// Thiết kế lại vòng hai (quyết định thiết kế)
// - look = graphite (nền tối gần đơn sắc, trắng làm nhấn, điểm xuyết vàng champagne). Mặt trước là thẻ tính năng tối màu, mặt sau là thẻ kết luận sứ trắng sáng:
//   lật mặt = đảo từ tối sang sáng, câu trả lời cho "vậy thì sao?" được thắp sáng, ba thẻ lật xong khung hình từ một hàng thẻ tối thành một hàng poster số màu trắng.
// - Nội dung: ba năng lực của brand mẫu — Prompt (viết video bằng một câu) / Recipes (công thức cảnh quay) / Library (tìm kiếm thư viện công thức),
//   mặt trước vẽ thành UI chữ lớn thiết kế cho khung hình (≥ 28px), mặt sau số 158px 3.2× / −41% / 0.2s + kết luận 34px, phía trên một nhóm thanh đối chiếu "trước / sau khi dùng" co ngắn sau khi dừng hẳn.
// - Thẻ dọc 480×620 (tỉ lệ bento), ba thẻ rộng 1536px chiếm 80% bề rộng khung; trên trái tiêu đề 84px + eyebrow màu vàng;
//   thẻ đứng trên sàn gương tối — mỗi thẻ có một bản phản chiếu lật đồng bộ trong sàn (mặt nạ mờ dần), không gian thành lập ngay.
// - Động tác lật: 4f chuẩn bị (ngả ngược ra sau −10°) → 16f tăng tốc lật tới 194° (bezier 0.55,0,0.3,1) → spring vật lý hạ về 180°;
//   trong lúc lật thẻ nhấc khỏi sàn (scale +6%), mặt tối đi theo góc lệch khỏi nguồn sáng chính (tô màu |cos θ|), cạnh bên 60–120° có một vệt
//   đón sáng hẹp chạy từ trái sang phải theo góc (ánh sáng vật lý, không phải hiệu ứng quét sáng thêm vào). Con số mặt sau lúc dừng hẳn co từ 1.08 về 1, nhãn muộn 4f.
//
// Bảng thời gian (30fps, 150f)
//   0–16    một hàng thẻ tối đã có trong khung, eyebrow + tiêu đề nhô lên từng dòng, máy quay suốt 1 → 1.03 đẩy gần cực chậm
//   22–48   thẻ 0: 22 chuẩn bị → 26–42 lật → 42–52 spring dừng hẳn, số co lại, nhãn nhô lên
//   34–60   thẻ 1 (so le 12f)
//   46–72   thẻ 2
//   72–150  hold ~78f sau khi tất cả dừng hẳn (R1), khung cuối là poster ba thẻ kết luận trắng
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, springAt, type } from '../../_fixtures/Look';
import { BRAND } from '../../_fixtures/Brand';

export const CARD_FLIP_REVEAL_DURATION = 150;

const L = LOOKS.graphite;
const GOLD = L.accent2;
const CW = 480;
const CH = 620;
const GAP = 48;
const X0 = (1920 - (CW * 3 + GAP * 2)) / 2; // 192
const Y = 330;
const FLIP0 = 22;
const STAGGER = 12;
const PRE = 4; // khung chuẩn bị
const FLIP = 16; // khung lật
const PEAK_DEG = 194;

const flipEase = bezier(0.55, 0, 0.3, 1);

// Góc lật của thẻ i tại khung f: 0 → −10 (chuẩn bị) → 194 (lật tăng tốc) → 180 (spring dừng hẳn)
const angleAt = (f: number, i: number) => {
  const s = FLIP0 + i * STAGGER;
  if (f < s + PRE) return -10 * ramp(f, s, PRE, EASE.out);
  if (f < s + PRE + FLIP) return mix(-10, PEAK_DEG, ramp(f, s + PRE, FLIP, flipEase));
  return PEAK_DEG - (PEAK_DEG - 180) * springAt(f, s + PRE + FLIP, { damping: 15, stiffness: 190 });
};

const FEATURES = [
  { name: 'Prompt', desc: 'One line in, a whole film out.', value: '3.2×', label: 'faster first cut', bars: [1, 0.31], unit: ['48 min', '15 min'] },
  { name: 'Recipes', desc: 'Camera moves, pre-tuned.', value: '−41%', label: 'time spent keyframing', bars: [1, 0.59], unit: ['6.1 h', '3.6 h'] },
  { name: 'Library', desc: 'Every shot, one search away.', value: '0.2s', label: 'to find the right move', bars: [1, 0.06], unit: ['3.4 s', '0.2 s'] },
];

// ───────────── UI mặt trước (tối màu, chữ lớn) ─────────────
const FrontUI: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const ink = L.ink, ink2 = L.ink2, ink3 = L.ink3;
  if (i === 0) {
    const caret = Math.floor(frame / 9) % 2 === 0;
    return (
      <div style={{ fontSize: 30, lineHeight: 1.42, color: ink2, fontWeight: 450 }}>
        <div style={{ color: ink }}>Make a 30s launch film,</div>
        <div style={{ color: ink }}>
          open on a crash zoom<span style={{ display: 'inline-block', width: 3, height: 34, verticalAlign: -6, background: caret ? GOLD : 'transparent', marginLeft: 2 }} />
          <span style={{ color: alpha(ink, 0.32) }}> and</span>
        </div>
        <div style={{ color: alpha(ink, 0.32) }}>end on the logo sting.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26 }}>
          <div style={{ height: 40, padding: '0 14px', borderRadius: 10, boxShadow: `inset 0 0 0 2px ${alpha(ink, 0.22)}`, display: 'flex', alignItems: 'center', fontFamily: FONT.mono, fontSize: 22, fontWeight: 600, color: ink }}>Tab</div>
          <div style={{ fontSize: 24, color: ink3 }}>to accept</div>
        </div>
      </div>
    );
  }
  if (i === 1) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {['#8a8f99', '#c9b48a', '#6f7480', '#a8acb4'].map((c, k) => (
            <div key={k} style={{ width: 48, height: 48, borderRadius: 24, background: c, marginLeft: k ? -12 : 0, boxShadow: `0 0 0 3px ${L.surface}` }} />
          ))}
          <div style={{ marginLeft: 16, fontSize: 24, color: ink3 }}>Recipe · crash zoom</div>
        </div>
        {['Push 1 → 1.6 in 6f', 'Blur rides the snap', 'Land on the downbeat'].map((t, k) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: k ? 18 : 30 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: k === 0 ? GOLD : alpha(ink, 0.4) }} />
            <div style={{ fontSize: 30, color: ink, fontWeight: 500 }}>{t}</div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div>
      <div style={{ height: 70, borderRadius: 18, background: L.surface2, boxShadow: `inset 0 0 0 1.5px ${alpha(ink, 0.12)}`, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px' }}>
        <svg width={26} height={26} viewBox="0 0 26 26"><circle cx={11} cy={11} r={8} fill="none" stroke={ink2} strokeWidth={2.6} /><path d="M17 17l6 6" stroke={ink2} strokeWidth={2.6} strokeLinecap="round" /></svg>
        <div style={{ fontSize: 30, color: ink, fontWeight: 500 }}>crash zoom</div>
      </div>
      {[['Crash zoom punch', 'Card'], ['Zoom-through', 'Card'], ['Dolly zoom', 'Style']].map(([t, k2], k) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: k ? 14 : 26, padding: '0 6px' }}>
          <div style={{ width: 36, height: 44, borderRadius: 7, background: alpha(ink, k === 0 ? 0.9 : 0.16) }} />
          <div style={{ fontSize: 28, color: k === 0 ? ink : ink2, fontWeight: k === 0 ? 650 : 450 }}>{t}</div>
          <div style={{ marginLeft: 'auto', fontSize: 22, color: ink3 }}>{k2}</div>
        </div>
      ))}
    </div>
  );
};

// Tô màu đón sáng: mặt lệch khỏi chính diện càng nhiều càng tối; khoảng 60–120° có một vệt đón sáng hẹp chạy từ trái sang phải theo góc (chỉ ở gần chỗ cạnh bên mỏng nhất)
const FaceLight: React.FC<{ angle: number; dark: boolean }> = ({ angle, dark }) => {
  const c = Math.abs(Math.cos((angle * Math.PI) / 180));
  const shade = (1 - c) * (dark ? 0.55 : 0.4);
  const band = Math.max(0, 1 - Math.abs(angle - 90) / 34);
  const pos = mix(-20, 120, Math.min(1, Math.max(0, (angle - 56) / 68)));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: shade }} />
      {band > 0.01 && (
        <div style={{
          position: 'absolute', inset: 0, opacity: band * (dark ? 0.5 : 0.35),
          background: `linear-gradient(100deg, rgba(255,255,255,0) ${pos - 12}%, rgba(255,255,255,0.9) ${pos}%, rgba(255,255,255,0) ${pos + 12}%)`,
        }} />
      )}
    </>
  );
};

const FlipCard: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const angle = angleAt(frame, i);
  const f = FEATURES[i];
  const s = FLIP0 + i * STAGGER;
  const lift = Math.max(0, Math.sin((Math.min(180, Math.max(0, angle)) * Math.PI) / 180));
  const land = s + PRE + FLIP;
  const num = springAt(frame, land - 2, { damping: 18, stiffness: 160 });
  const lab = ramp(frame, land + 2, 14, EASE.snappy);
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 1600 }}>
      <div style={{
        position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
        transform: `translateZ(${(lift * 60).toFixed(2)}px) rotateY(${angle.toFixed(3)}deg)`,
      }}>
        {/* Mặt trước: thẻ tính năng tối màu */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 34, overflow: 'hidden',
          background: `linear-gradient(180deg, #1d1e22 0%, ${L.surface} 48%, #111214 100%)`,
          boxShadow: `inset 0 0 0 1.5px ${alpha('#ffffff', 0.09)}, inset 0 2px 0 ${alpha('#ffffff', 0.08)}`,
          fontFamily: FONT.sans,
        }}>
          <div style={{ position: 'absolute', left: 40, top: 40, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 600, color: L.ink3 }}>0{i + 1}</div>
            <div style={{ ...type(22, 700, { caps: true }), color: L.ink2, letterSpacing: '0.16em' }}>Feature</div>
          </div>
          <div style={{ position: 'absolute', left: 40, right: 40, top: 112 }}>
            <FrontUI i={i} frame={frame} />
          </div>
          <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40 }}>
            <div style={{ ...type(52, 750), color: L.ink }}>{f.name}</div>
            <div style={{ ...type(28, 450), color: L.ink2, marginTop: 10 }}>{f.desc}</div>
          </div>
          <FaceLight angle={angle} dark />
        </div>
        {/* Mặt sau: thẻ kết luận sứ trắng */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 34, overflow: 'hidden',
          background: 'linear-gradient(180deg, #fbfaf7 0%, #f1f0ec 100%)',
          boxShadow: `inset 0 0 0 1.5px rgba(0,0,0,0.06), inset 0 2px 0 rgba(255,255,255,0.9)`,
          fontFamily: FONT.sans, color: '#0d0d0f',
        }}>
          <div style={{ position: 'absolute', left: 40, top: 40, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: '#b8925a' }} />
            <div style={{ ...type(22, 700, { caps: true }), color: '#6b6a66', letterSpacing: '0.16em' }}>{f.name}</div>
          </div>
          {/* Thanh đối chiếu: trước / sau khi dùng (chỉ mọc ra sau khi dừng hẳn) */}
          <div style={{ position: 'absolute', left: 40, right: 40, top: 112 }}>
            {(['Before', `With ${BRAND.short}`] as const).map((t, k) => {
              const g = k === 0 ? 1 : ramp(frame, land + 4, 18, EASE.snappy);
              const w = k === 0 ? f.bars[0] : mix(f.bars[0], f.bars[1], g);
              return (
                <div key={t} style={{ marginTop: k ? 26 : 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <div style={{ ...type(22, 700, { caps: true }), color: k ? '#0d0d0f' : '#8a8984', letterSpacing: '0.14em' }}>{t}</div>
                    <div style={{ marginLeft: 'auto', fontFamily: FONT.mono, fontSize: 24, fontWeight: 600, color: k ? '#0d0d0f' : '#8a8984', opacity: k ? lab : 1 }}>{f.unit[k]}</div>
                  </div>
                  <div style={{ height: 16, borderRadius: 8, marginTop: 10, background: 'rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                    <div style={{ width: `${(w * 100).toFixed(2)}%`, height: '100%', borderRadius: 8, background: k ? '#0d0d0f' : 'rgba(0,0,0,0.18)' }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 36, right: 30, bottom: 128 }}>
            <div style={{
              ...type(158, 800), letterSpacing: '-0.06em', lineHeight: 0.9, color: '#0d0d0f', whiteSpace: 'nowrap',
              transform: `scale(${mix(1.08, 1, num).toFixed(4)})`, transformOrigin: 'left bottom',
            }}>{f.value}</div>
          </div>
          <div style={{
            position: 'absolute', left: 40, right: 40, bottom: 48, ...type(34, 550), color: '#3d3c39',
            opacity: lab, transform: `translateY(${((1 - lab) * 14).toFixed(2)}px)`,
          }}>{f.label}</div>
          <FaceLight angle={180 - angle} dark={false} />
        </div>
      </div>
    </div>
  );
};

export const CardFlipReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const push = 1 + 0.03 * ramp(frame, 0, 150, EASE.smooth);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: -0.05 }} fill={{ x: 0.5, y: 1.1 }} horizon={0.88} intensity={0.9}>
        {/* Sàn gương: mặt phản chiếu hơi sáng hơn bên dưới đường chân trời */}
        <div style={{
          position: 'absolute', left: 0, right: 0, top: Y + CH, bottom: 0,
          background: `linear-gradient(180deg, ${alpha('#ffffff', 0.035)} 0%, ${alpha('#ffffff', 0)} 60%)`,
          borderTop: `1px solid ${alpha('#ffffff', 0.06)}`,
        }} />
      </Stage>
      <AbsoluteFill style={{ transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 60%' }}>
        {/* Tiêu đề */}
        <div style={{ position: 'absolute', left: X0, top: 118, fontFamily: FONT.sans }}>
          <div style={{ ...type(26, 700, { caps: true }), color: GOLD, letterSpacing: '0.18em' }}>
            <TextReveal text={`${BRAND.name} · Launch results`} by="word" variant="blur" start={0} each={14} gap={2} />
          </div>
          <div style={{ ...type(84, 760), color: L.ink, marginTop: 18 }}>
            <TextReveal text="Three features. Three outcomes." by="word" variant="rise" start={2} each={18} gap={2.5} />
          </div>
        </div>
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            {/* Bản phản chiếu: cùng một thẻ lật gương theo chiều dọc, mặt nạ mờ dần */}
            <div style={{
              position: 'absolute', left: X0 + i * (CW + GAP), top: Y + CH + 6, width: CW, height: CH,
              transform: 'scaleY(-1)', transformOrigin: 'center', opacity: 0.22,
              WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 26%)',
              maskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 26%)',
            }}>
              <FlipCard i={i} frame={frame} />
            </div>
            {/* Bóng tiếp đất */}
            <div style={{
              position: 'absolute', left: X0 + i * (CW + GAP) + 30, width: CW - 60, top: Y + CH - 18, height: 36, borderRadius: '50%',
              background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.7), rgba(0,0,0,0) 70%)',
              transform: `scaleX(${Math.max(0.12, Math.abs(Math.cos((angleAt(frame, i) * Math.PI) / 180))).toFixed(3)})`,
            }} />
            <div style={{ position: 'absolute', left: X0 + i * (CW + GAP), top: Y, width: CW, height: CH }}>
              <FlipCard i={i} frame={frame} />
            </div>
          </React.Fragment>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
