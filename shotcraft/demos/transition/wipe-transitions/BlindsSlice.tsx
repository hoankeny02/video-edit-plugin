// blinds-slice | lật đổi từng thanh kiểu rèm cửa so le
// 12 thanh dọc 160px lật mặt so le từ trái sang phải, sau khi làn sóng quét qua cả trang đổi từ A sang B.
//
// Thiết kế lại vòng hai (giấy · lật trang tạp chí lưới Swiss):
// - look = paper. Hai trang là hai trang liên tiếp của một ấn phẩm brand mẫu (đầu trang là wordmark brand mẫu): trang A giấy trắng ấm + chữ khổng lồ màu mực "Frame.",
//   trang B nguyên trang đỏ son + chữ khổng lồ trắng kem "Craft." (ghép lại là câu ngắn của brand Frame motion. Craft the shot.). Tương phản sáng tối và sắc độ làm từng lá của làn sóng đều đọc rõ.
//   Bố cục dùng lưới 12 cột (mỗi cột 160px, đường kẻ mảnh nhìn thấy) — **cột = lá**, rèm cửa lật trang dọc theo lưới bố cục, hình thức và thủ pháp đồng cấu.
// - Lá 3D thật: mỗi lá là tấm hai mặt preserve-3d (mặt trước lát cắt A, mặt sau lát cắt B, backface hidden), quanh trục dọc của chính nó
//   rotateY 0→180°, dùng chung perspective 1900px — lật tới 90° thì lá dựng đứng, lộ khe tối sau lá, dải tối quét theo làn sóng.
//   Đón sáng: mặt quay xa nguồn sáng chính tối dần theo sin(θ), mặt quay về nguồn sáng chính ở ~35° có một vệt highlight lướt qua (cắt trong lá, Q4); mép lá có đường sáng mảnh.
// - Nhịp: mỗi lá lật bằng spring vật lý (damping 13 / stiffness 75: ~13f tới 180°, quá đà ≈5° rồi hạ về, như lá thật đập vào vị trí);
//   xuất phát theo t^0.78 so le (khoảng cách 3.4f → 2.1f, đầu thưa sau dày, làn sóng càng lật càng nhanh, đồng thời có 4–5 lá đang xoay); trong lúc sóng máy quay đẩy tới rất nhẹ 1→1.02 rồi về 1.
// - Sau khi sóng xong gỡ lớp phủ (toàn bộ cấu trúc 3D gỡ đi, cả trang B ra thẳng, chữ sắc nét), sau đó đầu trang B một đường kẻ mảnh trắng kem vẽ từ trái sang phải, số trang nhảy sang 02.
//
// Bảng thời gian (30fps, tổng 132f):
//   0–24    hold trang A (máy quay 1→1.006 đẩy cực chậm, khung hình không chết)
//   24–52   xuất phát: lá i bắt đầu lật ở khung 24 + stagger(i, 12, 28, t^0.78) (đầu thưa sau dày)
//   24–~76  lật mặt: mỗi lá spring ~13f vào vị trí, quá đà ≈5° rồi hạ về; khe tối quét theo làn sóng
//   ~80     gỡ lớp phủ: sau khi spring của lá cuối hội tụ (|θ−180°|<0.3° liên tục 4 khung), cả trang B ra thẳng
//   82–102  dư âm: đường kẻ mảnh đầu trang được vẽ lại (snappy), máy quay 60–94f hạ về 1
//   102–132 hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, Grain, Vignette, ramp } from '../../_fixtures/Polish';
import { LOOKS, alpha, springAt, stagger, type } from '../../_fixtures/Look';
import { BrandWordmark } from '../../_fixtures/Brand';

export const BLINDS_SLICE_DURATION = 132;

