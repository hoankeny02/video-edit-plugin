// Kết hợp: bảng lệnh × gợn sóng sáng/tối (palette-theme-ripple) — thiết kế lại vòng hai: gallery clip mẫu của brand mẫu · tắt đèn
//
// Quyết định thiết kế:
// - Chủ thể: gallery clip mẫu của brand mẫu đầy màn hình (vòng brand thay cho thư viện nhạc hư cấu Overtone, bố cục giữ nguyên từng pixel) —
//   tiêu đề lớn 112px "Gallery", 5 thumbnail cảnh quay procedural 259px (cùng bộ thumbnail này ở hai bản sáng/tối hoàn toàn không đổi, chỉ đổi lớp vỏ UI —
//   chế độ tối của sản phẩm thật chính là như vậy), thanh phát clip mẫu đang xem trước ở dưới đáy. Logo thanh bên = BrandMark "brand mẫu" (đổi sang bản trắng đảo theo theme).
// - look = custom: bản sáng trắng xám sứ lạnh + nhấn đỏ san hô; bản tối than chì gần đen + san hô cùng tông nhưng sáng hơn. Màu nhấn chỉ dành cho trạng thái chọn / tiến độ phát / gợn sóng.
// - Chuỗi nhân quả (điểm sống còn của kết hợp): bảng ⌘K rơi xuống → gõ "dark" theo nhịp tay người (không đều) → Enter → bảng như TV cũ tắt nguồn
//   trước ép dọc thành một vạch sáng, rồi co ngang thành một chấm sáng → chấm sáng ghim tại chỗ 5f → gợn sóng tối **từ chính điểm này** lan ra đổi giao diện.
//   Điểm co = tâm bảng = tâm gợn sóng ORIGIN; frame co xong = frame chấm sáng, frame kết thúc chấm sáng = frame bắt đầu gợn sóng RIPPLE.
// - Gợn sóng: vòng trắng nóng 3px + quầng ngoài san hô + quầng trắng bên trong, thêm một vòng echo nhạt trễ 4f; bản tối co lại từ tâm 1.035→1 để "đứng vững".
//   Sau khi bản tối lắng xuống, bìa album trong nền tối mỗi cái toả một vòng quầng sáng cùng màu (thứ ánh sáng chỉ nhìn thấy ở chế độ tối).
// - Camera: khi gõ đẩy rất chậm về phía bảng (1→1.03), khi gợn sóng lan ra thở ra một hơi lùi về 1, đoạn hold lại đẩy rất chậm 1→1.012.
//
// Bảng thời gian (30fps, tổng 156f):
//   0–10    tĩnh: gallery clip mẫu bản sáng (tiến độ phát vẫn chạy, hình không chết)
//   10–18   tối đi + làm mờ nền (8f EASE.out); 12 bảng rơi xuống bằng spring (damping 17, vọt nhẹ một lần)
//   24–37   gõ d·a·r·k (24/28/31/37, tay người không đều); chữ cái khớp in đậm từng chữ, 37 dòng đầu vào trạng thái chọn
//   46      Enter: dòng đầu chớp một cái, keycap ↵ nhấn xuống
//   48–56   co kiểu tắt nguồn CRT: 48–52 ép dọc thành vạch sáng (ease-in), 52–56 co ngang thành chấm sáng; nền đồng thời bỏ làm mờ
//   56–61   chấm sáng ghim tại ORIGIN (ghim nhân quả)
//   61–95   gợn sóng tối lan ra (34f, ease-out mạnh: khởi đầu mạnh, càng ra mép càng chậm) + vòng echo; camera 1.03→1
//   95–156  hold: bản tối đứng khung, quầng sáng bìa bật lên (95–112), thanh tiến độ tiếp tục chạy, camera 1→1.012
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, Grain, Vignette, bezier, mix, ramp } from '../../_fixtures/Polish';
import { alpha, springAt } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const PALETTE_THEME_RIPPLE_DURATION = 156;

