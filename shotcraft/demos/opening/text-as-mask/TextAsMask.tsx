// Mặt nạ video bằng chữ (text-as-mask) — bên trong tiêu đề chữ siêu đậm lộ ra hình ảnh sản phẩm trượt chậm, cuối cùng hình chữ phóng to tràn ra,
// hình ảnh bên trong tiếp quản toàn màn hình. Chữ là cánh cửa, sản phẩm nằm sau cửa.
//
// Thiết kế lại lần 2 (sân khấu sứ trắng · bảng điều khiển tối thời gian thực):
// - look = porcelain. Trên sân khấu sứ trắng lạnh khoét ra chữ “SCALE” 470px độ đậm Black — hình chữ là một ô cửa sổ:
//   sân khấu sứ trắng ngoài cửa có ánh sáng chính và tối góc, dưới cửa đổ một lớp bóng mềm có sắc độ (chữ như bị “đào” vào sân khấu).
// - Trong cửa là bảng điều khiển tối thời gian thực thiết kế riêng cho cảnh quay “brand mẫu · Render throughput” (bảng giám sát render farm): biểu đồ vùng dòng chảy xanh cobalt→lục lam luôn chảy sang trái,
//   số frame render đang đếm, biểu đồ cột hàng đợi render đang thở — mảng màu bão hòa lớn và đường sáng làm nét chữ nhìn một cái thấy ngay “bên trong có một sản phẩm sống”,
//   thay vì thẻ trắng của bản gốc (chữ trắng lộ thẻ trắng = chữ trắng bình thường).
// - Chữ vào: mặt nạ được lau lên từ đường cơ sở (clip thu từ dưới lên trên), cả chữ 1.04→1 chốt vị trí; dòng mày khoảng cách chữ thu lại, phụ đề nổi lên.
// - Tiếp quản: hít một hơi trước (chữ 1→0.965, phụ đề và dòng mày rời cảnh, 8f) → lao vào theo hàm mũ (không gian logarit t^1.8, 24f tới 46×,
//   mỗi frame tỉ lệ phóng to ngày càng lớn = càng lao càng nhanh); gốc phóng to ghim ở chỗ đặc của nét đứng chữ L; lớp nội dung bù ngược 1/S nên không méo;
//   ở nửa sau lúc lao vào, lớp toàn màn hình không mặt nạ mờ hiện để lấp khe chữ; bảng điều khiển 1.32→1 dùng expo-out chốt về bố cục chuẩn, lao vào muộn hơn 6f mới hội tụ (bám theo).
// - Kết: bảng điều khiển tối hoàn chỉnh làm tấm poster cuối, biểu đồ dòng chảy vẫn chảy chậm (không phải frame chết).
//
// Bảng thời gian (30fps, tổng 165f):
//   0–18    sân khấu sứ trắng + hình chữ được lau lên từ đường cơ sở, 1.04→1 chốt; 6–26 dòng mày, 14–32 phụ đề
//   18–96   bảng trong chữ trôi (translateX +150→-150, hai đầu nhẹ êm); biểu đồ dòng chảy/số đếm của chính bảng luôn chuyển động
//   96–104  hít vào: chữ 1→0.965, dòng mày/phụ đề exit rời cảnh
//   104–128 lao vào: mặt nạ 0.965→46× (không gian logarit t^1.8 tăng tốc), ~121–126 lớp tiếp quản mờ hiện
//   104–132 bảng 1.32→1, trôi về 0 (expo-out, chốt muộn hơn lao vào 6f)
//   132–165 hold: bảng toàn màn hình, biểu đồ dòng chảy chảy chậm
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { EASE, FONT, bezier, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const TEXT_AS_MASK_DURATION = 165;

const L = LOOKS.porcelain;

// — Mặt nạ hình chữ —
const WORD = 'SCALE';
const FONT_STACK = 'system-ui, -apple-system, Helvetica Neue, Arial, sans-serif';
const FS = 470;
const BASE_Y = 712; // đường cơ sở
const TEXT_ATTRS = `x="960" y="${BASE_Y}" font-family="${FONT_STACK}" font-size="${FS}" font-weight="900" letter-spacing="-22" text-anchor="middle"`;
const MASK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><text ${TEXT_ATTRS} fill="white">${WORD}</text></svg>`;
const MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(MASK_SVG)}")`;
const SHADOW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><text ${TEXT_ATTRS} fill="#0c1a3a">${WORD}</text></svg>`;
const SHADOW_URL = `data:image/svg+xml,${encodeURIComponent(SHADOW_SVG)}`;
// Gốc phóng to: chỗ đặc của nét đứng chữ L (đổi từ/đổi font phải đo lại: render một frame xem hướng phóng to, lỗ không cân giữa thì chỉnh nhẹ)
const ORIGIN_X = 1236; // đường giữa nét đứng L x∈[1195,1278] — ghim ở đường giữa nét đứng, khi S≈23× hai bên nét đứng cùng lúc tràn ra ngoài khung hình
const ORIGIN_Y = 546; // đường giữa nét đứng y∈[383,709]
const ORIGIN = `${ORIGIN_X}px ${ORIGIN_Y}px`;
const MAX_S = 46;

// — Nhịp —
const IN_END = 18;
const DRIFT0 = 18;
const DRIFT1 = 96;
const BREATH0 = 96;
const RUSH0 = 104;
const RUSH1 = 128;
const LAND1 = 132;
const DASH_S0 = 1.32;

// — Sản phẩm trong cửa: bảng render tối của brand mẫu (vẽ ở 1920×1080) —
const D = { bg: '#0a0f1e', panel: '#0f1730', panel2: '#131d3b', line: 'rgba(150,180,255,0.12)', ink: '#eef3ff', ink2: '#9aa8c8', ink3: '#5d6a8a', blue: '#4d7cff', teal: '#19d3b4' };

// Đường cong dòng chảy tất định: u = vị trí mẫu ngang (tăng theo frame = dữ liệu chảy sang trái)
const wave = (u: number) => 0.52 + 0.17 * Math.sin(u * 0.11) + 0.09 * Math.sin(u * 0.31 + 1.3) + 0.05 * Math.sin(u * 0.73 + 0.4) + 0.12 * Math.max(0, Math.sin(u * 0.045 - 0.6));

const Dashboard: React.FC<{ frame: number }> = ({ frame }) => {
  const flow = frame * 0.55; // tốc độ chảy (mẫu/frame)
  const CW = 1560, CH = 380, N = 96;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const x = (i / N) * CW;
    const y = CH - wave(i + flow) * CH * 0.92;
    return [x, y] as const;
  });
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${CW} ${CH} L0 ${CH} Z`;
  const last = pts[pts.length - 1];
  const reqs = 1.92 + 0.56 * ramp(frame, 10, 96, EASE.out);
  const bars = Array.from({ length: 24 }, (_, i) => 0.3 + 0.6 * Math.abs(Math.sin(i * 1.7 + frame * 0.05)) * (0.6 + 0.4 * Math.sin(i * 0.45)));
  const regions: [string, number][] = [['opening', 0.92], ['camera', 0.74], ['transition', 0.58], ['outro', 0.41]]; // tiến độ render của từng loại cảnh quay
  const Card: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, w, h, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, background: `linear-gradient(180deg, ${D.panel2}, ${D.panel})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 0 0 1px ${D.line}`, boxSizing: 'border-box', padding: '26px 30px', overflow: 'hidden' }}>{children}</div>
  );
  const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: '0.14em', color: D.ink2, textTransform: 'uppercase' }}>{children}</div>;
  return (
    <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 60% at 60% 30%, #12204a 0%, ${D.bg} 70%)`, fontFamily: FONT.sans, color: D.ink }}>
      {/* Thanh bên */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 230, borderRight: `1px solid ${D.line}`, padding: '36px 30px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandMark size={40} tone="dark" />
          <div style={{ fontFamily: BRAND.font, fontSize: 28, fontWeight: 700, letterSpacing: '0.01em' }}>{BRAND.short}</div>
        </div>
        {['Overview', 'Renders', 'Shots', 'Timeline', 'Gallery'].map((t, i) => (
          <div key={t} style={{ marginTop: i ? 14 : 54, fontSize: 24, fontWeight: i === 1 ? 650 : 500, color: i === 1 ? D.ink : D.ink3, padding: '10px 14px', borderRadius: 10, background: i === 1 ? 'rgba(77,124,255,0.16)' : 'transparent' }}>{t}</div>
        ))}
      </div>
      {/* Đầu trang */}
      <div style={{ position: 'absolute', left: 290, top: 44, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ ...type(56, 720), color: D.ink }}>Render throughput</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, background: 'rgba(25,211,180,0.14)', color: D.teal, fontSize: 24, fontWeight: 650 }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: D.teal, boxShadow: `0 0 12px ${D.teal}`, opacity: 0.6 + 0.4 * Math.sin(frame / 5) }} />Live
        </div>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 54, fontSize: 24, color: D.ink2, padding: '10px 18px', borderRadius: 12, boxShadow: `0 0 0 1px ${D.line}` }}>Last 24 hours</div>
      {/* KPI */}
      <Card x={290} y={150} w={520} h={200}>
        <Label>Frames rendered</Label>
        <div style={{ ...type(96, 760), marginTop: 14 }}>{reqs.toFixed(2)}M</div>
      </Card>
      <Card x={834} y={150} w={500} h={200}>
        <Label>Avg shot render</Label>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 14 }}>
          <div style={{ ...type(96, 760) }}>42<span style={{ fontSize: 48, color: D.ink2, marginLeft: 6 }}>s</span></div>
          <div style={{ fontSize: 26, fontWeight: 650, color: D.teal }}>−18%</div>
        </div>
      </Card>
      <Card x={1358} y={150} w={502} h={200}>
        <Label>Render queue</Label>
        <svg width={440} height={100} style={{ marginTop: 16 }}>
          {bars.map((b, i) => <rect key={i} x={i * 18.5} y={100 - b * 100} width={12} height={b * 100} rx={3} fill={i > 17 ? D.teal : D.blue} opacity={0.5 + 0.5 * b} />)}
        </svg>
      </Card>
      {/* Biểu đồ chính: biểu đồ vùng dòng chảy */}
      <Card x={290} y={376} w={1570} h={470}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Label>Frames / sec</Label>
          <div style={{ fontSize: 22, color: D.ink3, fontFamily: FONT.mono }}>fps · 1s buckets</div>
        </div>
        <svg width={CW} height={CH} style={{ position: 'absolute', left: 4, top: 70, overflow: 'visible' }}>
          <defs>
            <linearGradient id="tam-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={D.blue} stopOpacity={0.55} />
              <stop offset="1" stopColor={D.blue} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="tam-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={D.blue} />
              <stop offset="1" stopColor={D.teal} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={CW} y1={CH * g} y2={CH * g} stroke={D.line} strokeWidth={1.5} />)}
          <path d={area} fill="url(#tam-area)" />
          <path d={line} fill="none" stroke="url(#tam-line)" strokeWidth={5} strokeLinejoin="round" />
          <circle cx={last[0]} cy={last[1]} r={10} fill={D.teal} />
          <circle cx={last[0]} cy={last[1]} r={22} fill={D.teal} opacity={0.22} />
        </svg>
      </Card>
      {/* Khu vực */}
      <Card x={290} y={870} w={1570} h={170}>
        <div style={{ display: 'flex', gap: 48, alignItems: 'center', height: '100%' }}>
          {regions.map(([name, v]) => (
            <div key={name} style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24 }}>
                <span style={{ color: D.ink2, fontFamily: FONT.mono }}>{name}</span>
                <span style={{ fontWeight: 650 }}>{Math.round(v * 100)}%</span>
              </div>
              <div style={{ marginTop: 14, height: 12, borderRadius: 6, background: 'rgba(150,180,255,0.1)' }}>
                <div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 6, background: `linear-gradient(90deg, ${D.blue}, ${D.teal})` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export const TextAsMask: React.FC = () => {
  const f = useCurrentFrame();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  // Vào: mặt nạ lau lên từ đường cơ sở + 1.04→1 chốt vị trí
  const intro = ramp(f, 0, IN_END, EASE.snappy);
  const wipe = ramp(f, 0, 16, EASE.out);
  const introS = 1.04 - 0.04 * intro;

  // Hít vào → lao vào (ease-in trong không gian logarit: mỗi frame tỉ lệ phóng to ngày càng lớn)
  const breath = ramp(f, BREATH0, RUSH0 - BREATH0, EASE.swift);
  const rush = Math.pow(ramp(f, RUSH0, RUSH1 - RUSH0, EASE.linear), 1.8); // trong không gian logarit t^1.8: càng lao càng nhanh
  const s0 = introS * (1 - 0.035 * breath);
  const maskS = s0 * Math.pow(MAX_S / s0, rush);
  // Lúc lao vào, kéo nét đứng L về đường giữa khung hình cùng lúc (camera nhắm vào lỗ cửa); lớp nội dung làm phép biến đổi nghịch đảo, hình sản phẩm đứng yên
  const cdx = (960 - ORIGIN_X) * rush;
  const cdy = (540 - ORIGIN_Y) * rush;
  const wrapT = `translate(${cdx.toFixed(2)}px, ${cdy.toFixed(2)}px) scale(${maskS})`;
  const innerT = `scale(${1 / maskS}) translate(${(-cdx).toFixed(2)}px, ${(-cdy).toFixed(2)}px)`;

  // Bảng: trôi (hai đầu nhẹ êm) → về vị trí khi lao vào (expo-out, hội tụ muộn 6f = bám theo)
  const drift = ramp(f, DRIFT0, DRIFT1 - DRIFT0, bezier(0.3, 0, 0.7, 1));
  const land = ramp(f, RUSH0, LAND1 - RUSH0, EASE.snappy);
  const dx = (150 - 300 * drift) * (1 - land);
  const dy = -110 * (1 - land); // giai đoạn trôi bảng dịch lên, để đường sáng của biểu đồ dòng chảy vừa xuyên qua đường eo của chữ, gradient vùng phủ kín nửa dưới của chữ
  const dashS = DASH_S0 + (1 - DASH_S0) * land;
  // Lớp tiếp quản: nét đứng phủ kín quá nửa khung hình rồi mới mờ hiện để lấp khe chữ
  const cover = interpolate(rush, [0.86, 0.95], [0, 1], clamp); // nét đứng đã phủ kín toàn màn hình (S≈24×) rồi mới đổi lớp, không có màn xám
  // Bóng đổ: rút đi ở đoạn đầu lúc lao vào
  const rim = 1 - interpolate(rush, [0, 0.25], [0, 1], clamp);
  // Dòng mày / phụ đề
  const eyebrow = ramp(f, 6, 20, EASE.out);
  const sub = ramp(f, 14, 18, EASE.out);
  const out = 1 - ramp(f, BREATH0, 10, EASE.exit);

  const dash = (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${dashS.toFixed(4)})`, transformOrigin: '50% 50%' }}>
      <Dashboard frame={f} />
    </div>
  );
  const clipBottom = `inset(0 0 ${((1 - wipe) * (1080 - BASE_Y + FS * 0.72)).toFixed(1)}px 0)`;

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.42, y: 0.12 }} fill={{ x: 0.85, y: 0.9 }} vignette={0.22} />

      {/* Bóng đổ hình chữ: một lớp bóng mềm có sắc độ khi cửa sổ bị “đào” vào sân khấu */}
      <img src={SHADOW_URL} style={{
        position: 'absolute', left: 0, top: 26, width: 1920, height: 1080, opacity: 0.2 * rim * intro, filter: 'blur(22px)',
        transform: wrapT, transformOrigin: ORIGIN, clipPath: clipBottom,
      }} />

      {/* Lớp mặt nạ: wrapper lo mask + phóng to; inner dùng co ngược 1/S để triệt tiêu biến dạng nội dung */}
      <div style={{
        position: 'absolute', inset: 0, transform: wrapT, transformOrigin: ORIGIN, clipPath: clipBottom,
        WebkitMaskImage: MASK_URL, maskImage: MASK_URL, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
        WebkitMaskSize: '1920px 1080px', maskSize: '1920px 1080px',
      }}>
        <div style={{ position: 'absolute', inset: 0, transform: innerT, transformOrigin: ORIGIN }}>{dash}</div>
      </div>

      {/* Lớp tiếp quản: bảng toàn màn hình cùng phép chuyển động, mờ hiện ở nửa sau lúc lao vào */}
      {cover > 0 && <div style={{ position: 'absolute', inset: 0, opacity: cover }}>{dash}</div>}

      {/* Dòng mày + phụ đề */}
      <div style={{ position: 'absolute', top: 214, width: '100%', textAlign: 'center', opacity: eyebrow * out }}>
        {/* Dòng mày = wordmark brand mẫu (chữ thường toàn bộ; giữ kiểu vào với khoảng cách chữ thu lại) */}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, verticalAlign: 'middle' }}>
          <BrandMark size={44} tone="light" />
          <span style={{ fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, color: L.ink, letterSpacing: `${(0.03 + (1 - eyebrow) * 0.3).toFixed(3)}em` }}>{BRAND.name}</span>
        </span>
      </div>
      <div style={{
        position: 'absolute', top: BASE_Y + 92, width: '100%', textAlign: 'center', fontFamily: FONT.sans, fontSize: 40, fontWeight: 500,
        letterSpacing: '-0.015em', color: L.ink2, opacity: sub * out, transform: `translateY(${((1 - sub) * 16).toFixed(2)}px)`,
      }}>
        From one prompt to <span style={{ color: L.ink, fontWeight: 700 }}>a finished launch film</span>.
      </div>
    </AbsoluteFill>
  );
};
