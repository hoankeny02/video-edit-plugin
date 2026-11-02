// product-card-progressive-assemble — thẻ chi tiết tự dựng như bị lấy từng trường
// Ảnh → tiêu đề → pill phân loại → giá (giá gốc bị gạch và hạ cấp, giá mới spring nhảy ra) → chính văn từng dòng + bút đánh dấu highlight → bảng màu → nút,
// cả thẻ suốt cảnh đẩy tới cực chậm. Hạ cấp giá là sự kiện "thay đổi" duy nhất của cả video, đặt ở chỗ nổi bật nhất giữa đoạn.
//
// Thiết kế lại lần hai (trắng sứ · trang chi tiết sản phẩm tự điền):
// - look = porcelain (trắng lạnh + xanh cobalt). Vẽ lại ở tọa độ gốc 1920: một thẻ chi tiết sản phẩm 1520×840 chiếm 79% bề rộng khung,
//   bên trái ảnh studio rộng 640 (biểu tượng brand mẫu làm chủ thể studio + nền liền mạch + bóng tiếp xúc), các trường bên phải dàn theo cỡ chữ thật:
//   tiêu đề 108px, giá 112px, chính văn 34px, pill 28px — không còn là chữ nhỏ phóng ra từ canvas nhỏ 480×270.
// - Thủ pháp được tăng cường: một "con trỏ điền" xanh cobalt (khung viền + nhãn nhỏ AUTOFILL) đi trước mỗi trường 2–3f nhảy tới khe của nó,
//   hình khung biến dạng không đối xứng in-out khi di chuyển giữa các trường; trước khi trường đặt vào, trong khe là thanh khung xương xám nhạt, lúc đặt vào khung xương mờ đi, nội dung nhô lên
//   — đọc ra là "biểu mẫu đang được tự điền từng ô một". Con trỏ là hiệu ứng ánh sáng nhân vật chính duy nhất (Q4), cuối cùng thu vào trong nút và biến mất.
// - Sự kiện giá: $449 trước hết đặt vào đầy đủ hold 18f, rồi trong 6f cùng cửa sổ "thu nhỏ + xám đi + gạch xóa quét từ trái", giá mới xanh cobalt
//   Free (Apache-2.0 mã nguồn mở) lò xo vật lý (damping 14) từ 1.18 thu về 1, chip OPEN SOURCE trượt vào trễ 6f.
// - Highlight bút đánh dấu: khối nền xanh cobalt 16% scaleX 0→1 từ trái sang phải 6f quét qua, nhanh hơn lúc trường đặt vào.
// - Kết: màu nền nút từ trái sang phải điền đầy (đen mực), con trỏ thu vào nút mờ đi.
//
// Bảng thời gian (30fps, tổng 172f):
//   0–14    thẻ nhô lên đặt vào (scale .96→1 + dịch lên 30px, expo-out), khe khung xương đã có
//   8–24    con trỏ → ảnh: tiết lộ ảnh studio (mất nét → rõ nét + sản phẩm 1.08→1 thu chậm)
//   20–34   con trỏ → tiêu đề: nhô lên từng chữ
//   30–44   con trỏ → pill: ba cái pop so le (cách 3f, vượt)
//   42–56   con trỏ → giá: $449 đặt vào
//   62–80   hạ cấp giá (biến đổi gấp 6f) + giá mới Free lò xo + chip
//   76–96   con trỏ → chính văn: ba dòng so le nhô lên (3f), hai chỗ highlight 86/90 quét qua
//   96–112  con trỏ → bảng màu: bốn cái pop (3f) + tên màu
//   114–128 con trỏ → nút: màu nền điền đầy trái→phải, con trỏ thu vào nút biến mất
//   0–132   cả thẻ đẩy tới 1→1.035 (in-out không đối xứng)
//   132–172 hold 40f, dừng hình gọn sạch
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, springAt, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const PRODUCT_CARD_PROGRESSIVE_ASSEMBLE_DURATION = 172;

const L = LOOKS.porcelain;
const BLUE = L.accent;