// ───────────── Trục thời gian ─────────────
const DIM0 = 10;
const PANEL_IN = 12;
const TYPE_FRAMES = [24, 28, 31, 37]; // d a r k — nhịp tay người: khởi đầu nhanh, r→k chần chừ một chút
const ENTER = 46;
const SQUASH = 48; // bắt đầu ép vạch dọc
const LINE = 52; // ép thành vạch → bắt đầu co ngang thành chấm
const DOT = 56; // co thành chấm (= frame chấm sáng)
const RIPPLE = 61; // chấm sáng ghim 5f rồi gợn sóng bắt đầu (điểm sống còn của kết hợp: tâm = điểm co)
const RIPPLE_END = 95;
const ORIGIN = { x: 960, y: 452 }; // tâm bảng = điểm co = tâm gợn sóng
const MAX_R = 1260; // từ tâm đến góc xa nhất ≈1150px, chừa biên cho camera đẩy

const QUERY = 'dark';

// ───────────── Hai bộ vỏ (cùng bố cục, ánh xạ từng khoá) ─────────────
type Theme = {
  dark: boolean; bg: string; side: string; surface: string; chip: string; line: string;
  ink: string; ink2: string; ink3: string; accent: string; bar: string;
};
const LIGHT: Theme = {
  dark: false, bg: '#f1f2f4', side: '#e8eaed', surface: '#ffffff', chip: '#e3e6ea', line: 'rgba(15,20,30,0.08)',
  ink: '#0f1217', ink2: '#5a616e', ink3: '#9aa1ad', accent: '#f2483a', bar: 'rgba(248,249,250,0.92)',
};
const DARK: Theme = {
  dark: true, bg: '#0b0d10', side: '#08090b', surface: '#15181c', chip: '#1b1f24', line: 'rgba(255,255,255,0.07)',
  ink: '#f3f4f6', ink2: '#939aa7', ink3: '#59606c', accent: '#ff5f48', bar: 'rgba(16,18,22,0.94)',
};

// ───────────── Thumbnail cảnh quay procedural (dùng chung cho bản sáng/tối, không đổi theo theme) ─────────────
type Album = { t: string; a: string; glow: string; Art: React.FC };
const ArtLowTide: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0f2747 0%, #1d5f74 58%, #e7a874 100%)' }}>
    <div style={{ position: 'absolute', left: '30%', top: '30%', width: '40%', height: '40%', borderRadius: '50%', background: 'radial-gradient(circle at 50% 40%, #ffe6bd, #f7b57a)', boxShadow: '0 0 40px rgba(255,200,140,0.6)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: '62%', bottom: 0, background: 'repeating-linear-gradient(180deg, rgba(10,30,55,0.92) 0px, rgba(10,30,55,0.92) 7px, rgba(255,200,150,0.35) 7px, rgba(255,200,150,0.35) 9px)' }} />
  </div>
);
const ArtPaperMoons: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#f1d8c2' }}>
    <div style={{ position: 'absolute', left: '12%', top: '18%', width: '52%', height: '52%', borderRadius: '50%', background: '#e46a4e' }} />
    <div style={{ position: 'absolute', left: '36%', top: '34%', width: '52%', height: '52%', borderRadius: '50%', background: '#253a63', mixBlendMode: 'multiply' }} />
    <div style={{ position: 'absolute', left: '58%', top: '12%', width: '22%', height: '22%', borderRadius: '50%', background: '#f4b23e' }} />
  </div>
);
const ArtNeonOrchard: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(150deg, #ff2f7d 0%, #ff8a3a 100%)', overflow: 'hidden' }}>
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={0} x2={100} y1={55 + i * i * 0.6} y2={55 + i * i * 0.6} stroke="rgba(255,255,255,0.45)" strokeWidth={0.5} />)}
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={50} y1={55} x2={-50 + i * 20} y2={100} stroke="rgba(255,255,255,0.45)" strokeWidth={0.5} />)}
      <circle cx={50} cy={38} r={17} fill="#ffe14d" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={30} y={40 + i * 4} width={40} height={1.6} fill="#ff4f6e" />)}
    </svg>
  </div>
);
const ArtStaticBloom: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, #2c5a3e, #142b1f)' }}>
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={50 + Math.cos(a) * 17} cy={50 + Math.sin(a) * 17} r={13} fill="#9fe48c" opacity={0.85} style={{ mixBlendMode: 'screen' }} />;
      })}
      <circle cx={50} cy={50} r={9} fill="#f4f8cc" />
    </svg>
  </div>
);
const ArtNightSwim: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#060a14', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: '-20%', transform: 'rotate(-28deg)', background: 'repeating-linear-gradient(90deg, rgba(70,120,255,0.0) 0px, rgba(70,120,255,0.0) 16px, rgba(70,140,255,0.75) 16px, rgba(70,140,255,0.75) 22px)' }} />
    <div style={{ position: 'absolute', right: '16%', top: '14%', width: '16%', height: '16%', borderRadius: '50%', background: '#eef3ff', boxShadow: '0 0 24px rgba(220,230,255,0.8)' }} />
  </div>
);
const ArtGlassHarbor: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #19c3b4 0%, #2a3d9e 100%)' }}>
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      {[14, 24, 34, 44].map((r) => <circle key={r} cx={30} cy={70} r={r} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.2} />)}
    </svg>
  </div>
);

