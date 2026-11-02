// Kết hợp: cuộn dài phanh gấp × tâm ngắm cắn khớp (brake-reticle-lock)
// Danh sách changelog dài lướt từ dưới lên với tốc độ cao (nước rút tăng tốc→giảm tốc mạnh 9f kèm vọt 30px bật lại),
// frame phanh gấp (BRAKE=59) cùng frame bốn góc chữ L bay vào từ bốn hướng ngoài khung, back-out overshoot cắn khớp
// bốn góc của mục điểm dừng khoá; mục đồng bộ highlight + nhãn nhỏ bật ra bên phải.
// Điểm sống còn của kết hợp: frame cắn khớp của góc và frame phanh gấp của danh sách phải cộng hưởng cùng frame (đều khởi động tại f=59), lệch ra là thoái hoá.
// Keyframe: 0–12 tĩnh ban đầu → 12–50 nước rút tăng tốc (đoạn tốc độ blur) → 50–59 giảm tốc mạnh vọt quá →
// 59 phanh gấp+góc bay vào → 59–72 cắn khớp bật lại/highlight/nhãn → 75–150 tĩnh thật 75f.
// Frame tất định, không có nguồn ngẫu nhiên.
//
// Nâng chất cảm: hàng khung xương xám đổi thành changelog chân thực (icon loại / tiêu đề / mô tả / phiên bản / ngày, thời gian tăng dần từ trên xuống),
// điểm dừng v2.41 có nội dung chất lượng xuất bản; thanh trên khung xương đổi thành thanh trên của ứng dụng thật; blur đẳng hướng đổi thành SpeedBlur dọc theo hướng cuộn;
// góc từ góc đậm mực 8px đổi thành góc L đầu tròn màu nhấn 6px, đoạn bay vào theo tốc độ của chính nó cho motion blur định hướng; hàng điểm dừng thêm viền màu nhấn +
// bóng nâng lên, các hàng còn lại tối đi 0.38; nhãn 0.6→1 bật ra kèm chấm xung; nền sáng ánh sáng mềm + mờ dần trên dưới + hạt.
import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, FONT, Grain, SpeedBlur, innerHighlight, softShadow, tracking } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

const SCROLL_START = 12;
const BRAKE = 59;
const DUR = 150;
export const BRAKE_RETICLE_LOCK_DURATION = DUR;

const PITCH = 156; // chiều cao hàng 120 + khoảng cách 36
const ROW_H = 120;
const TARGET_ROW = 30;
const FINAL_SCROLL = TARGET_ROW * PITCH - 480; // top của mục điểm dừng rơi tại y=480 trên màn hình
const LIST_X = 360;
const LIST_W = 1200;

