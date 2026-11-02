// integration-hub-map v5 — sửa nhịp một điểm ở lô 14:
// Ý kiến người dùng (nguyên văn) "động tác đúng rồi, nhưng lúc lật phải nhanh, lúc gần xong thì chậm lại"
// → rotateY 0→180° đổi thành lật nhanh + giảm tốc đoạn cuối: ease-out mạnh (cubic), ~40% thời gian đầu
//   hoàn thành ~80% góc, đoạn cuối giảm tốc rõ rệt hạ cánh chậm; vẫn hoàn thành một mạch liền, không dừng theo đoạn
//   (tiền lệ: "đều" = không dừng ≠ nghĩa đen linear, mục này đã được chính người dùng sửa lại thành lật nhanh cuối chậm).
//   Thời điểm cạnh bên 90° theo đó sớm lên ~f28, đỉnh bùng nổ trắng nóng đồng bộ dịch lên căn theo. Phần còn lại giữ nguyên hoàn toàn.
// — Dưới đây là thuyết minh v3 (cấu trúc giữ nguyên):
// ① Mở đầu không phải "xoay một góc", mà cả trang rotateY lật 180° sang mặt sau,
//    có được một trang mới (thẻ hai mặt: mặt trước = trang cũ cận cảnh, mặt sau = trang trung tâm mới sau khi lật chính),
//    lật tới cạnh bên (~90°) thì bùng nổ trắng nóng nuốt khung hình (tương ứng ảnh chụp 3/4).
// ② Sau khi năm ống ánh sáng của biểu tượng nối vào có "cảm giác vận chuyển": xung sáng dọc hướng ống (biểu tượng→trung tâm)
//    chảy tuần hoàn liên tục, không ngừng đến cuối video.
// Cấu trúc chuyển động đối chiếu ảnh chụp: S1 cận cảnh nhìn thẳng đọc được → S2 đang lật + kéo xa + tỏa sáng khởi phát →
// S3/S4 cạnh bên bùng nổ trắng nóng + biểu tượng hiện ra → S5/S6 trang mới lật chính, ống ánh sáng nối vào → S7/S8 vận chuyển ổn định.
// — Lớp chất cảm (bản chỉnh):
// · Đẩy/kéo/dịch máy quay từ 4 đoạn keyframe (mỗi đoạn inOut, tốc độ về không ở keyframe) đổi thành một đường cong liên tục, khởi đầu chậm, không có điểm khựng
// · Đẩy/kéo bảng đi theo CSS zoom (co giãn cấp bố cục), cận cảnh 2.05x và chữ 1x khi yên vị đều raster ở độ phân giải gốc (Q2); trang cũ mặt trước đổi thành tài liệu cấp ấn phẩm
// · Gạch sứ biểu tượng bật ra có vượt một lần, sau khi thông thì nhuộm ánh neon dư màu đầu cuối của ống đó; bánh xe thương hiệu đổi năm logo bên thứ ba thành năm loại đầu vào của brand mẫu
//   (ảnh quay trang / kho mã / thẻ cảnh quay / nhạc nền / thư viện hiệu ứng âm thanh) biểu tượng nét
// · Ống ánh sáng: thân ống cầu vồng thu mảnh + lõi trắng nóng + tia lửa đầu đang mọc, xung vận chuyển đổi thành dạng sao chổi "đầu sáng+đuôi kéo"; lúc miệng ống nối vào có một vòng gợn nhỏ
// · Khung neon nền bỏ nhấp nháy, mảnh hơn nhạt hơn và thị sai yếu theo máy quay, hạt nhiễu + vignette giữ vùng tối lớn
import React, { useId } from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { Grain, Vignette, bezier } from '../../_fixtures/Polish';
import { BRAND, BrandWordmark } from '../../_fixtures/Brand';

export const INTEGRATION_HUB_MAP_DURATION = 150; // dạo đầu 0.5s + lật nhanh 1.2s + hai nhịp nối vào 0.7s + thở vận chuyển ~2.6s

const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rand = mulberry32(20260718);
const NOISE: number[] = Array.from({ length: 200 }, () => rand());

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif';
const INK = '#1d1e25', INK2 = '#5f616b', INK3 = '#a0a2ab', HAIR = 'rgba(20,22,28,0.08)';
const ACC = '#5b55c8';