const ALBUMS: Album[] = [
  { t: 'Horizon Push', a: 'Camera · 2.5D', glow: '#f2a46e', Art: ArtLowTide },
  { t: 'Ink Press', a: 'Opening', glow: '#e46a4e', Art: ArtPaperMoons },
  { t: 'Neon Marquee', a: 'Outro', glow: '#ff5a6a', Art: ArtNeonOrchard },
  { t: 'Glow Bloom', a: 'Effects', glow: '#7ed67a', Art: ArtStaticBloom },
  { t: 'Whip Pan', a: 'Transition', glow: '#5c8cff', Art: ArtNightSwim },
];
const ROW2: { Art: React.FC; hue: number }[] = [
  { Art: ArtNightSwim, hue: 140 }, { Art: ArtStaticBloom, hue: -60 }, { Art: ArtLowTide, hue: 40 }, { Art: ArtNeonOrchard, hue: 160 }, { Art: ArtPaperMoons, hue: 180 },
];

// ───────────── Bố cục ─────────────
const SIDE_W = 350;
const MAIN_X = 430;
const MAIN_W = 1920 - MAIN_X - 112;
const TILE_GAP = 36;
const TILE = (MAIN_W - TILE_GAP * 4) / 5;
const ROW1_Y = 300;
const ROW2_Y = ROW1_Y + TILE + 130;
const BAR_H = 124;

// Icon đường nét lưới 16
const Ic: React.FC<{ d: string[]; color: string; size?: number; w?: number }> = ({ d, color, size = 28, w = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ display: 'block', flex: 'none' }}>
    {d.map((p, i) => <path key={i} d={p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />)}
  </svg>
);
const I = {
  play: ['M5 3.5v9l7-4.5z'],
  grid: ['M2.5 2.5h4.5v4.5h-4.5z', 'M9 2.5h4.5v4.5h-4.5z', 'M2.5 9h4.5v4.5h-4.5z', 'M9 9h4.5v4.5h-4.5z'],
  radio: ['M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M4.8 4.8a4.5 4.5 0 0 0 0 6.4', 'M11.2 4.8a4.5 4.5 0 0 1 0 6.4'],
  lib: ['M3 2.5v11', 'M6 2.5v11', 'M9 3l3.5 10'],
  sliders: ['M2.5 4.5h11', 'M2.5 11.5h11', 'M5.5 2.5v4', 'M10.5 9.5v4'],
  list: ['M2.5 4h11', 'M2.5 8h11', 'M2.5 12h7'],
  moon: ['M13 9.6A5.5 5.5 0 1 1 6.4 3a4.4 4.4 0 0 0 6.6 6.6z'],
  half: ['M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z', 'M8 2.5v11'],
  gear: ['M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1'],
  search: ['M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z', 'm10.5 10.5 3 3'],
  prev: ['M4 3.5v9', 'M12.5 3.5v9l-6.5-4.5z'],
  next: ['M12 3.5v9', 'M3.5 3.5v9l6.5-4.5z'],
};