const L = LOOKS.paper;
const STRIPS = 12;
const W = 160; // 12 × 160 = 1920 (= 12 cột của bố cục)
const WAVE0 = 24;
const SPAN = 28; // tổng khoảng so le xuất phát
// t^0.78: khoảng cách co dần từ ~3.4f xuống ~2.1f — làn sóng càng lật càng nhanh, nhưng sau lá đầu không bị chờ không (khoảng đầu của EASE.out 9f quá lề mề)
const startOf = (i: number) => WAVE0 + stagger(i, STRIPS, SPAN, (t) => Math.pow(t, 0.78));
const angleOf = (f: number, i: number) => {
  const s = startOf(i);
  return f < s ? 0 : 180 * springAt(f, s, { damping: 13, stiffness: 75 });
};
// Khung gỡ lớp phủ: sau khi spring của lá cuối hội tụ (|θ-180| < 0.3°)
const UNMASK = (() => {
  for (let f = startOf(STRIPS - 1); f < 200; f++) {
    let ok = true;
    for (let k = 0; k < 4; k++) if (Math.abs(angleOf(f + k, STRIPS - 1) - 180) > 0.3) ok = false;
    if (ok) return f;
  }
  return 80;
})();

const RED = '#e5432d';
const CREAM = '#fffaf3';

// ───────────── Bố cục hai trang ─────────────
type PageProps = { mark: 'dark' | 'light'; bg: string; ink: string; sub: string; accent: string; line: string; chapter: string; word: string; dot: string; body: string; page: string; rule?: number };

const Page: React.FC<PageProps> = ({ mark, bg, ink, sub, accent, line, chapter, word, dot, body, page, rule = 1 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: bg, overflow: 'hidden' }}>
    {/* Đường kẻ mảnh lưới 12 cột */}
    {Array.from({ length: STRIPS - 1 }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: (i + 1) * W, top: 0, bottom: 0, width: 1, background: line }} />
    ))}
    {/* Đầu trang */}
    <div style={{ position: 'absolute', left: 96, right: 96, top: 92, display: 'flex', alignItems: 'baseline', color: ink }}>
      {/* Wordmark đầu trang: brand mẫu (toàn chữ thường); biểu tượng lấy tone theo màu nền trang */}
      <div style={{ width: 480, alignSelf: 'center' }}>
        <BrandWordmark size={30} markScale={1.6} gap={14} tone={mark} color={ink} />
      </div>
      <div style={{ ...type(28, 500), color: sub, flex: 1 }}>Shot Recipe Journal</div>
      <div style={{ ...type(26, 500, { mono: true }), color: sub }}>Nº 07 — 2026</div>
    </div>
    <div style={{ position: 'absolute', left: 96, right: 96, top: 152, height: 2, background: ink, transform: `scaleX(${rule})`, transformOrigin: '0 50%' }} />
    {/* Trên phải: chương + nội dung chính (rơi vào cột 8–12) */}
    <div style={{ position: 'absolute', left: 7 * W, top: 250, width: 4 * W + 40, color: ink }}>
      <div style={{ ...type(28, 800, { caps: true }), letterSpacing: '0.2em', color: accent }}>{chapter}</div>
      <div style={{ ...type(52, 560), lineHeight: 1.14, letterSpacing: '-0.025em', marginTop: 26, whiteSpace: 'pre-line' }}>{body}</div>
    </div>
    {/* Chữ khổng lồ: bắt đầu từ cột 1 (khoảng cách đáy chừa đủ cho phần thòi xuống của "Rhythm" gốc) */}
    <div style={{
      position: 'absolute', left: 84, bottom: 156, color: ink, fontFamily: FONT.sans, fontSize: 400, fontWeight: 850,
      letterSpacing: '-0.065em', lineHeight: 0.8, whiteSpace: 'nowrap',
    }}>
      {word}<span style={{ color: dot }}>.</span>
    </div>
    <div style={{ position: 'absolute', right: 96, bottom: 168, color: sub, ...type(28, 500, { mono: true }) }}>{page}</div>
  </div>
);

const PageA: React.FC = () => (
  <Page mark="light" bg="#f3eee4" ink={L.ink} sub={L.ink2} accent={RED} line={alpha(L.ink, 0.07)} chapter="Chapter 01"
    word="Frame" dot={RED} body={"Shot recipes for\ncinematic product films."} page="01 / 02" />
);
const PageB: React.FC<{ rule?: number }> = ({ rule }) => (
  <Page mark="dark" bg={RED} ink={CREAM} sub={alpha(CREAM, 0.72)} accent={L.ink} line={alpha(CREAM, 0.13)} chapter="Chapter 02"
    word="Craft" dot={L.ink} body={"Direct the film.\nLet the agent shoot it."} page="02 / 02" rule={rule} />
);