// Đẩy/kéo bảng đi theo CSS zoom (co giãn cấp bố cục) thay vì transform scale: ở mọi mức đẩy/kéo chữ đều raster nguyên bản theo kích thước hiển thị (Q2)
const PW = 820, PH = 520;

// ---------- Bảng trung tâm (không gian làm việc brand mẫu: bố cục đối chiếu ảnh chụp 1/7, nội dung đổi thành thế giới cảnh quay/render) ----------
const LIST: { icon: string; title: string; sub: string }[] = [
  { icon: '#4a9fd8', title: 'Launch Film v3', sub: 'Storyboard · 12 shots · 0:45' },
  { icon: '#4a9fd8', title: 'Shot 04 · Crash Zoom Punch', sub: 'Recipe card · Camera · 36f' },
  { icon: '#34a853', title: 'Pricing Page Captures', sub: 'Page capture · 2x' },
  { icon: '#a259ff', title: 'Hero Frame Design', sub: 'Design File · Last Edited' },
  { icon: '#f2c744', title: 'Beat Grid · Soundtrack', sub: 'Audio · 120 BPM' },
  { icon: '#9a9a98', title: 'Render Archive', sub: 'Archived · In Launch Film' },
  { icon: '#c8c8c6', title: 'Render launch film - 1080p', sub: 'In Progress · In Render Queue · Yesterday' },
];

// Diện mạo bảng: đường chân tóc + mép đón sáng phía trên + bóng sâu đổ trên cảnh tối + một vòng ánh sáng môi trường tím lạnh tăng theo glow (chỉ cho nhân vật chính)
const panelShell = (glow: number): React.CSSProperties => ({
  width: PW,
  height: PH,
  background: 'linear-gradient(180deg, #fdfdfc 0%, #f7f7f5 100%)',
  borderRadius: 14,
  boxSizing: 'border-box',
  fontFamily: FONT,
  overflow: 'hidden',
  boxShadow: [
    'inset 0 1px 0 rgba(255,255,255,1)',
    '0 0 0 1px rgba(255,255,255,0.55)',
    '0 2px 6px rgba(0,0,0,0.35)',
    '0 40px 90px -24px rgba(0,0,0,0.75)',
    `0 0 ${50 + glow * 90}px rgba(236,226,255,${(0.10 + glow * 0.45).toFixed(3)})`,
    `0 0 ${150 + glow * 120}px rgba(176,110,255,${(0.16 + glow * 0.28).toFixed(3)})`,
  ].join(', '),
});

