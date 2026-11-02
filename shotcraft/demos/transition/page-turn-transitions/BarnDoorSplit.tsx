// Màn nứt hai cánh cửa (barn-door-split-reveal) — trang cũ nứt từ chính giữa thành hai cánh cửa tăng tốc mở ra hai bên nhường chỗ, trang mới từ khe cửa đón lên.
//
// Thiết kế lại vòng hai (than hồng · phát hành thay phiên bản):
// - look = ember (đen ấm · cam). Ngữ nghĩa là "cũ mới thay phiên": trang cũ = bản hiện hành của brand mẫu "Brand 3" (số phiên bản minh hoạ),
//   xám lạnh, không màu nhấn, như một tấm kim loại đã tắt lửa; trang mới = poster phát hành "Brand 4", sân khấu đen ấm + cam than hồng, trước eyebrow treo biểu tượng brand mẫu.
//   Hai trang cùng bố cục, cùng vị trí (eyebrow / wordmark 220px / phụ đề / ba số liệu), nên cửa vừa mở thì chỗ của số "3" là số "4" đứng — quan hệ thay thế đọc ra ngay.
// - Cửa là tấm bản có độ dày: mặt cắt 10px ở mép trong được ánh sáng khe cửa chiếu sáng (viền sáng màu cam), mặt cửa gần khe nứt bị ánh sáng nhuộm ấm;
//   qua khe cửa lộ ra ánh sáng của trang mới — trước hết một đường sáng mảnh như sợi tóc vẽ từ điểm giữa lên xuống (báo trước điểm nứt), rồi mở ra một khe sáng,
//   khi cửa trượt đi thì trang mới mang theo một chùm quá sáng (blend screen, giảm dần khi cửa xa dần) hiện hình.
// - Chuyển động: khe nứt mở trước ease-in (chuẩn bị) nối cửa tăng tốc ease-in 1000px ("nhường chỗ" chứ không phải "bị đẩy đi"), gắn motion blur ngang theo tốc độ;
//   trang mới 1.08→1 đón lên (snappy, muộn cửa 2f mới bắt đầu); sau khi dừng phụ đề nhô lên từng từ, ba số liệu cuộn từ giá trị cũ sang giá trị mới
//   (render 64s → 11.8s, keyframe làm tay 12 → 0: bản thân con số nói ra "bản mới đỡ việc hơn", đều là giá trị minh hoạ).
//
// Bảng thời gian (30fps, tổng 150f):
//   0–24    dựng trang cũ: poster xám lạnh, máy quay đẩy gần cực chậm 1→1.015; khung 0 đã là hình hoàn chỉnh
//   20–30   báo trước: đường sáng mảnh ở khe giữa vẽ từ điểm giữa lên xuống (snappy 10f), mặt hai cánh cửa bị ánh sáng nhuộm ấm
//   30–40   chuẩn bị: khe ease-in mở rộng 0→16px, khe sáng sáng lên
//   40–64   chuyển động chính: hai cánh cửa mỗi bên translateX ∓1000 (ease-in 24f) + motion blur ngang
//   42–78   trang mới 1.08→1 đón lên (snappy 36f); chùm quá sáng giảm dần 40–74
//   64–110  nối tiếp: phụ đề nhô lên từng từ (64), ba số liệu so le cuộn sang giá trị mới (72–104)
//   110–150 hold: than hồng từ từ trôi lên, ánh sáng wordmark thở, máy quay đẩy gần cực chậm 1.8%, khung cuối là poster phát hành hoàn chỉnh
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, bezier, mix, ramp, velocity } from '../../_fixtures/Polish';
import { Dust, LOOKS, Stage, TextReveal, alpha, glow, stagger, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const BARN_DOOR_SPLIT_DURATION = 150;

const L = LOOKS.ember;
// Trang cũ: tấm kim loại xám lạnh (cố ý không dùng màu nhấn)
const OLD = { bg0: '#1d1f23', bg1: '#141518', ink: '#9a9ea7', ink2: '#6f737b', ink3: '#4a4d54', line: 'rgba(255,255,255,0.07)' };

const CRACK = 20; // đường sáng mảnh bắt đầu
const GAP = 30; // khe mở trước bắt đầu
const SLIDE = 40; // cửa bắt đầu tăng tốc
const SLIDE_D = 24;
const SLIDE_EASE = bezier(0.42, 0, 0.8, 0.25); // ease-in (≈cubic-in nhưng mạnh hơn): thấy được lúc xuất phát, càng đi càng nhanh, không phải đến khung cuối mới biến mất

const gapAt = (f: number) => 16 * ramp(f, GAP, 10, EASE.exit);
const slideAt = (f: number) => 1000 * ramp(f, SLIDE, SLIDE_D, SLIDE_EASE);
const doorAt = (f: number) => gapAt(f) / 2 + slideAt(f); // lượng dịch ra ngoài của mỗi cánh

// Ba số liệu: giá trị cũ → giá trị mới (giá trị minh hoạ)
const STATS = [
  { from: 64, to: 11.8, dec: 1, unit: 's', label: 'Median render' },
  { from: 12, to: 0, dec: 0, unit: '', label: 'Manual keyframes' },
  { from: 6, to: 30, dec: 0, unit: '', label: 'Preview fps' },
];

// Khung bố cục dùng chung của hai trang: eyebrow / wordmark / phụ đề / hàng số liệu (cùng vị trí = quan hệ thay thế)
const Layout: React.FC<{
  kicker: React.ReactNode; mark: React.ReactNode; sub: React.ReactNode; stats: React.ReactNode;
}> = ({ kicker, mark, sub, stats }) => (
  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT.sans }}>
    <div style={{ marginTop: 214, height: 40 }}>{kicker}</div>
    <div style={{ marginTop: 26, height: 230, display: 'flex', alignItems: 'center' }}>{mark}</div>
    <div style={{ marginTop: 34, height: 60 }}>{sub}</div>
    <div style={{ marginTop: 92 }}>{stats}</div>
  </div>
);