// ───────────── Toàn bộ App (hai bản theme dùng chung một bố cục này) ─────────────
const App: React.FC<{ th: Theme; frame: number; artGlow: number }> = ({ th, frame, artGlow }) => {
  const prog = 0.34 + frame * 0.0009; // tiến độ phát luôn chạy
  return (
    <div style={{ position: 'absolute', inset: 0, background: th.bg, fontFamily: FONT.sans, color: th.ink, overflow: 'hidden' }}>
      {/* Thanh bên */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: SIDE_W, background: th.side, borderRight: `1px solid ${th.line}`, padding: '64px 0 0 104px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 64 }}>
          {/* Logo "brand mẫu": bản sáng khung mực / bản tối khung trắng đảo, vát chéo hổ phách không đổi (bản thân logo không thêm khối nền và gradient) */}
          <BrandMark size={44} tone={th.dark ? 'dark' : 'light'} />
          <span style={{ fontFamily: BRAND.font, fontSize: 34, fontWeight: 700, letterSpacing: '0.01em' }}>{BRAND.short}</span>
        </div>
        {[
          { l: 'Home', i: I.play },
          { l: 'Shot cards', i: I.grid },
          { l: 'Workbench', i: I.sliders },
          { l: 'Gallery', i: I.lib, on: true },
          { l: 'Renders', i: I.list },
        ].map((n) => (
          <div key={n.l} style={{
            display: 'flex', alignItems: 'center', gap: 18, height: 64, marginLeft: -18, marginRight: 34, paddingLeft: 18, borderRadius: 14,
            background: n.on ? (th.dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,20,30,0.06)') : 'transparent',
            color: n.on ? th.ink : th.ink2, fontSize: 28, fontWeight: n.on ? 650 : 500,
          }}>
            <Ic d={n.i} color={n.on ? th.accent : th.ink3} />
            {n.l}
          </div>
        ))}
      </div>

      {/* Khu tiêu đề */}
      <div style={{ position: 'absolute', left: MAIN_X, top: 70, fontSize: 112, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1 }}>Gallery</div>
      <div style={{ position: 'absolute', left: MAIN_X, top: 208, display: 'flex', gap: 12 }}>
        {['All shots', 'Camera', 'Outro', 'Made for you'].map((c, i) => (
          <div key={c} style={{
            padding: '10px 24px', borderRadius: 999, fontSize: 26, fontWeight: i === 0 ? 650 : 500,
            background: i === 0 ? th.ink : th.chip, color: i === 0 ? th.bg : th.ink2,
          }}>{c}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: 112, top: 222, fontSize: 26, color: th.ink3, fontWeight: 500 }}>1080p · 30fps · sorted by recent</div>

      {/* Hàng bìa thứ nhất */}
      {ALBUMS.map((al, i) => {
        const x = MAIN_X + i * (TILE + TILE_GAP);
        return (
          <React.Fragment key={al.t}>
            {th.dark && (
              <div style={{
                position: 'absolute', left: x - 90, top: ROW1_Y - 30, width: TILE + 180, height: TILE + 170,
                background: `radial-gradient(ellipse 50% 50% at 50% 55%, ${alpha(al.glow, 0.5 * artGlow)} 0%, ${alpha(al.glow, 0)} 70%)`,
              }} />
            )}
            <div style={{
              position: 'absolute', left: x, top: ROW1_Y, width: TILE, height: TILE, borderRadius: 18, overflow: 'hidden',
              boxShadow: th.dark ? 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 40px -18px rgba(0,0,0,0.9)' : '0 1px 2px rgba(15,20,30,0.08), 0 18px 36px -18px rgba(15,20,30,0.35)',
            }}>
              <al.Art />
            </div>
            <div style={{ position: 'absolute', left: x, top: ROW1_Y + TILE + 22, fontSize: 30, fontWeight: 650, letterSpacing: '-0.02em' }}>{al.t}</div>
            <div style={{ position: 'absolute', left: x, top: ROW1_Y + TILE + 62, fontSize: 25, color: th.ink2 }}>{al.a}</div>
          </React.Fragment>
        );
      })}
      {/* Hàng bìa thứ hai (bị thanh phát cắt cụt, chỉ tạo chiều sâu) */}
      {ROW2.map((r, i) => (
        <div key={i} style={{
          position: 'absolute', left: MAIN_X + i * (TILE + TILE_GAP), top: ROW2_Y, width: TILE, height: TILE, borderRadius: 18, overflow: 'hidden',
          filter: `hue-rotate(${r.hue}deg) saturate(0.85)`,
        }}>
          <r.Art />
        </div>
      ))}

      {/* Thanh đang phát */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, height: BAR_H, background: th.bar, borderTop: `1px solid ${th.line}`,
        display: 'flex', alignItems: 'center', padding: '0 104px 0 104px', boxSizing: 'border-box',
        boxShadow: th.dark ? '0 -20px 40px rgba(0,0,0,0.5)' : '0 -16px 40px rgba(15,20,30,0.06)',
      }}>
        <div style={{ position: 'relative', width: 76, height: 76, borderRadius: 12, overflow: 'hidden', flex: 'none' }}><ArtGlassHarbor /></div>
        <div style={{ marginLeft: 22, width: 330 }}>
          <div style={{ fontSize: 28, fontWeight: 650, letterSpacing: '-0.02em' }}>Launch Film</div>
          <div style={{ fontSize: 23, color: th.ink2, marginTop: 4 }}>Preview · Shot 04</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginLeft: 120 }}>
          <Ic d={I.prev} color={th.ink2} size={30} w={1.8} />
          <div style={{ width: 66, height: 66, borderRadius: 33, background: th.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={26} height={26} viewBox="0 0 16 16"><rect x={4} y={3} width={2.6} height={10} rx={1} fill={th.bg} /><rect x={9.4} y={3} width={2.6} height={10} rx={1} fill={th.bg} /></svg>
          </div>
          <Ic d={I.next} color={th.ink2} size={30} w={1.8} />
        </div>
        <div style={{ marginLeft: 70, flex: 1, display: 'flex', alignItems: 'center', gap: 20, fontSize: 22, color: th.ink3, fontVariantNumeric: 'tabular-nums' }}>
          <span>{`0:${String(Math.floor(22 + frame / 30)).padStart(2, '0')}`}</span>
          <div style={{ position: 'relative', flex: 1, height: 6, borderRadius: 3, background: th.chip }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog * 100}%`, borderRadius: 3, background: th.accent, boxShadow: th.dark ? `0 0 12px ${alpha(th.accent, 0.6)}` : 'none' }} />
          </div>
          <span style={{ marginRight: 4 }}>0:48</span>
        </div>
      </div>
    </div>
  );
};

const Kbd: React.FC<{ children: React.ReactNode; on?: number; press?: number }> = ({ children, on = 0, press = 0 }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 40, height: 40, padding: '0 10px', boxSizing: 'border-box',
    borderRadius: 9, fontSize: 21, fontWeight: 600, color: on > 0.5 ? '#ffffff' : '#7a818d',
    background: on > 0.5 ? 'rgba(255,255,255,0.22)' : '#eef0f3',
    boxShadow: on > 0.5 ? `inset 0 ${-2 + press * 2}px 0 rgba(0,0,0,0.18)` : 'inset 0 -2px 0 rgba(15,20,30,0.08), inset 0 0 0 1px rgba(15,20,30,0.06)',
    transform: `translateY(${(press * 2).toFixed(2)}px)`,
  }}>{children}</span>
);

const RIPPLE_EASE = bezier(0.2, 0.55, 0.3, 1); // ease-out mạnh: khởi đầu mạnh, càng ra mép càng chậm (nhưng hình tròn vẫn đọc được suốt)

export const PaletteThemeRipple: React.FC = () => {
  const f = useCurrentFrame();

  // ── Nền tối đi / làm mờ: có hiệu lực khi bảng hiện, đồng thời rút đi khi co ──
  const dim = ramp(f, DIM0, 8, EASE.out) * (1 - ramp(f, SQUASH, DOT - SQUASH, EASE.swift));

  // ── Bảng: spring rơi xuống → co kiểu tắt nguồn CRT (Y trước X sau) ──
  const drop = f < PANEL_IN ? 0 : springAt(f, PANEL_IN, { damping: 17, stiffness: 190 });
  const sy = f < SQUASH ? 1 : mix(1, 0.012, ramp(f, SQUASH, LINE - SQUASH, EASE.exit));
  const sx = f < LINE ? 1 : mix(1, 0.008, ramp(f, LINE, DOT - LINE, EASE.exit));
  const collapsing = f >= SQUASH;
  const contentO = 1 - ramp(f, SQUASH, 3, EASE.linear); // nội dung tắt trước khi bị ép dẹt
  const glare = ramp(f, SQUASH, LINE - SQUASH, EASE.linear); // trong lúc ép dẹt bảng càng lúc càng trắng nóng
  const panelMounted = f >= PANEL_IN && f < DOT;

  // ── Nhập ──
  const typed = TYPE_FRAMES.filter((t) => f >= t).length;
  const charIn = (i: number) => ramp(f, TYPE_FRAMES[i], 4, EASE.snappy);
  const selT = ramp(f, TYPE_FRAMES[3], 5, EASE.out);
  const enterPress = ramp(f, ENTER, 2, EASE.linear) * (1 - ramp(f, ENTER + 2, 4, EASE.out));
  const caretOn = f < TYPE_FRAMES[3] + 2 ? true : Math.floor((f - TYPE_FRAMES[3]) / 8) % 2 === 1 ? false : true;

  // ── Chấm sáng (ghim tại điểm co) ──
  const dotOn = f >= LINE + 2 && f < RIPPLE + 4;
  const dotA = f < DOT ? ramp(f, LINE + 2, DOT - LINE - 2, EASE.linear) : 1 - ramp(f, RIPPLE, 4, EASE.linear);
  const dotPulse = 1 + 0.18 * Math.sin(Math.max(0, f - DOT) * 0.9) * (f >= DOT && f < RIPPLE ? 1 : 0);

  // ── Gợn sóng ──
  const rAt = (fr: number, start: number) => mix(6, MAX_R, ramp(fr, start, RIPPLE_END - RIPPLE, RIPPLE_EASE));
  const r = rAt(f, RIPPLE);
  const r2 = rAt(f, RIPPLE + 4) * 0.96;
  const rippling = f >= RIPPLE && f < RIPPLE_END;
  const darkOn = f >= RIPPLE;
  const done = f >= RIPPLE_END;
  const ringO = 1 - ramp(f, RIPPLE + 6, RIPPLE_END - RIPPLE - 6, EASE.out);
  const darkScale = mix(1.035, 1, ramp(f, RIPPLE, 26, EASE.snappy));
  const artGlow = ramp(f, RIPPLE_END, 17, EASE.out);

  // ── Camera: khi gõ đẩy về phía bảng, khi gợn sóng thở ra lùi lại, hold đẩy rất chậm ──
  const push = ramp(f, PANEL_IN, ENTER - PANEL_IN, EASE.swift);
  const exhale = ramp(f, RIPPLE, 30, EASE.smooth);
  const holdPush = ramp(f, RIPPLE_END, PALETTE_THEME_RIPPLE_DURATION - RIPPLE_END, EASE.swift);
  const z = 1 + 0.03 * push * (1 - exhale) + 0.012 * holdPush;

  const rows = [
    { icon: I.moon, label: 'Switch to dark appearance', hint: '⇧⌘D' },
    { icon: I.half, label: 'Match system appearance', hint: 'Theme' },
    { icon: I.gear, label: 'Appearance settings…', hint: 'Settings' },
  ];
  const label0 = (txt: string) => {
    const at = txt.indexOf(QUERY);
    return (
      <>
        {txt.slice(0, at)}
        {QUERY.split('').map((c, i) => (
          <span key={i} style={{ fontWeight: i < typed ? 750 : 500, color: i < typed ? (selT > 0.5 ? '#ffffff' : '#0f1217') : undefined }}>{c}</span>
        ))}
        {txt.slice(at + QUERY.length)}
      </>
    );
  };

  const PW = 980;
  const PH = 420;
  const panelY = mix(-46, 0, drop);
  const panelS = mix(0.94, 1, drop);

  return (
    <AbsoluteFill style={{ background: DARK.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, transform: `scale(${z.toFixed(4)})` }}>
        {/* Lớp sáng: gỡ ra sau khi gợn sóng lan xong */}
        {!done && (
          <div style={{ position: 'absolute', inset: 0, filter: dim > 0.01 ? `blur(${(dim * 7).toFixed(2)}px) saturate(${(1 - 0.25 * dim).toFixed(3)})` : undefined }}>
            <App th={LIGHT} frame={f} artGlow={0} />
            <div style={{ position: 'absolute', inset: 0, opacity: dim, background: 'radial-gradient(ellipse 70% 70% at 50% 42%, rgba(18,22,32,0.30) 0%, rgba(12,14,22,0.55) 100%)' }} />
          </div>
        )}

        {/* Lớp tối: được clip tròn mở ra từ điểm co */}
        {darkOn && (
          <div style={{ position: 'absolute', inset: 0, clipPath: done ? undefined : `circle(${r.toFixed(1)}px at ${ORIGIN.x}px ${ORIGIN.y}px)` }}>
            <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, transform: darkScale !== 1 ? `scale(${darkScale.toFixed(4)})` : undefined }}>
              <App th={DARK} frame={f} artGlow={artGlow} />
            </div>
          </div>
        )}

        {/* Vòng gợn sóng: trắng nóng 3px + quầng ngoài san hô + quầng trắng bên trong; vòng echo trễ 4f */}
        {rippling && (
          <>
            <div style={{
              position: 'absolute', left: ORIGIN.x - r2, top: ORIGIN.y - r2, width: r2 * 2, height: r2 * 2, borderRadius: '50%', boxSizing: 'border-box',
              border: '1.5px solid rgba(255,190,170,0.5)', opacity: ringO * 0.6,
            }} />
            <div style={{
              position: 'absolute', left: ORIGIN.x - r, top: ORIGIN.y - r, width: r * 2, height: r * 2, borderRadius: '50%', boxSizing: 'border-box',
              border: '3px solid rgba(255,246,240,0.95)', opacity: ringO,
              boxShadow: `0 0 34px 6px ${alpha(DARK.accent, 0.55)}, 0 0 90px 20px ${alpha(DARK.accent, 0.22)}, inset 0 0 30px rgba(255,255,255,0.3)`,
            }} />
          </>
        )}

        {/* Chấm sáng */}
        {dotOn && (
          <>
            {/* Quầng sáng biến dạng ngang: dư huy CRT còn lại khi co thành vạch, tắt dần cùng chấm sáng */}
            <div style={{
              position: 'absolute', left: ORIGIN.x - 420, top: ORIGIN.y - 3, width: 840, height: 6, borderRadius: 3, opacity: dotA * 0.8,
              background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${alpha(DARK.accent, 0.5)} 30%, rgba(255,250,245,0.95) 50%, ${alpha(DARK.accent, 0.5)} 70%, rgba(255,255,255,0) 100%)`,
              transform: `scaleX(${(0.4 + 0.6 * (1 - ramp(f, DOT, RIPPLE - DOT + 4, EASE.out))).toFixed(3)})`, filter: 'blur(1.5px)',
            }} />
            <div style={{
              position: 'absolute', left: ORIGIN.x - 13, top: ORIGIN.y - 13, width: 26, height: 26, borderRadius: 13, background: '#ffffff',
              opacity: dotA, transform: `scale(${dotPulse.toFixed(3)})`,
              boxShadow: `0 0 0 5px rgba(255,255,255,0.35), 0 0 36px 14px ${alpha(DARK.accent, 0.75)}, 0 0 120px 40px rgba(255,255,255,0.4)`,
            }} />
          </>
        )}

        {/* Bảng lệnh ⌘K */}
        {panelMounted && (
          <div style={{
            position: 'absolute', left: ORIGIN.x - PW / 2, top: ORIGIN.y - PH / 2 + (collapsing ? 0 : panelY), width: PW, height: PH,
            transformOrigin: '50% 50%', transform: `scale(${(collapsing ? sx : panelS).toFixed(4)}, ${(collapsing ? sy : panelS).toFixed(4)})`,
            opacity: ramp(f, PANEL_IN, 4, EASE.linear),
            borderRadius: collapsing ? 22 * Math.min(1, sy * 6) : 22, overflow: 'hidden',
            background: collapsing ? `rgba(${Math.round(mix(255, 255, glare))},${Math.round(mix(255, 250, glare))},${Math.round(mix(255, 246, glare))},1)` : 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(250,251,252,0.97))',
            boxShadow: collapsing
              ? `0 0 ${(30 + 60 * glare).toFixed(1)}px ${(6 + 10 * glare).toFixed(1)}px rgba(255,255,255,${(0.4 + 0.4 * glare).toFixed(3)}), 0 0 120px 20px ${alpha(DARK.accent, 0.35 * glare)}`
              : 'inset 0 1px 0 #ffffff, 0 0 0 1px rgba(15,20,30,0.08), 0 50px 100px -30px rgba(6,8,14,0.6), 0 18px 40px -12px rgba(6,8,14,0.35)',
            fontFamily: FONT.sans, color: '#0f1217',
          }}>
            <div style={{ opacity: contentO }}>
              {/* Dòng nhập */}
              <div style={{ height: 104, display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', borderBottom: '1px solid rgba(15,20,30,0.07)' }}>
                <Ic d={I.search} color="#9aa1ad" size={34} w={1.7} />
                <div style={{ display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 550, letterSpacing: '-0.025em' }}>
                  {QUERY.split('').map((c, i) => (
                    <span key={i} style={{
                      display: f >= TYPE_FRAMES[i] ? 'inline-block' : 'none',
                      opacity: charIn(i), transform: `translateY(${((1 - charIn(i)) * 10).toFixed(2)}px)`,
                    }}>{c}</span>
                  ))}
                  <span style={{ width: 3, height: 50, marginLeft: 3, borderRadius: 2, background: LIGHT.accent, opacity: caretOn ? 1 : 0 }} />
                  {typed === 0 && <span style={{ color: '#a7adb8', marginLeft: 10, fontWeight: 450 }}>Search commands…</span>}
                </div>
                <span style={{ marginLeft: 'auto' }}><Kbd>esc</Kbd></span>
              </div>
              {/* Kết quả */}
              <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {rows.map((row, i) => {
                  const on = i === 0 ? selT : 0;
                  const dimRow = i === 0 ? 0 : 0.4 * Math.min(1, typed / 4);
                  return (
                    <div key={i} style={{
                      position: 'relative', height: 82, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '0 20px',
                      background: on > 0 ? `rgba(242,72,58,${(on * (0.94 + 0.06 * enterPress)).toFixed(3)})` : 'transparent',
                      boxShadow: on > 0.5 ? `0 10px 24px -10px ${alpha(LIGHT.accent, 0.7)}${enterPress > 0 ? `, 0 0 0 ${(4 * enterPress).toFixed(1)}px ${alpha(LIGHT.accent, 0.25)}` : ''}` : 'none',
                      color: on > 0.5 ? '#ffffff' : '#262b33', opacity: 1 - dimRow, fontSize: 32, fontWeight: 520, letterSpacing: '-0.015em',
                    }}>
                      <div style={{
                        width: 50, height: 50, borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
                        background: on > 0.5 ? 'rgba(255,255,255,0.2)' : '#eef0f3',
                      }}>
                        <Ic d={row.icon} color={on > 0.5 ? '#ffffff' : '#5a616e'} size={28} w={1.7} />
                      </div>
                      <span>{i === 0 ? label0(row.label) : row.label}</span>
                      <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
                        {i === 0
                          ? <><Kbd on={on}>⇧⌘D</Kbd><Kbd on={on} press={enterPress}>↵</Kbd></>
                          : <span style={{ fontSize: 23, color: '#9aa1ad' }}>{row.hint}</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Gợi ý chân bảng */}
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 52, borderTop: '1px solid rgba(15,20,30,0.06)', background: '#f7f8f9', display: 'flex', alignItems: 'center', padding: '0 34px', gap: 26, fontSize: 21, color: '#9aa1ad' }}>
                <span>↑↓ Navigate</span><span>↵ Run</span><span style={{ marginLeft: 'auto' }}>{BRAND.short} Commands</span>
              </div>
            </div>
          </div>
        )}
      </div>
      <Vignette strength={mix(0.12, 0.42, ramp(f, RIPPLE, 24, EASE.out))} color="#06080c" inner={0.5} />
      <Grain opacity={0.05} blend="overlay" />
    </AbsoluteFill>
  );
};