// Hình học thẻ (tọa độ khung hình)
const CW = 1520;
const CH = 840;
const CL = (1920 - CW) / 2;
const CT = (1080 - CH) / 2 + 6;
const PAD = 60;
const IMG = { x: PAD, y: PAD, w: 640, h: CH - PAD * 2 };
const COL = PAD + 640 + 64; // x của cột phải (cục bộ thẻ)
const COLW = CW - COL - PAD;

// Khe trường (tọa độ cục bộ thẻ) + frame con trỏ tới nơi
type Box = { x: number; y: number; w: number; h: number };
const F = {
  img: { box: { ...IMG }, at: 8 },
  title: { box: { x: COL, y: 66, w: 560, h: 150 }, at: 20 },
  pills: { box: { x: COL, y: 244, w: 560, h: 52 }, at: 30 },
  price: { box: { x: COL, y: 322, w: 670, h: 112 }, at: 42 }, // w 670: khung bao cả chip OPEN SOURCE
  body: { box: { x: COL, y: 462, w: COLW, h: 150 }, at: 76 },
  swatch: { box: { x: COL, y: 636, w: 520, h: 56 }, at: 96 },
  cta: { box: { x: COL, y: 716, w: COLW, h: 64 }, at: 114 },
};
const ORDER: (keyof typeof F)[] = ['img', 'title', 'pills', 'price', 'body', 'swatch', 'cta'];
const HOP = 6; // số frame con trỏ nhảy ô
const LAND = 2; // số frame sau khi con trỏ tới thì trường bắt đầu đặt vào
const PRICE_DROP = 62;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

// Khung hiện tại của con trỏ: giữa hai khung trường liền kề nội suy theo swift
const cursorBox = (f: number): Box & { k: number } => {
  let prev = F[ORDER[0]].box as Box;
  for (let i = 0; i < ORDER.length; i++) {
    const cur = F[ORDER[i]];
    const t0 = cur.at - HOP;
    if (f < cur.at) {
      const k = i === 0 ? 1 : ramp(f, t0, HOP, EASE.swift);
      const b = cur.box as Box;
      return { x: mix(prev.x, b.x, k), y: mix(prev.y, b.y, k), w: mix(prev.w, b.w, k), h: mix(prev.h, b.h, k), k };
    }
    prev = cur.box as Box;
  }
  return { ...prev, k: 1 };
};

// Trường đặt vào: khung xương mờ đi + nội dung dịch lên 18px mất nét mờ hiện (snappy 14f)
const landP = (f: number, key: keyof typeof F, extra = 0) => ramp(f, F[key].at + LAND + extra, 14, EASE.snappy);
const rise = (p: number, dist = 18): React.CSSProperties => ({
  opacity: clamp01(p * 1.8),
  transform: `translateY(${((1 - p) * dist).toFixed(2)}px)`,
  filter: p < 0.98 ? `blur(${((1 - p) * 6).toFixed(2)}px)` : undefined,
});
const pop = (f: number, start: number): React.CSSProperties => {
  const s = springAt(f, start, { damping: 13, stiffness: 260 });
  return { opacity: clamp01((f - start) / 4), transform: `scale(${mix(0.4, 1, s).toFixed(4)})` };
};

// Thanh khung xương (giữ chỗ xám nhạt trước khi trường đặt vào)
const Skeleton: React.FC<{ box: Box; fade: number; rows?: number[]; radius?: number }> = ({ box, fade, rows = [1], radius = 10 }) =>
  fade >= 1 ? null : (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: 1 - fade, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
      {rows.map((w, i) => (
        <div key={i} style={{ height: Math.min(28, (box.h - 14 * (rows.length - 1)) / rows.length), width: `${w * 100}%`, borderRadius: radius, background: '#e8edf5' }} />
      ))}
    </div>
  );

// Sản phẩm: biểu tượng brand mẫu làm chủ thể studio (bản nền sáng light), bên dưới là một mảng bóng tiếp xúc mặt đất độc lập (không phải bóng của biểu tượng)
const ProductMark: React.FC = () => (
  <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    <div style={{
      position: 'absolute', left: 40, right: 40, top: 326, height: 52, borderRadius: '50%',
      background: `radial-gradient(closest-side, ${alpha(L.shadow, 0.26)}, ${alpha(L.shadow, 0)})`,
    }} />
    <BrandMark size={368} tone="light" style={{ position: 'absolute', left: 46, top: 26 }} />
  </div>
);

