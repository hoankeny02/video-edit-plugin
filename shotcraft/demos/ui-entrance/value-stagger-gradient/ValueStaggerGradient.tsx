// value-stagger-gradient — Value Stagger: gradient giá trị (bản chốt của motion-lab chuyển sang Remotion gốc)
// stagger không chỉ so le thời gian, mà còn trải giá trị thuộc tính thành gradient trên N phần tử: 16 cột khi vào cảnh
// delay=stagger(thời gian), đồng thời chiều cao/sắc độ/mờ đều là gradient số của stagger([from,to]);
// nhịp hai đổi from:'center', biên độ xung trải lại lấy tâm làm gốc.
// Tọa độ thiết kế 480×270 (DesignStage zoom phóng to, raster theo độ phân giải đích), số trong bảng thông số được chuẩn hóa theo hệ tọa độ này.
// Bản chỉnh chất cảm:
// - Cột dùng height để mọc (neo ở đáy) thay vì scaleY, góc bo không còn bị ép dẹt; highlight đón sáng ở đỉnh + bóng phản chiếu mặt đất + vạch chia đường nền;
// - phụ đề mã làm thành thanh mã tô màu cú pháp (chiều cao chữ đầu ra ≥38px), giữa hai nhịp câu đổi chéo trên dưới, không còn cắt cứng;
// - cụm cột và thanh mã bố cục căn giữa tổng thể; nền tối có sắc độ + ánh sáng dịu dưới cụm cột + vignette + hạt nhiễu (độ phân giải gốc).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { EASE, FONT, Grain, Vignette } from '../../_fixtures/Polish';

export const VALUE_STAGGER_GRADIENT_DURATION = 150; // 5000ms @30fps

// Tiện ích gradient số (tương đương chế độ value của stagger([a,b]))
const staggerVal = (i: number, n: number, a: number, b: number, ease?: (x: number) => number) => {
  let k = n <= 1 ? 0 : i / (n - 1);
  if (ease) k = ease(k);
  return lerp(k, a, b);
};

const N = 16;
const C = (N - 1) / 2;
const BARS = Array.from({ length: N }, (_, i) => ({
  i,
  hue: staggerVal(i, N, 200, 320), // gradient số: sắc độ trải ra
  hMax: staggerVal(i, N, 92, 32), // gradient số: chiều cao 1→0.35
  distC: Math.abs(i - C) / C,
}));

const BASE_Y = 196; // đường nền (px thiết kế)
const SWITCH = 0.52; // đổi câu mã giữa hai nhịp

// Đoạn tô màu cú pháp: [văn bản, màu]
const KEY = '#9aa3bd';
const FN = '#c9b3ff';
const NUM = '#86d4ff';
const STR = '#f3b58c';
const PUN = '#5f6782';
type Tok = [string, string];
const LINE1: Tok[] = [
  ['scale', KEY], [': ', PUN], ['stagger', FN], ['([', PUN], ['1', NUM], [', ', PUN], ['0.35', NUM], ['])', PUN],
  ['   hue', KEY], [': ', PUN], ['stagger', FN], ['([', PUN], ['200', NUM], [', ', PUN], ['320', NUM], ['])', PUN],
];
const LINE2: Tok[] = [
  ['pulse', KEY], [': ', PUN], ['stagger', FN], ['([', PUN], ['.06', NUM], [', ', PUN], ['.42', NUM], ['], { ', PUN],
  ['from', KEY], [': ', PUN], ["'center'", STR], [' })', PUN],
];

const Code: React.FC<{ toks: Tok[]; style: React.CSSProperties }> = ({ toks, style }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', whiteSpace: 'pre', ...style }}>
    {toks.map(([s, c], k) => (
      <span key={k} style={{ color: c }}>{s}</span>
    ))}
  </div>
);