const StatRow: React.FC<{ cells: { value: string; label: string; color: string; labelColor: string; line: string; o?: number; y?: number }[] }> = ({ cells }) => (
  <div style={{ display: 'flex', gap: 56 }}>
    {cells.map((c, k) => (
      <div key={k} style={{ width: 300, borderTop: `1px solid ${c.line}`, paddingTop: 26, opacity: c.o ?? 1, transform: `translateY(${(c.y ?? 0).toFixed(2)}px)` }}>
        <div style={{ ...type(72, 700), color: c.color, letterSpacing: '-0.04em' }}>{c.value}</div>
        <div style={{ ...type(30, 500), color: c.labelColor, marginTop: 10 }}>{c.label}</div>
      </div>
    ))}
  </div>
);

// Trang cũ: Brand 3 (poster xám lạnh)
const OldPage: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 60% at 50% 30%, #25272c 0%, ${OLD.bg0} 45%, ${OLD.bg1} 100%)` }}>
    {/* Vân ngang mảnh trên mặt tấm: chất liệu kim loại xước (rất nhạt) */}
    <div style={{ position: 'absolute', inset: 0, opacity: 0.5, background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.012) 0px, rgba(255,255,255,0.012) 1px, transparent 1px, transparent 4px)' }} />
    <Layout
      kicker={<span style={{ ...type(30, 650, { caps: true }), letterSpacing: '0.22em', color: OLD.ink3 }}>Current release</span>}
      mark={<span style={{ ...type(220, 760), color: OLD.ink, letterSpacing: '-0.055em' }}>{BRAND.short} 3</span>}
      sub={<span style={{ ...type(48, 450), color: OLD.ink2 }}>Shot recipes for product films.</span>}
      stats={<StatRow cells={STATS.map((s) => ({
        value: `${s.from.toFixed(s.dec)}${s.unit}`, label: s.label, color: OLD.ink, labelColor: OLD.ink3, line: OLD.line,
      }))} />}
    />
  </div>
);