const LINES: [string, boolean?][][] = [
  [['Shot recipes that '], ['direct every move', true], ['.']],
  [['Built on '], ['real page captures', true], [' and 2.5D,']],
  [['cut to the beat, rendered in Remotion.']],
];
// Bảng màu = bốn màu thương hiệu (look video thành phẩm có thể chọn)
const SWATCHES: [string, string][] = [[BRAND.ink, 'Ink'], [BRAND.paper, 'Paper'], [BRAND.amber, 'Amber'], [BRAND.slate, 'Slate']];

export const ProductCardProgressiveAssemble: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = ramp(frame, 0, 14, EASE.snappy);
  const push = 1 + 0.035 * ramp(frame, 0, 132, EASE.swift);

  // Tiến độ từng trường
  const img = landP(frame, 'img');
  const title = landP(frame, 'title');
  const price = landP(frame, 'price');
  const sw = landP(frame, 'swatch');
  const cta = ramp(frame, F.cta.at + LAND, 12, EASE.out);

  // Hạ cấp giá (6f cùng cửa sổ: thu nhỏ + xám đi + gạch xóa)
  const cut = ramp(frame, PRICE_DROP, 6, EASE.snappy);
  const strike = ramp(frame, PRICE_DROP, 5, EASE.out);
  const newP = springAt(frame, PRICE_DROP + 1, { damping: 14, stiffness: 240 });
  const chip = ramp(frame, PRICE_DROP + 7, 10, EASE.snappy);

  // Con trỏ
  const cb = cursorBox(frame);
  const cursorIn = ramp(frame, 2, 6, EASE.out);
  const cursorOut = ramp(frame, F.cta.at + 8, 8, EASE.exit);
  const cursorOp = cursorIn * (1 - cursorOut);
  const pad = 14 * (1 - cursorOut);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.05 }} fill={{ x: 0.85, y: 0.95 }} vignette={0.2} />
      {/* hậu cảnh: một quầng sáng xanh cobalt cực nhạt ở phía sau bên phải thẻ (tầng không gian) */}
      <div style={{ position: 'absolute', left: 1100, top: 520, width: 900, height: 700, background: `radial-gradient(closest-side, ${alpha(BLUE, 0.08)}, ${alpha(BLUE, 0)})` }} />

      <div style={{
        position: 'absolute', left: CL, top: CT, width: CW, height: CH,
        transform: `translateY(${((1 - enter) * 30).toFixed(2)}px) scale(${(mix(0.96, 1, enter) * push).toFixed(5)})`,
        transformOrigin: '50% 55%', opacity: clamp01(enter * 1.6),
      }}>
        {/* mặt thẻ: trắng + đường chân tóc + highlight trong + hai lớp bóng mềm mang sắc độ */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 36, background: 'linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%)',
          boxShadow: `inset 0 1px 0 #ffffff, 0 0 0 1px ${L.line}, 0 2px 4px ${alpha(L.shadow, 0.06)}, 0 40px 90px -20px ${alpha(L.shadow, 0.28)}`,
        }} />

        {/* khe khung xương */}
        <Skeleton box={{ x: COL, y: 66, w: 200, h: 26 }} fade={title} />
        <Skeleton box={{ x: COL, y: 112, w: 520, h: 96 }} fade={title} rows={[0.85]} radius={16} />
        <Skeleton box={F.pills.box} fade={landP(frame, 'pills')} rows={[0.62]} radius={26} />
        <Skeleton box={F.price.box} fade={price} rows={[0.38]} radius={16} />
        <Skeleton box={F.body.box} fade={landP(frame, 'body')} rows={[0.92, 0.86, 0.6]} />
        <Skeleton box={F.swatch.box} fade={sw} rows={[0.5]} radius={28} />
        <Skeleton box={F.cta.box} fade={cta} rows={[1]} radius={32} />

        {/* ảnh: nền studio liền mạch + biểu tượng */}
        <div style={{ position: 'absolute', left: IMG.x, top: IMG.y, width: IMG.w, height: IMG.h, borderRadius: 24, overflow: 'hidden', background: '#eef2f8' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: img, background: 'radial-gradient(110% 80% at 38% 26%, #ffffff 0%, #eef2f8 46%, #dde4ee 100%)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: '72%', bottom: 0, opacity: img, background: `linear-gradient(180deg, ${alpha(L.shadow, 0.04)}, ${alpha(L.shadow, 0)})` }} />
          <div style={{
            position: 'absolute', left: 90, top: 150, width: 460, height: 483,
            opacity: clamp01(img * 1.5),
            transform: `translateY(${((1 - img) * 26).toFixed(2)}px) scale(${mix(1.08, 1, ramp(frame, 10, 40, EASE.out)).toFixed(4)})`,
            filter: img < 0.98 ? `blur(${((1 - img) * 10).toFixed(2)}px)` : undefined,
          }}>
            <ProductMark />
          </div>
          <div style={{ position: 'absolute', left: 32, top: 30, fontFamily: FONT.mono, fontSize: 22, letterSpacing: '0.14em', color: L.ink3, opacity: img }}>01 / 06</div>
        </div>

        {/* eyebrow + tiêu đề */}
        <div style={{ position: 'absolute', left: COL, top: 66, fontFamily: FONT.mono, fontSize: 22, letterSpacing: '0.18em', color: L.ink3, ...rise(title, 10) }}>
          {BRAND.name.toUpperCase()} · AGENT SKILL
        </div>
        <div style={{ position: 'absolute', left: COL - 4, top: 104, ...type(112, 720), color: L.ink, letterSpacing: '-0.045em', whiteSpace: 'nowrap', ...rise(landP(frame, 'title', 2), 26) }}>
          {BRAND.short}
        </div>

        {/* pill phân loại: pop so le */}
        <div style={{ position: 'absolute', left: COL, top: F.pills.box.y, display: 'flex', gap: 12 }}>
          {['Agent skill', 'Remotion', 'Shot recipes'].map((t, i) => (
            <div key={t} style={{
              ...type(28, 560), color: i === 2 ? L.ink : L.ink2, padding: '10px 22px', borderRadius: 99,
              background: i === 2 ? '#ffffff' : L.surface2, boxShadow: i === 2 ? `inset 0 0 0 1.5px ${alpha(L.ink, 0.16)}` : `inset 0 0 0 1px ${L.line}`,
              transformOrigin: 'left center', ...pop(frame, F.pills.at + LAND + i * 3),
            }}>{t}</div>
          ))}
        </div>

        {/* hàng giá: $449 đặt vào → hạ cấp; Free lò xo nhảy ra; chip trượt vào */}
        <div style={{ position: 'absolute', left: COL, top: F.price.box.y, height: 112, width: 680, ...rise(price, 16) }}>
          <div style={{
            position: 'absolute', left: 0, bottom: 4, ...type(112, 760), letterSpacing: '-0.04em',
            color: cut > 0.5 ? L.ink3 : L.ink, transform: `scale(${mix(1, 0.46, cut).toFixed(4)})`, transformOrigin: '0% 88%', whiteSpace: 'nowrap',
          }}>
            $449
            <span style={{
              position: 'absolute', left: -6, right: -6, top: '50%', height: 9, borderRadius: 4, background: L.ink3,
              transform: `scaleX(${strike.toFixed(4)})`, transformOrigin: 'left center',
            }} />
          </div>
          <div style={{
            position: 'absolute', left: 150, bottom: 4, ...type(112, 780), letterSpacing: '-0.04em', color: BLUE, whiteSpace: 'nowrap',
            opacity: clamp01((frame - PRICE_DROP - 1) / 3), transform: `scale(${mix(1.18, 1, newP).toFixed(4)})`, transformOrigin: '0% 80%',
          }}>
            Free
          </div>
          <div style={{
            position: 'absolute', left: 412, top: 40, ...type(26, 700), color: BLUE, background: alpha(BLUE, 0.1),
            boxShadow: `inset 0 0 0 1.5px ${alpha(BLUE, 0.25)}`, padding: '8px 16px', borderRadius: 99, letterSpacing: '0.04em', whiteSpace: 'nowrap',
            opacity: chip, transform: `translateX(${((1 - chip) * -16).toFixed(2)}px)`,
          }}>
            OPEN SOURCE
          </div>
        </div>

        {/* chính văn: ba dòng so le + bút đánh dấu highlight */}
        <div style={{ position: 'absolute', left: COL, top: F.body.box.y, width: COLW, ...type(34, 450), lineHeight: '50px', color: L.ink2, letterSpacing: '-0.012em' }}>
          {LINES.map((segs, li) => (
            <div key={li} style={{ whiteSpace: 'nowrap', ...rise(landP(frame, 'body', li * 3), 14) }}>
              {segs.map(([txt, mark], si) => !mark ? <span key={si}>{txt}</span> : (
                <span key={si} style={{ position: 'relative', display: 'inline-block' }}>
                  <span style={{
                    position: 'absolute', left: -4, right: -4, top: 6, bottom: 4, borderRadius: '4px 8px 6px 3px',
                    background: alpha(BLUE, 0.16), transform: `scaleX(${ramp(frame, 86 + li * 4, 6, EASE.out).toFixed(4)})`, transformOrigin: 'left center',
                  }} />
                  <span style={{ position: 'relative', color: L.ink, fontWeight: 620 }}>{txt}</span>
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* bảng màu: bốn cái pop + tên màu */}
        <div style={{ position: 'absolute', left: COL, top: F.swatch.box.y, height: 56, display: 'flex', alignItems: 'center', gap: 16 }}>
          {SWATCHES.map(([c], i) => (
            <div key={c} style={{
              width: 52, height: 52, borderRadius: 26, marginRight: i === 0 ? 4 : 0,
              background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), rgba(255,255,255,0) 55%), ${c}`,
              boxShadow: i === 0 ? `0 0 0 4px #ffffff, 0 0 0 6px ${L.ink}` : `inset 0 0 0 1px ${alpha(L.ink, 0.12)}`,
              ...pop(frame, F.swatch.at + LAND + i * 3),
            }} />
          ))}
          <div style={{ marginLeft: 14, ...type(30, 450), color: L.ink3, ...rise(ramp(frame, F.swatch.at + 12, 12, EASE.snappy), 10) }}>
            Look · <span style={{ color: L.ink, fontWeight: 650 }}>Ink</span>
          </div>
        </div>

        {/* nút: màu nền điền từ trái sang phải */}
        <div style={{ position: 'absolute', left: F.cta.box.x, top: F.cta.box.y, width: F.cta.box.w, height: F.cta.box.h, borderRadius: 32, overflow: 'hidden', opacity: clamp01(cta * 4) }}>
          <div style={{ position: 'absolute', inset: 0, background: L.ink, transform: `scaleX(${cta.toFixed(4)})`, transformOrigin: 'left center' }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...type(30, 650), color: '#ffffff', opacity: ramp(frame, F.cta.at + 8, 8, EASE.out) }}>
            Get the skill <span style={{ opacity: 0.5 }}>—</span> Free
          </div>
        </div>

        {/* con trỏ điền: khung viền + nhãn AUTOFILL, đi trước trường nhảy ô */}
        {cursorOp > 0.01 && (
          <div style={{
            position: 'absolute', left: cb.x - pad, top: cb.y - pad, width: cb.w + pad * 2, height: cb.h + pad * 2,
            borderRadius: 22, border: `2.5px solid ${BLUE}`, background: alpha(BLUE, 0.04), opacity: cursorOp,
            boxShadow: `0 0 0 6px ${alpha(BLUE, 0.08)}, 0 10px 30px ${alpha(BLUE, 0.16)}`,
          }}>
            <div style={{
              position: 'absolute', right: 18, top: -17, height: 32, padding: '0 12px', borderRadius: 8, background: BLUE, color: '#ffffff',
              display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT.mono, fontSize: 18, letterSpacing: '0.14em', whiteSpace: 'nowrap',
            }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: '#ffffff', opacity: 0.6 + 0.4 * Math.sin(frame / 3) }} />
              AUTOFILL
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