// Lát cắt của một lá: lớp ngoài cắt rộng 160, lớp trong cả trang lệch âm để khớp vị trí
const Slice: React.FC<{ x: number; children: React.ReactNode }> = ({ x, children }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: -x, top: 0, width: 1920, height: 1080 }}>{children}</div>
  </div>
);

// Đón sáng mặt lá: mặt khuất sáng tối đi + khi quay về nguồn sáng chính thì lướt qua một vệt highlight (θf = góc quay của mặt đó so với nhìn thẳng, 0–90°)
const FaceLight: React.FC<{ th: number; lead: 'left' | 'right' }> = ({ th, lead }) => {
  const r = (th * Math.PI) / 180;
  const shade = 0.5 * Math.sin(r);
  const spec = 0.22 * Math.max(0, Math.cos((th - 35) * (Math.PI / 70))) * Math.sin(r * 2 > Math.PI ? Math.PI : r * 2);
  return (
    <>
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(${lead === 'left' ? 90 : 270}deg, rgba(20,12,6,${(shade * 0.7).toFixed(3)}) 0%, rgba(20,12,6,${shade.toFixed(3)}) 100%)`,
      }} />
      {spec > 0.005 && <div style={{ position: 'absolute', inset: 0, background: `rgba(255,248,236,${spec.toFixed(3)})`, mixBlendMode: 'screen' }} />}
      {/* Đường sáng mảnh ở mép lá */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, [lead]: 0, width: 2, background: `rgba(255,250,240,${(0.7 * Math.sin(r)).toFixed(3)})` } as React.CSSProperties} />
    </>
  );
};

export const BlindsSlice: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = 1 + 0.006 * ramp(frame, 0, WAVE0, EASE.smooth)
    + 0.014 * ramp(frame, WAVE0, 26, EASE.smooth) * (1 - ramp(frame, 60, 34, EASE.smooth));
  const rule = frame < UNMASK ? 1 : ramp(frame, UNMASK + 2, 20, EASE.snappy);

  let body: React.ReactNode;
  if (frame < startOf(0)) {
    body = <PageA />;
  } else if (frame >= UNMASK) {
    // Gỡ lớp phủ: cả trang B ra thẳng, đường kẻ mảnh đầu trang vẽ lại một lần (nhịp "dừng hẳn" sau khi lật trang)
    body = <PageB rule={rule} />;
  } else {
    body = (
      <>
        {/* Khe tối sau lá: bức tường lộ ra khi lá dựng đứng */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #1d1712 0%, #120d0a 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, perspective: 1900, perspectiveOrigin: '50% 50%' }}>
          {Array.from({ length: STRIPS }, (_, i) => {
            const x = i * W;
            const th = angleOf(frame, i);
            const front = th < 90;
            return (
              <div key={i} style={{
                position: 'absolute', left: x, top: 0, width: W, height: 1080, transformStyle: 'preserve-3d',
                transform: `rotateY(${(-th).toFixed(3)}deg)`, transformOrigin: '50% 50%',
              }}>
                {/* Mặt trước: lát cắt A */}
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', overflow: 'hidden' }}>
                  <Slice x={x}><PageA /></Slice>
                  {front && th > 0.05 && <FaceLight th={th} lead="left" />}
                </div>
                {/* Mặt sau: lát cắt B (xoay trước 180°, khi lá xoay đủ thì vừa hướng ra trước, không bị đảo gương) */}
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', overflow: 'hidden', transform: 'rotateY(180deg)' }}>
                  <Slice x={x}><PageB /></Slice>
                  {!front && Math.abs(180 - th) > 0.05 && <FaceLight th={Math.min(90, Math.abs(180 - th))} lead="right" />}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: '50% 50%' }}>
        {body}
      </div>
      {/* Vignette và hạt mặt giấy dùng chung: chỉ vẽ một lớp, hai trang dùng chung (đường nối chuyển cảnh không chồng vignette) */}
      <Vignette strength={0.2} inner={0.5} color={L.shadow} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