// Vị trí cuộn: 12–50 nước rút tăng tốc (sin-in, càng cuộn càng nhanh) → 50–59 giảm tốc mạnh vọt quá 30px →
// 59–63 bật lại lắng xuống. Frame 59 là frame phanh gấp (lần đầu dừng/đảo chiều).
const scrollAt = (f: number): number => {
  if (f <= SCROLL_START) return 0;
  if (f <= 50) {
    return interpolate(f, [SCROLL_START, 50], [0, FINAL_SCROLL - 430], {
      easing: Easing.in(Easing.sin),
    });
  }
  if (f <= BRAKE) {
    return interpolate(f, [50, BRAKE], [FINAL_SCROLL - 430, FINAL_SCROLL + 30], {
      easing: Easing.out(Easing.cubic),
    });
  }
  return interpolate(f, [BRAKE, BRAKE + 4], [FINAL_SCROLL + 30, FINAL_SCROLL], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
};

// ── Nội dung giả: bản ghi phát hành của brand mẫu thời gian tăng dần từ trên xuống, dòng thứ 30 = v2.41 Motion workbench ──
const TITLES = [
  'Crash zoom shot card', 'Faster Remotion renders', 'Audio drift on long renders', 'Beat grid from any BGM',
  'Dolly zoom shot card', 'Real page captures', 'Caption timing at 60 fps', 'Gallery style filters', 'Whip pans',
  'Ink Press template', 'Improved SFX ducking', 'Blur seam on 4K export', 'Storyboard from a prompt', 'Inline shot previews',
  'Poster frame picker', 'Parallax depth layers', 'Font fallback in titles', 'Beat-synced flash cuts', 'Film grain overlay',
  'Lower thirds', 'Faster cold render', 'Mask edge on Safari', 'Showcase gallery', 'Light leaks', 'Per-shot color looks',
  'Offline asset cache', 'Cursor path smoothing', 'Timeline markers', 'Typing code block card', 'JianYing export',
  'Motion workbench', 'Vertical 9:16 cuts', 'Brand kit import', 'Shot A/B compare', 'Multi-track SFX',
  'Batch renders', 'Review links', 'Voiceover sync',
];
const DESCS = [
  'Rolled out to every project.', 'Now 3× faster on long films.', 'Fixed for macOS and Linux.', 'Ships with the skill today.',
];
// Loại: màu icon + hình chữ
const KIND = [
  { name: 'Feature', tint: 'rgba(91,99,211,0.12)', ink: '#4a51b8', glyph: '✦' },
  { name: 'Improved', tint: 'rgba(22,150,110,0.12)', ink: '#137a5a', glyph: '↗' },
  { name: 'Fix', tint: 'rgba(20,22,28,0.06)', ink: '#5d5f66', glyph: '✓' },
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

const Row: React.FC<{ i: number; highlight: number; dim: number }> = ({ i, highlight, dim }) => {
  const isTarget = i === TARGET_ROW;
  const k = KIND[isTarget ? 0 : (i * 7) % 3];
  const later = i > TARGET_ROW;
  return (
    <div
      style={{
        position: 'absolute',
        top: i * PITCH,
        left: 0,
        width: LIST_W,
        height: ROW_H,
        background: '#ffffff',
        border: `1px solid ${G.hairline}`,
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '0 32px',
        boxSizing: 'border-box',
        boxShadow:
          `${innerHighlight(0.9)}, ${softShadow(3 + 20 * highlight, { strength: 1 + 0.6 * highlight })}` +
          (highlight > 0 ? `, 0 0 0 ${(2 * highlight).toFixed(2)}px rgba(91,99,211,${(0.85 * highlight).toFixed(3)})` : ''),
        opacity: 1 - 0.62 * dim,
        fontFamily: FONT.sans,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          flexShrink: 0,
          borderRadius: 14,
          background: isTarget ? `linear-gradient(180deg, #7178e6, ${G.accent})` : k.tint,
          color: isTarget ? '#fff' : k.ink,
          display: 'grid',
          placeItems: 'center',
          fontSize: 26,
          fontWeight: 700,
          boxShadow: isTarget ? 'inset 0 1px 0 rgba(255,255,255,0.35)' : 'none',
        }}
      >
        {k.glyph}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: isTarget ? 36 : 30, fontWeight: isTarget ? 700 : 600, color: later ? G.ink3 : G.ink1, letterSpacing: tracking(30), whiteSpace: 'nowrap' }}>
          {TITLES[i % TITLES.length]}
        </div>
        <div style={{ marginTop: 6, fontSize: 24, color: G.ink2, whiteSpace: 'nowrap' }}>
          {isTarget ? 'Every shot, tuned in one place.' : later ? 'Planned for Q4.' : DESCS[i % DESCS.length]}
        </div>
      </div>
      <div style={{ flexShrink: 0, fontFamily: FONT.mono, fontSize: 22, color: G.ink3, fontVariantNumeric: 'tabular-nums' }}>
        {later ? '—' : `v2.${11 + i}`}
      </div>
      <div style={{ flexShrink: 0, width: 96, textAlign: 'right', fontSize: 22, color: G.ink3, fontVariantNumeric: 'tabular-nums' }}>
        {isTarget ? 'Today' : later ? 'Q4' : `${MONTHS[Math.floor((i / TARGET_ROW) * 9)]} ${1 + ((i * 11) % 27)}`}
      </div>
    </div>
  );
};

// Góc chữ L: góc vuông gồm hai cạnh đầu tròn màu nhấn
const Corner: React.FC<{ flip: [number, number]; style: React.CSSProperties }> = ({ flip, style }) => (
  <div style={{ position: 'absolute', width: 46, height: 46, transform: `scale(${flip[0]}, ${flip[1]})`, ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 46, height: 6, background: G.accent, borderRadius: 3 }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 6, height: 46, background: G.accent, borderRadius: 3 }} />
  </div>
);

// Tiến độ cắn khớp của góc (back-out overshoot)
const lockAt = (f: number) =>
  interpolate(f, [BRAKE, BRAKE + 9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2.4)),
  });

// Danh sách mờ dần trên dưới (dưới thanh trên / đáy khung hình)
const LIST_MASK = 'linear-gradient(180deg, transparent 72px, #000 170px, #000 960px, transparent 1080px)';