export const ValueStaggerGradient: React.FC = () => {
  const t = useT();
  // Thanh mã: vào cảnh mờ hiện nổi lên; giữa hai nhịp câu cũ dịch lên mờ đi, câu mới thay vào từ dưới lên (≈5f chéo)
  const capIn = seg(t, 0.03, 0.12, EASE.out);
  const sw = seg(t, SWITCH - 0.018, SWITCH + 0.022, EASE.smooth);
  // Ánh sáng dịu dưới cụm cột trải ra theo nhịp một, nhịp hai xung tăng nhẹ
  const pulseC = Math.sin(seg(t, 0.56, 0.74) * Math.PI);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0e0f15 0%, #0a0b0f 100%)' }}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 46% 34% at 50% 66%, rgba(120,110,255,0.16), rgba(120,110,255,0) 70%)',
          opacity: 0.35 + 0.65 * seg(t, 0.06, 0.5) + pulseC * 0.3,
        }}
      />
      <DesignStage bg="transparent" raster="zoom">
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: FONT.mono }}>
          {/* thanh mã */}
          <div
            style={{
              position: 'absolute', left: '50%', top: 40, height: 22, width: 316, marginLeft: -158, borderRadius: 7,
              background: 'rgba(255,255,255,0.035)', boxShadow: 'inset 0 0 0 0.25px rgba(255,255,255,0.12), inset 0 0.25px 0 rgba(255,255,255,0.08)',
              overflow: 'hidden', opacity: capIn, transform: `translateY(${lerp(capIn, 4, 0).toFixed(3)}px)`,
            }}
          >
            <Code toks={LINE1} style={{ top: 5.6, fontSize: 9.5, lineHeight: '11px', opacity: 1 - sw, transform: `translateY(${(-sw * 12).toFixed(3)}px)` }} />
            <Code toks={LINE2} style={{ top: 5.6, fontSize: 9.5, lineHeight: '11px', opacity: sw, transform: `translateY(${((1 - sw) * 12).toFixed(3)}px)` }} />
          </div>
          {/* đường nền + vạch chia */}
          <div style={{ position: 'absolute', left: '7%', right: '7%', top: BASE_Y + 0.5, height: 0.3, background: 'rgba(255,255,255,0.12)', opacity: seg(t, 0.02, 0.1) }} />
          {BARS.map(({ i, hue, hMax, distC }) => {
            // Nhịp một: stagger thời gian (linear from first) × gradient số (y/blur cùng trải ra)
            const d = i * 0.02;
            const e = seg(t, 0.06 + d, 0.28 + d, E.outCubic);
            const y0 = staggerVal(i, N, 46, 14); // bản thân lượng dịch chuyển cũng là gradient
            const b0 = staggerVal(i, N, 8, 2); // gradient lượng mờ
            // Nhịp hai: from:'center' — sóng và biên độ đều trải lấy tâm làm gốc
            const w = seg(t, 0.56 + distC * 0.13, 0.74 + distC * 0.13);
            const pulse = Math.sin(w * Math.PI);
            const amp = lerp(1 - distC, 0.06, 0.42); // gradient biên độ: tâm lớn nhất
            const h = hMax * e * (1 + pulse * amp);
            const x = `${8 + i * 5.4}%`;
            const blur = (1 - e) * b0;
            const bright = 1 + pulse * 0.55;
            const body = `linear-gradient(180deg, hsl(${hue},80%,70%) 0%, hsl(${hue},72%,56%) 45%, hsl(${hue},66%,40%) 100%)`;
            return (
              <React.Fragment key={i}>
                {/* vạch chia */}
                <div style={{ position: 'absolute', top: BASE_Y + 3, left: `${8 + i * 5.4 + 1.7}%`, width: 0.3, height: 2.5, background: 'rgba(255,255,255,0.18)', opacity: seg(t, 0.02, 0.1) }} />
                {/* thân cột (neo ở đáy, height mọc) */}
                <div
                  style={{
                    position: 'absolute',
                    top: BASE_Y - h,
                    left: x,
                    width: '3.4%',
                    height: h,
                    borderRadius: 4,
                    background: body,
                    boxShadow: `inset 0 0.5px 0 rgba(255,255,255,0.45), inset 0 0 0 0.25px rgba(255,255,255,0.10), 0 0 10px hsla(${hue},85%,58%,${(0.18 + pulse * 0.22).toFixed(3)})`,
                    opacity: e,
                    filter: `${blur > 0.02 ? `blur(${blur.toFixed(2)}px) ` : ''}brightness(${bright.toFixed(3)})`,
                    transform: `translateY(${((1 - e) * y0).toFixed(3)}px)`,
                    overflow: 'hidden',
                  }}
                >
                  {/* thanh sáng đón sáng bên trái */}
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '34%', background: 'linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0))' }} />
                </div>
                {/* bóng phản chiếu mặt đất: lật, mờ dần, hơi nhòe */}
                <div
                  style={{
                    position: 'absolute',
                    top: BASE_Y + 1.5,
                    left: x,
                    width: '3.4%',
                    height: h * 0.45,
                    borderRadius: 4,
                    background: `linear-gradient(180deg, hsla(${hue},70%,52%,0.32), hsla(${hue},70%,40%,0))`,
                    opacity: e * 0.8,
                    filter: `blur(${(0.8 + blur).toFixed(2)}px) brightness(${bright.toFixed(3)})`,
                    transform: `translateY(${((1 - e) * y0 * 0.4).toFixed(3)}px)`,
                  }}
                />
              </React.Fragment>
            );
          })}
        </div>
      </DesignStage>
      <Vignette strength={0.5} color="#000000" inner={0.45} />
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};