const HubPanel: React.FC<{ glow: number }> = ({ glow }) => (
  <div style={{ ...panelShell(glow), padding: '26px 30px', display: 'flex', gap: 26 }}>
    <div style={{ flex: 2 }}>
      {/* tiêu đề không gian làm việc = chữ thương hiệu sản phẩm (biểu tượng đảo màu cho nền sáng) */}
      <BrandWordmark size={25} tone="light" color={INK} markScale={1.3} gap={10} style={{ height: 32 }} />
      <div style={{ display: 'flex', gap: 16, marginTop: 12, borderBottom: `1px solid ${HAIR}`, paddingBottom: 8 }}>
        {['All', 'Shots', 'Cards', 'Storyboards', 'Renders', 'Audio', 'Captures', 'Exports'].map((t, i) => (
          <div key={t} style={{ fontSize: 12, color: i === 0 ? ACC : '#8e9099', fontWeight: i === 0 ? 650 : 450, position: 'relative' }}>
            {t}
            {i === 0 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: -9, height: 2, borderRadius: 1, background: ACC }} />}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, color: INK3, marginTop: 14, letterSpacing: '0.04em', fontWeight: 600 }}>RECENT</div>
      {LIST.map((it, i) => (
        <div key={i} style={{ display: 'flex', gap: 11, alignItems: 'center', marginTop: 12 }}>
          <div
            style={{
              width: 22, height: 22, borderRadius: 6,
              background: `linear-gradient(160deg, ${it.icon}, ${it.icon}cc)`,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 2px rgba(16,18,24,0.12)',
            }}
          />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: INK, letterSpacing: '-0.005em' }}>{it.title}</div>
            <div style={{ fontSize: 11, color: INK3, marginTop: 2 }}>{it.sub}</div>
          </div>
        </div>
      ))}
    </div>
    <div style={{ flex: 1, borderLeft: `1px solid ${HAIR}`, paddingLeft: 22 }}>
      <div
        style={{
          height: 30, width: 168, borderRadius: 8, marginTop: 4, fontSize: 12, color: INK2, fontWeight: 500,
          background: '#fff', boxShadow: `inset 0 0 0 1px rgba(20,22,28,0.14), 0 1px 2px rgba(16,18,24,0.05)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        + Add Shot Filter
      </div>
      <div style={{ fontSize: 10.5, color: INK3, marginTop: 24, letterSpacing: '0.08em', fontWeight: 600 }}>QUICK FILTERS</div>
      {['Assigned to Me', 'Created by Me'].map((t) => (
        <div key={t} style={{ fontSize: 13.5, color: INK2, marginTop: 11 }}>{t}</div>
      ))}
      <div style={{ fontSize: 10.5, color: INK3, marginTop: 24, letterSpacing: '0.08em', fontWeight: 600 }}>RENDER QUEUE</div>
      {[['Queued', 3], ['Rendered', 31], ['Archived', 7]].map(([t, n]) => (
        <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: INK2, marginTop: 11, width: 168 }}>
          <span>{t}</span>
          <span style={{ color: INK3, fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>{n}</span>
        </div>
      ))}
    </div>
  </div>
);

// ---------- Trang cũ trước khi lật (mặt trước): một trang khác, lật mặt xong mới có trang trung tâm ----------
const PARAS = [
  `A 45-second launch film for the new pricing page, cut from real page captures. ${BRAND.name} drafted the storyboard from twelve shot recipe cards; the beat grid is locked to the soundtrack.`,
  'Camera moves are 2.5D push-ins with a crash zoom on the hero. Sound design lands a whoosh on every cut, and the first full render is already queued for review in the workbench.',
];
const FrontPanel: React.FC<{ glow: number }> = ({ glow }) => (
  <div style={{ ...panelShell(glow), padding: '30px 34px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 26, height: 26, borderRadius: 7, background: 'linear-gradient(160deg, #5aaee6, #3d8fcc)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }} />
      <div style={{ fontSize: 26, fontWeight: 650, color: INK, letterSpacing: '-0.02em' }}>Launch Film v3</div>
      <div style={{ marginLeft: 'auto', fontSize: 11.5, color: INK3 }}>Edited 2h ago</div>
    </div>
    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
      {['Storyboard', '12 shots', '0:45'].map((t) => (
        <div key={t} style={{ fontSize: 11.5, color: INK2, background: '#efeff1', borderRadius: 6, padding: '3px 10px', boxShadow: `inset 0 0 0 1px ${HAIR}` }}>
          {t}
        </div>
      ))}
    </div>
    <div style={{ height: 1, background: HAIR, marginTop: 18 }} />
    {/* trường then chốt */}
    <div style={{ display: 'flex', gap: 34, marginTop: 16 }}>
      {[['Duration', '0:45'], ['Stage', 'Rendering'], ['Ships', 'Sep 28'], ['Director', 'Dana Whitfield']].map(([k, v]) => (
        <div key={k}>
          <div style={{ fontSize: 10.5, color: INK3, letterSpacing: '0.06em', fontWeight: 600 }}>{k.toUpperCase()}</div>
          <div style={{ fontSize: 15, color: INK, fontWeight: 600, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
        </div>
      ))}
    </div>
    <div style={{ fontSize: 15, fontWeight: 650, color: INK, marginTop: 22 }}>Summary</div>
    {PARAS.map((p, i) => (
      <div key={i} style={{ fontSize: 13, lineHeight: 1.62, color: INK2, marginTop: 8, maxWidth: 720 }}>{p}</div>
    ))}
    <div style={{ fontSize: 15, fontWeight: 650, color: INK, marginTop: 18 }}>Next steps</div>
    {['Tune the crash zoom on the hero shot', 'Render the final cut at 1080p'].map((s, i) => (
      <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 9, fontSize: 13, color: INK2 }}>
        <div style={{ width: 13, height: 13, borderRadius: 4, boxShadow: `inset 0 0 0 1.2px ${i ? 'rgba(20,22,28,0.22)' : ACC}`, background: i ? '#fff' : 'rgba(91,85,200,0.1)' }} />
        {s}
      </div>
    ))}
  </div>
);

// ---------- Gạch sứ biểu tượng đầu vào (năm loại tư liệu đầu vào của chính brand mẫu, không có logo bên thứ ba) ----------
// Biểu tượng nét: viền mực + điểm nhấn hổ phách (màu nhấn duy nhất của thương hiệu); khung nhìn 48, hiển thị 54px
const Tile: React.FC<{ kind: string; on: number; tint: string }> = ({ kind, on, tint }) => {
  const AMBER = '#D3923C';
  const ln = { fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const am = { ...ln, stroke: AMBER };
  const glyph = (() => {
    switch (kind) {
      case 'capture':
        // Ảnh quay trang: khung trình duyệt + một góc ngắm trong vùng nội dung
        return (
          <svg width={54} height={54} viewBox="0 0 48 48">
            <rect x={5} y={8} width={38} height={32} rx={5} {...ln} />
            <path d="M5 16 H43" {...ln} />
            <circle cx={10.5} cy={12} r={1.4} fill={INK} />
            <circle cx={15} cy={12} r={1.4} fill={INK} />
            <circle cx={19.5} cy={12} r={1.4} fill={INK} />
            <path d="M15 26 V22 H19 M29 22 H33 V26 M33 30 V34 H29 M19 34 H15 V30" {...am} strokeWidth={2.6} />
          </svg>
        );
      case 'code':
        // Kho mã: ngoặc nhọn </>
        return (
          <svg width={54} height={54} viewBox="0 0 48 48">
            <path d="M16 14 L6 24 L16 34" {...ln} strokeWidth={3.4} />
            <path d="M32 14 L42 24 L32 34" {...ln} strokeWidth={3.4} />
            <path d="M27.5 10 L20.5 38" {...am} strokeWidth={3.4} />
          </svg>
        );
      case 'recipe':
        // Thẻ cảnh quay: thẻ + tam giác phát + hai hàng công thức
        return (
          <svg width={54} height={54} viewBox="0 0 48 48">
            <rect x={8} y={5} width={32} height={38} rx={6} {...ln} />
            <path d="M20 13 L30 19 L20 25 Z" fill={AMBER} stroke={AMBER} strokeWidth={2} strokeLinejoin="round" />
            <path d="M15 32 H33 M15 37 H26" {...ln} strokeWidth={2.6} />
          </svg>
        );
      case 'music':
        // Nhạc nền BGM: dạng sóng
        return (
          <svg width={54} height={54} viewBox="0 0 48 48">
            {[6, 14, 24, 32, 18, 26, 10].map((h, k) => (
              <path key={k} d={`M${6 + k * 6} ${24 - h / 2} V${24 + h / 2}`} {...(k === 2 || k === 3 ? am : ln)} />
            ))}
          </svg>
        );
      default: // sfx: thư viện hiệu ứng âm thanh — loa + sóng âm
        return (
          <svg width={54} height={54} viewBox="0 0 48 48">
            <path d="M7 19 H14 L23 11 V37 L14 29 H7 Z" {...ln} />
            <path d="M29 19 A7 7 0 0 1 29 29" {...am} />
            <path d="M33.5 14 A13.5 13.5 0 0 1 33.5 34" {...am} />
          </svg>
        );
    }
  })();
  return (
    <div
      style={{
        width: 112,
        height: 112,
        borderRadius: 28,
        background: 'linear-gradient(180deg, #ffffff 0%, #f1f1f4 100%)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        boxShadow: [
          'inset 0 1px 0 rgba(255,255,255,1)',
          'inset 0 -2px 4px rgba(20,22,40,0.08)',
          '0 0 0 1px rgba(255,255,255,0.4)',
          '0 18px 40px -12px rgba(0,0,0,0.7)',
          // Sau khi thông thì nhuộm ánh neon dư màu đầu cuối của ống đó
          `0 0 ${18 + on * 40}px ${tint}${Math.round(Math.min(1, on) * 0x70).toString(16).padStart(2, '0')}`,
        ].join(', '),
      }}
    >
      {glyph}
    </div>
  );
};

// ---------- Ống ánh sáng (ống neon gradient cầu vồng) ----------
type Pipe = { kind: string; icon: [number, number]; path: string; len: number; tIcon: number; tPipe: number; tint: string };
const PIPES: Pipe[] = [
  { kind: 'capture', icon: [452, 262], path: 'M 452 322 L 452 440 Q 452 480 492 480 L 552 480', len: 300, tIcon: 52, tPipe: 62, tint: '#ffd44d' },
  { kind: 'code', icon: [252, 612], path: 'M 316 612 L 552 612', len: 240, tIcon: 52, tPipe: 62, tint: '#ffd44d' },
  { kind: 'recipe', icon: [992, 178], path: 'M 992 240 L 992 332', len: 92, tIcon: 52, tPipe: 62, tint: '#ffd44d' },
  { kind: 'music', icon: [1512, 272], path: 'M 1512 332 L 1512 440 Q 1512 480 1472 480 L 1372 480', len: 290, tIcon: 52, tPipe: 62, tint: '#ffd44d' },
  { kind: 'sfx', icon: [1702, 618], path: 'M 1640 618 L 1372 618', len: 270, tIcon: 52, tPipe: 62, tint: '#ffd44d' },
];
const GROW = 9; // v8 (lô 17): ý kiến người dùng "sau khi lật, 5 app xuất hiện cùng lúc, rồi cùng lúc kết nối" — nhịp hai: năm biểu tượng tIcon thống nhất 52 xuất hiện cùng frame, năm ống tPipe thống nhất 62 kết nối cùng frame
const FLOW_SPEED = 4.6; // tốc độ xung vận chuyển px/f
const FLOW_PERIOD = 74; // khoảng cách xung (px)

// Lấy điểm theo độ dài cung trên đường dẫn (chỉ gồm đoạn thẳng và một đoạn đường cong bậc hai, dùng cho tia lửa đầu đang mọc)
const pointAt = (path: string, dist: number): [number, number] => {
  const tok = path.match(/[MLQ]|-?[\d.]+/g)!;
  let i = 0, cx = 0, cy = 0, rest = dist;
  let last: [number, number] = [0, 0];
  while (i < tok.length) {
    const c = tok[i++];
    if (c === 'M') { cx = +tok[i++]; cy = +tok[i++]; last = [cx, cy]; continue; }
    if (c === 'L') {
      const x = +tok[i++], y = +tok[i++];
      const L = Math.hypot(x - cx, y - cy);
      if (rest <= L) { const k = rest / L; return [cx + (x - cx) * k, cy + (y - cy) * k]; }
      rest -= L; cx = x; cy = y; last = [cx, cy]; continue;
    }
    if (c === 'Q') {
      const qx = +tok[i++], qy = +tok[i++], x = +tok[i++], y = +tok[i++];
      const pts: [number, number][] = [];
      for (let s = 0; s <= 16; s++) {
        const u = s / 16;
        pts.push([(1 - u) * (1 - u) * cx + 2 * (1 - u) * u * qx + u * u * x, (1 - u) * (1 - u) * cy + 2 * (1 - u) * u * qy + u * u * y]);
      }
      for (let s = 1; s < pts.length; s++) {
        const L = Math.hypot(pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1]);
        if (rest <= L) { const k = rest / L; return [pts[s - 1][0] + (pts[s][0] - pts[s - 1][0]) * k, pts[s - 1][1] + (pts[s][1] - pts[s - 1][1]) * k]; }
        rest -= L;
      }
      cx = x; cy = y; last = [cx, cy]; continue;
    }
  }
  return last;
};

// ---------- Đường viền chữ nhật neon nền ----------
const RECTS = Array.from({ length: 9 }, (_, i) => ({
  x: [150, 660, 1740, 250, 1150, 700, 1660, 90, 1330][i],
  y: [255, 355, 545, 850, 935, 985, 830, 555, 760][i],
  w: 90 + NOISE[i * 3] * 160,
  h: 60 + NOISE[i * 3 + 1] * 70,
  hue: [265, 285, 300, 255, 275, 210, 320, 240, 40][i],
  ph: NOISE[i * 3 + 2] * Math.PI * 2,
}));

// Máy quay: một đường cong liên tục (đoạn dạo đầu tự nhiên rất chậm, không có điểm khựng keyframe)
const CAM = bezier(0.55, 0, 0.18, 1);

export const IntegrationHubMap: React.FC = () => {
  const frame = useCurrentFrame();
  // ID filter/gradient sinh theo từng instance, nhiều instance cùng cảnh không lẫn tham chiếu (« : » của useId không hợp lệ trong url(), cần làm sạch)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  // --- Quỹ đạo máy quay/bảng: cận cảnh nhìn thẳng trang cũ → lật cả khối 180° (lật sang mặt sau = trang mới) + kéo xa yên vị ---
  const cam = CAM(Math.min(1, Math.max(0, frame / 96)));
  const zoom = 2.05 + (1.0 - 2.05) * cam;
  // v6 (lô 15): ý kiến người dùng "lật nhanh gấp đôi nữa" — cửa sổ lật f14–84 (70 frame)
  // nén một nửa còn f14–49 (35 frame), hình dạng đường cong lật nhanh + giảm tốc đoạn cuối giữ nguyên;
  // cạnh bên 90° theo đó sớm lên ~f21.2 (easeOut=0.5 → t≈0.206).
  const rotY = interpolate(frame, [14, 49], [0, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const panX = 130 + (0 - 130) * cam;
  const panY = 120 + (25 - 120) * cam;

  // v6: ý kiến người dùng "ở giữa không cần quầng sáng kéo dài, lật tới giữa chớp một cái là được" —
  // bỏ bình quầng sáng dài, đổi thành lúc cạnh bên 90° (~f21) xung chớp sáng 2 frame rồi hạ xuống
  const bloom = interpolate(frame, [19, 21, 23, 27], [0, 1, 0.25, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const noise = NOISE[Math.min(frame, NOISE.length - 1)];

  // Thở sau khi thông toàn bộ
  const allOn = Math.max(...PIPES.map((p) => p.tPipe)) + GROW;
  const breathe = frame > allOn ? 0.5 + 0.5 * Math.sin((frame - allOn) * 0.16) : 0;
  const panelGlow = bloom * 1.1 + breathe * 0.16;

  // Độ hiển thị chung của các phần tử bản đồ sao (biểu tượng/ống ánh sáng/hình chữ nhật)
  const mapIn = interpolate(frame, [34, 60], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // Thị sai yếu của lớp nền: theo 18% dịch chuyển và 10% đẩy/kéo của máy quay
  const bgPar = `translate(${(panX * 0.18).toFixed(2)}px, ${(panY * 0.18).toFixed(2)}px) scale(${(1 + (zoom - 1) * 0.1).toFixed(4)})`;

  return (
    <AbsoluteFill style={{ background: '#09080e' }}>
      {/* nền tím tối: ánh sáng dịu tím lạnh ở giữa + dư quang đỏ tươi ở dưới trái */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(98,58,160,0.28), transparent 70%), radial-gradient(ellipse 45% 40% at 16% 80%, rgba(150,56,128,0.13), transparent 70%), radial-gradient(ellipse 40% 35% at 86% 18%, rgba(70,90,190,0.10), transparent 70%)',
        }}
      />

      {/* đường viền chữ nhật neon nền: mảnh, nhạt, hơi mất nét, làm nền tạo cảnh xa */}
      <AbsoluteFill style={{ transform: bgPar, transformOrigin: '50% 50%' }}>
        {RECTS.map((r, i) => {
          const on = interpolate(frame, [36 + i * 4, 56 + i * 4], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          });
          const settle = interpolate(frame, [90, 120], [1, 0.62], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const a = on * settle;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: r.x,
                top: r.y,
                width: r.w,
                height: r.h,
                borderRadius: 12,
                border: `1.5px solid hsla(${r.hue} 85% 72% / ${(0.5 * a).toFixed(3)})`,
                boxShadow: `0 0 14px hsla(${r.hue} 90% 62% / ${(0.32 * a).toFixed(3)}), inset 0 0 12px hsla(${r.hue} 90% 62% / ${(0.14 * a).toFixed(3)})`,
                filter: 'blur(0.8px)',
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* lớp ống ánh sáng */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: mapIn }}>
        <defs>
          {/* mỗi ống một gradient userSpaceOnUse (theo điểm đầu cuối của ống), cầu vồng trải theo hướng ống.
                  objectBoundingBox trên đường thuần ngang/dọc có rộng hoặc cao bằng 0 sẽ vô hiệu paint, phải dùng tọa độ người dùng. */}
          {PIPES.map((p, i) => {
            const nums = p.path.match(/-?[\d.]+/g)!.map(Number);
            const [x1, y1] = [nums[0], nums[1]];
            const [x2, y2] = [nums[nums.length - 2], nums[nums.length - 1]];
            return (
              <linearGradient key={i} id={`rainbow-${uid}-${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
                <stop offset="0%" stopColor="#ffe14d" />
                <stop offset="28%" stopColor="#ff8a5a" />
                <stop offset="52%" stopColor="#ff5ad0" />
                <stop offset="76%" stopColor="#b46bff" />
                <stop offset="100%" stopColor="#5ad0ff" />
              </linearGradient>
            );
          })}
          {/* userSpaceOnUse: bbox của ống thẳng thuần ngang/dọc bằng không, vùng filter theo phần trăm sẽ
                  sụp về 0 khiến cả ống không render (ba ống thẳng trái / giữa trên / phải biến mất) */}
          <filter id={`pipeGlow-${uid}`} filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`soft-${uid}`} filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>
        {PIPES.map((p, i) => {
          const grow = interpolate(frame, [p.tPipe, p.tPipe + GROW], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.quad),
          });
          if (grow <= 0) return null;
          const dashOn = p.len * grow;
          const pulse = frame > allOn ? 0.84 + 0.16 * Math.sin((frame - allOn) * 0.16 + i) : 1;
          // Cảm giác vận chuyển: xung sáng dọc hướng ống (biểu tượng→trung tâm) chảy tuần hoàn liên tục
          const flowOffset = -((frame - p.tPipe) * FLOW_SPEED + i * 37);
          const flowIn = interpolate(frame, [p.tPipe + GROW, p.tPipe + GROW + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const head = pointAt(p.path, dashOn);
          const growing = grow < 1;
          return (
            <g key={i}>
              <g filter={`url(#pipeGlow-${uid})`}>
                <path
                  d={p.path}
                  fill="none"
                  stroke={`url(#rainbow-${uid}-${i})`}
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeDasharray={`${dashOn} ${p.len + 60}`}
                  opacity={0.9 * pulse}
                />
              </g>
              {/* lõi trắng nóng: mảnh mà sáng, thân ống đọc ra là "ống phát sáng" chứ không phải dải màu */}
              <path
                d={p.path}
                fill="none"
                stroke="rgba(255,250,255,0.92)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray={`${dashOn} ${p.len + 60}`}
                opacity={0.8 * pulse}
              />
              {/* tia lửa đầu đang mọc: chỉ xuất hiện trong giai đoạn mọc 9f */}
              {growing && (
                <>
                  <circle cx={head[0]} cy={head[1]} r={16} fill="rgba(255,240,255,0.5)" filter={`url(#soft-${uid})`} />
                  <circle cx={head[0]} cy={head[1]} r={5.5} fill="#fff" />
                </>
              )}
              {grow >= 1 && flowIn > 0 && (
                <>
                  {/* đuôi sao chổi: dài hơn, tối hơn, làm mềm */}
                  <path
                    d={p.path}
                    fill="none"
                    stroke="rgba(255,255,255,0.7)"
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={`26 ${FLOW_PERIOD - 26}`}
                    strokeDashoffset={flowOffset}
                    opacity={0.38 * flowIn}
                    filter={`url(#soft-${uid})`}
                  />
                  {/* đầu sáng sao chổi: nằm ở phía trước đuôi (hướng về trung tâm) */}
                  <path
                    d={p.path}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeDasharray={`7 ${FLOW_PERIOD - 7}`}
                    strokeDashoffset={flowOffset - 19}
                    opacity={0.95 * flowIn}
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>

      {/* gạch sứ biểu tượng: bật ra cùng frame (vượt một lần), sau khi thông nhuộm ánh dư */}
      {PIPES.map((p, i) => {
        const appear = interpolate(frame, [p.tIcon, p.tIcon + 13], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (appear <= 0) return null;
        const pop = Easing.bezier(0.34, 1.5, 0.64, 1)(appear); // vượt ~8% rồi hạ xuống
        const on = interpolate(frame, [p.tPipe + GROW - 2, p.tPipe + GROW + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.icon[0] - 56,
              top: p.icon[1] - 56,
              opacity: Math.min(1, appear * 2.2),
              transform: `translateY(${((1 - pop) * 22).toFixed(2)}px) scale(${(0.72 + 0.28 * pop).toFixed(4)})`,
            }}
          >
            <Tile kind={p.kind} tint={p.tint} on={on * (frame > allOn ? 0.82 + 0.18 * breathe : 1)} />
          </div>
        );
      })}

      {/* bảng trung tâm: thẻ hai mặt lật cả khối 180° (mặt trước trang cũ → mặt sau trang trung tâm mới) */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', perspective: 1500 }}>
        <div
          style={{
            transform: `translate(${panX.toFixed(2)}px, ${panY.toFixed(2)}px) rotateY(${rotY.toFixed(3)}deg)`,
            position: 'relative',
            transformStyle: 'preserve-3d',
            width: PW * zoom,
            height: PH * zoom,
            flexShrink: 0,
          }}
        >
          {/* mặt trước: trang cũ trước khi lật */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden' }}>
            <div style={{ zoom }}>
              <FrontPanel glow={panelGlow} />
            </div>
          </div>
          {/* mặt sau: trang trung tâm mới sau khi lật chính (xoay trước 180° để lật xong thì hướng về ống kính và không bị đối xứng gương) */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <div style={{ zoom }}>
              <HubPanel glow={panelGlow} />
            </div>
          </div>
          {/* lớp quá sáng của bảng: giai đoạn bùng nổ phủ trắng */}
          <div
            style={{
              position: 'absolute',
              inset: -6 * zoom,
              borderRadius: 18 * zoom,
              background: '#ffffff',
              opacity: Math.min(0.96, bloom * 1.05),
              filter: `blur(${5 * zoom}px)`,
              pointerEvents: 'none',
              transform: rotY > 90 ? 'rotateY(180deg) translateZ(1px)' : 'translateZ(1px)',
              backfaceVisibility: 'hidden',
            }}
          />
        </div>
      </AbsoluteFill>

      {/* miệng ống nối vào: lúc năm ống cùng frame chạm mép trung tâm mỗi ống nổi một vòng gợn nhỏ (trên bảng) */}
      {PIPES.map((p, i) => {
        const nums = p.path.match(/-?[\d.]+/g)!.map(Number);
        const [ex, ey] = [nums[nums.length - 2], nums[nums.length - 1]];
        const k = interpolate(frame, [p.tPipe + GROW - 1, p.tPipe + GROW + 13], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (k <= 0 || k >= 1) return null;
        const r = 6 + Easing.out(Easing.cubic)(k) * 26;
        return (
          <div
            key={`port-${i}`}
            style={{
              position: 'absolute', left: ex - r, top: ey - r, width: r * 2, height: r * 2, borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.9)', opacity: (1 - k) * 0.85,
              boxShadow: '0 0 12px rgba(255,200,255,0.6)',
            }}
          />
        );
      })}

      {/* ánh chói trắng nóng toàn màn hình (S3/S4): lõi trắng + cánh đỏ tươi/hồng + đốm xanh lam */}
      {bloom > 0.02 && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              left: 300,
              top: 60,
              width: 1100,
              height: 900,
              background:
                'radial-gradient(closest-side, rgba(255,255,255,0.98), rgba(255,235,255,0.75) 42%, rgba(255,120,230,0.4) 68%, transparent 88%)',
              filter: 'blur(26px)',
              opacity: Math.min(1, bloom * (0.94 + 0.06 * noise)),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 1150,
              top: 150,
              width: 700,
              height: 620,
              background: 'radial-gradient(closest-side, rgba(255,90,208,0.85), rgba(200,70,255,0.4) 60%, transparent 85%)',
              filter: 'blur(34px)',
              opacity: bloom * 0.9,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 40,
              top: 480,
              width: 620,
              height: 520,
              background: 'radial-gradient(closest-side, rgba(140,210,255,0.8), rgba(90,120,255,0.35) 60%, transparent 85%)',
              filter: 'blur(30px)',
              opacity: bloom * 0.85,
            }}
          />
          {/* vệt sáng ngang tím trắng (vệt sáng bên trái S2), chỉ xuất hiện theo chớp cạnh bên */}
          <div
            style={{
              position: 'absolute',
              left: 30,
              top: 700,
              width: 420,
              height: 40,
              borderRadius: 20,
              background: 'linear-gradient(90deg, rgba(255,255,255,0.9), rgba(170,90,255,0.7), transparent)',
              filter: 'blur(16px)',
              opacity: interpolate(frame, [20, 34, 70, 92], [0, 0.9, 0.5, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          />
        </AbsoluteFill>
      )}
      <Vignette strength={0.55} inner={0.42} color="#040308" />
      <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