export const BrakeReticleLock: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = scrollAt(f);

  // Đoạn tốc độ blur dọc: quyết định bởi độ dịch giữa các frame liền kề (px/f), đoạn nước rút kéo thành dải màu, phanh dừng là rõ nét
  const v = scroll - scrollAt(Math.max(0, f - 1));

  // Từ frame phanh gấp: highlight 0→1 (6f), các hàng còn lại tối đi (12f)
  const highlight = interpolate(f, [BRAKE, BRAKE + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dim = interpolate(f, [BRAKE + 2, BRAKE + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Toạ độ màn hình của mục điểm dừng (sau khi lắng xuống top=480)
  const rowTopAt = (fr: number) => TARGET_ROW * PITCH - scrollAt(fr);
  const GAP = 10; // vị trí cắn khớp: góc nở ra ngoài 10px
  const rect = (fr: number) => ({ x: LIST_X - GAP, y: rowTopAt(fr) - GAP, w: LIST_W + GAP * 2, h: ROW_H + GAP * 2 });

  const corners: Array<{ ax: 0 | 1; ay: 0 | 1; fromX: number; fromY: number; flip: [number, number] }> = [
    { ax: 0, ay: 0, fromX: -620, fromY: -320, flip: [1, 1] },
    { ax: 1, ay: 0, fromX: 620, fromY: -320, flip: [-1, 1] },
    { ax: 0, ay: 1, fromX: -620, fromY: 320, flip: [1, -1] },
    { ax: 1, ay: 1, fromX: 620, fromY: 320, flip: [-1, -1] },
  ];
  const cornerPos = (c: (typeof corners)[number], fr: number) => {
    const r = rect(fr);
    const fly = 1 - lockAt(fr); // 1=ngoài khung 0=cắn khớp vào vị trí
    return { x: r.x + c.ax * r.w - 23 + c.fromX * fly, y: r.y + c.ay * r.h - 23 + c.fromY * fly };
  };

  // Nhãn nhỏ: 63f bật ra từ bên phải mục (overshoot)
  const tagT = interpolate(f, [BRAKE + 4, BRAKE + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2.6)),
  });
  const tagOp = interpolate(f, [BRAKE + 4, BRAKE + 7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const r = rect(f);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: FONT.sans }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.25 }} vignette={0.16} grain={0} />

      {/* Danh sách dài changelog: cả khối lướt lên, đoạn tốc độ blur dọc */}
      <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: LIST_MASK, maskImage: LIST_MASK }}>
        <SpeedBlur vx={0} vy={v} amount={0.15} max={32}>
          <div style={{ position: 'absolute', left: LIST_X, top: 0, width: LIST_W, height: 1080 }}>
            <div style={{ position: 'absolute', top: -scroll, left: 0, width: LIST_W, height: 40 * PITCH }}>
              {Array.from({ length: 38 }).map((_, i) => (
                <Row key={i} i={i} highlight={i === TARGET_ROW ? highlight : 0} dim={i === TARGET_ROW ? 0 : dim} />
              ))}
            </div>
          </div>
        </SpeedBlur>
      </div>

      {/* Thanh trên (không cuộn theo) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 72,
          background: 'rgba(250,250,249,0.92)',
          borderBottom: `1px solid ${G.hairline}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 40px',
          gap: 16,
          boxSizing: 'border-box',
          zIndex: 3,
        }}
      >
        <BrandMark size={32} tone="light" />
        <div style={{ fontFamily: BRAND.font, fontSize: 24, fontWeight: 700, color: G.ink1, letterSpacing: '0.03em' }}>{BRAND.name}</div>
        <div style={{ fontSize: 24, color: G.ink3 }}>/</div>
        <div style={{ fontSize: 24, fontWeight: 550, color: G.ink2 }}>Changelog</div>
        <div
          style={{
            marginLeft: 'auto',
            width: 38,
            height: 38,
            borderRadius: 19,
            background: '#e4e5ea',
            color: G.ink2,
            fontSize: 15,
            fontWeight: 700,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          JL
        </div>
      </div>

      {/* Góc tâm ngắm: gắn cùng frame phanh gấp (điểm sống còn của kết hợp: cộng hưởng cùng frame với lúc phanh dừng); đoạn bay vào motion blur định hướng */}
      {f >= BRAKE &&
        corners.map((c, i) => {
          const p = cornerPos(c, f);
          const q = cornerPos(c, f - 1);
          return (
            <SpeedBlur key={i} vx={p.x - q.x} vy={p.y - q.y} amount={0.1} max={18}>
              <Corner
                flip={c.flip}
                style={{ left: p.x, top: p.y, opacity: Math.min(1, lockAt(f) * 3 + 0.35) }}
              />
            </SpeedBlur>
          );
        })}

      {/* Nhãn nhỏ bật ra bên cạnh */}
      {f >= BRAKE + 4 && (
        <div
          style={{
            position: 'absolute',
            left: r.x + r.w + 28,
            top: r.y + r.h / 2 - 28,
            height: 56,
            transform: `scale(${(0.6 + 0.4 * tagT).toFixed(4)})`,
            transformOrigin: 'left center',
            opacity: tagOp,
            padding: '0 24px 0 22px',
            borderRadius: 28,
            background: G.ink1,
            boxShadow: softShadow(12, { strength: 1.4 }),
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontWeight: 650,
            fontSize: 26,
            letterSpacing: tracking(26),
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 5, background: '#67d17c', boxShadow: '0 0 0 4px rgba(103,209,124,0.22)' }} />
          Just shipped
        </div>
      )}
      <Grain opacity={0.05} />
    </div>
  );
};