// Trang mới: Brand 4 (poster phát hành trên sân khấu than hồng)
const NewPage: React.FC<{ frame: number }> = ({ frame }) => {
  const statP = (k: number) => ramp(frame, 72 + stagger(k, 3, 12, EASE.out), 26, EASE.snappy);
  const breath = 0.85 + 0.15 * Math.sin(frame / 16);
  return (
    <>
      <Layout
        kicker={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}>
            <BrandMark size={44} tone="dark" />
            <span style={{ ...type(30, 700, { caps: true }), letterSpacing: '0.22em', color: L.accent }}>Introducing</span>
          </span>
        }
        mark={
          <span style={{ ...type(220, 800), letterSpacing: '-0.055em', color: L.ink, position: 'relative' }}>
            {BRAND.short}{' '}
            <span style={{
              backgroundImage: `linear-gradient(180deg, ${L.accent2} 0%, ${L.accent} 70%, #e0471a 100%)`,
              WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
              filter: `drop-shadow(0 0 ${(30 * breath).toFixed(1)}px ${alpha(L.accent, 0.55)})`,
            }}>4</span>
          </span>
        }
        sub={
          <span style={{ ...type(48, 450), color: L.ink2 }}>
            <TextReveal text="One prompt to a finished promo." start={64} by="word" variant="rise" each={18} gap={3} />
          </span>
        }
        stats={<StatRow cells={STATS.map((s, k) => {
          const p = statP(k);
          const v = mix(s.from, s.to, p);
          return {
            value: `${v.toFixed(s.dec)}${s.unit}`, label: s.label,
            color: L.ink,
            labelColor: L.ink2, line: alpha(L.accent, 0.35),
            o: ramp(frame, 66 + k * 4, 12, EASE.out), y: mix(18, 0, ramp(frame, 66 + k * 4, 18, EASE.snappy)),
          };
        })} />}
      />
    </>
  );
};

// Cửa: trong viewport rộng 960 đặt cả một trang cũ (lớp trong của cửa phải dịch trái 960 để khớp ghép) + mặt cắt mép trong + ánh sáng nhuộm của khe nứt
// (cửa không đổ bóng lên trang mới: ánh sáng đến từ sau cửa, bóng đổ về phía máy quay, đổ vào khe cửa chỉ làm ánh sáng xám đi)
const Door: React.FC<{ side: 'left' | 'right'; offset: number; light: number; edge: number }> = ({ side, offset, light, edge }) => {
  const inner = side === 'left' ? 'right' : 'left';
  const toward = side === 'left' ? 'to left' : 'to right';
  return (
    <div style={{
      position: 'absolute', top: 0, left: side === 'left' ? 0 : 960, width: 960, height: 1080, overflow: 'hidden',
      transform: `translateX(${side === 'left' ? -offset : offset}px)`,
    }}>
      <div style={{ position: 'absolute', top: 0, left: side === 'left' ? 0 : -960, width: 1920, height: 1080 }}>
        <OldPage />
      </div>
      {/* Mặt cửa bị ánh sáng khe nứt nhuộm ấm: sát khe sáng nhất, ra ngoài 520px giảm dần */}
      {light > 0.01 && (
        <div style={{
          position: 'absolute', top: 0, bottom: 0, [inner]: 0, width: 620, mixBlendMode: 'screen', opacity: light,
          background: `linear-gradient(${toward}, ${alpha(L.light, 0.5)} 0%, ${alpha(L.light, 0.14)} 30%, ${alpha(L.light, 0)} 100%)`,
        }} />
      )}
      {/* Mặt cắt tấm vật liệu: dải dày 10px, được ánh sáng khe cửa chiếu sáng (sáng → ấm → tối) */}
      {edge > 0.01 && (
        <div style={{
          position: 'absolute', top: 0, bottom: 0, [inner]: 0, width: 10, opacity: edge,
          background: `linear-gradient(${toward}, #ffe2c2 0%, ${L.accent} 35%, #5a2410 100%)`,
        }} />
      )}
    </div>
  );
};

export const BarnDoorSplit: React.FC = () => {
  const frame = useCurrentFrame();
  const door = doorAt(frame);
  const vx = velocity(doorAt, frame);

  // Đường sáng báo trước: vẽ từ điểm giữa lên xuống; khe vừa mở ra là nhập vào khe sáng
  const crack = ramp(frame, CRACK, 10, EASE.snappy);
  const seamLight = ramp(frame, CRACK, 12, EASE.out); // ánh sáng nhuộm mặt cửa / độ sáng mặt cắt
  const edge = frame >= GAP ? 1 : 0;
  // Chùm quá sáng: giảm dần khi cửa xa dần
  const flash = ramp(frame, GAP, 12, EASE.exit) * (1 - ramp(frame, SLIDE + 6, 30, EASE.out));
  const bP = ramp(frame, SLIDE + 2, 36, EASE.snappy);
  const bScale = mix(1.08, 1, bP) * mix(1, 1.018, ramp(frame, 78, 72, EASE.smooth)); // sau khi dừng lại đẩy gần cực chậm thêm, đoạn hold không "chết"
  const push = mix(1, 1.015, ramp(frame, 0, SLIDE, EASE.smooth));
  const doorsGone = frame > SLIDE + SLIDE_D;
  const showNew = frame >= GAP;
  // Ánh sáng nhuộm mặt cửa: yếu dần sau khi cửa trượt mở (cửa càng xa nguồn sáng càng tối)
  const doorLight = seamLight * (1 - ramp(frame, SLIDE, 14, EASE.out) * 0.6);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: L.bg[2] }}>
      {/* Trang mới: chỉ vẽ một Stage làm nền sân khấu; khe cửa vừa mở mới mount */}
      {showNew && (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${bScale.toFixed(5)})`, transformOrigin: '50% 46%' }}>
          <Stage look={L} keyLight={{ x: 0.5, y: 0.12 }} fill={{ x: 0.5, y: 1.08 }} breathe={0.6}>
            <Dust look={L} count={28} seed={4} drift={0.35} opacity={0.55} color={L.accent2} />
          </Stage>
          {/* Quầng sáng ấm sau wordmark */}
          <div style={{
            position: 'absolute', left: 960 - 700, top: 366 - 260, width: 1400, height: 520,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.16)} 0%, ${alpha(L.accent, 0)} 70%)`,
          }} />
          <NewPage frame={frame} />
          {/* Chùm quá sáng: ánh sáng tràn vào từ khe cửa */}
          {flash > 0.01 && (
            <div style={{
              position: 'absolute', top: 0, bottom: 0, left: 960 - (door + 160), width: 2 * (door + 160), mixBlendMode: 'screen', opacity: flash,
              background: `linear-gradient(90deg, ${alpha(L.light, 0)} 0%, ${alpha(L.light, 0.55)} 40%, ${alpha('#ffe6cc', 0.85)} 50%, ${alpha(L.light, 0.55)} 60%, ${alpha(L.light, 0)} 100%)`,
            }} />
          )}
        </div>
      )}

      {!doorsGone && (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: '50% 50%' }}>
          <SpeedBlur vx={-vx} amount={0.09} max={22}>
            <Door side="left" offset={door} light={doorLight} edge={edge} />
          </SpeedBlur>
          <SpeedBlur vx={vx} amount={0.09} max={22}>
            <Door side="right" offset={door} light={doorLight} edge={edge} />
          </SpeedBlur>
          {/* Báo trước điểm nứt: đường sáng mảnh + glow, vẽ từ điểm giữa lên xuống */}
          {crack > 0 && frame < SLIDE + 4 && (
            <div style={{
              position: 'absolute', left: 960 - 1, top: 0, width: 2, height: 1080, transform: `scaleY(${crack.toFixed(4)})`,
              background: 'linear-gradient(180deg, rgba(255,226,194,0) 0%, #ffe2c2 22%, #fff6ec 50%, #ffe2c2 78%, rgba(255,226,194,0) 100%)',
              boxShadow: glow(L.accent, 0.9), opacity: 1 - ramp(frame, SLIDE, 4, EASE.out),
            }} />
          )}
        </div>
      )}
    </div>
  );
};
