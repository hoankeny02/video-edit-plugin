// aurora-bloom-bg-flip — Aurora Bloom: cực quang bốc lên đảo màu nền (bản chốt của motion-lab chuyển sang Remotion gốc)
// Nền xám nhạt nổi lên các blob tím cam nhoè nét từ phía dưới, sau đó cả màu nền trong 0.35s bị ép tối gần đen, blob bị ép thành dư quang;
// chữ đồng bộ blur-out → đổi câu blur-in (màu nhấn→trắng thu màu), giữa hai câu để trống không cross-fade.
// Nội dung chữ là bước ngoặt tường thuật của brand mẫu (Promos took weeks → Meet brand mẫu); màu tím cam của blob/chữ là màu ánh sáng
// của chính hiệu ứng này (hằng số DEEPP), khi áp dụng có thể đổi cả nhóm sang màu dự án.
// Toạ độ thiết kế 480×270 (DesignStage phóng to đồng tỷ lệ), số liệu bảng thông số được hiệu chuẩn theo hệ toạ độ này.
//
// Nâng chất cảm: cực quang tách thành bốn lớp "tím chính + lõi cam + chuyển tiếp magenta + mép trắng hoà", mỗi lớp trôi tương đối riêng, lõi cam thật sự lộ ra;
// lúc đảo màu nhóm blob co nhẹ (scale −6%) đọc như "bị ép thành dư quang", dư quang cảnh tối nhờ lớp chuyển tiếp magenta giữ được sắc không bị xám;
// ánh sáng mềm phía trên cảnh sáng / ánh trời lạnh cảnh tối khiến cả hai màu nền đều không phẳng chết; suốt cảnh có hạt nhiễu chống banding gradient diện rộng.
// Chữ: câu A trong lúc đứng yên đẩy lại gần rất chậm (không chết frame), lúc blur-out nổi lên theo ánh sáng; câu B blur-in kèm nổi lên 6px rồi hạ vị trí;
// trục thời gian dịch sớm tổng thể ≈0.06, câu B thu màu xong ở t≈0.90, đoạn cuối để ≈0.5s chốt đứng yên (bản gốc chữ cuối đến hết video vẫn là màu tím).
import React from 'react';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { EASE, FONT as PF, Grain, Vignette } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

export const AURORA_BLOOM_BG_FLIP_DURATION = 156; // 5200ms @30fps

// Nội suy bộ ba RGB → màu CSS (effect.js dùng chung mix mức file, ở đây viết gộp tại chỗ)
const mix = (a: number[], b: number[], k: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
const DEEPP = [124, 92, 255]; // màu ánh sáng của chính hiệu ứng (tím đậm)
const WHITE = [245, 245, 250];
const LIGHT = [236, 236, 236]; // màu nền cảnh sáng
const DARK = [10, 10, 18]; // màu nền cảnh tối
const INK = [22, 23, 28]; // chữ cảnh sáng (gần đen ngả lạnh)

// Nội dung chữ (số từ/độ dài chữ sát phim gốc For many years / everything changed, nhịp lệch pha từng từ dựa vào điều này):
// Câu A 3 từ kể nỗi đau cũ, câu B 2 từ lộ tên brand (wordmark viết thường hết)
const WA = 'Promos took weeks'.split(' ');
const WB = ['Meet', BRAND.name];

// Trục thời gian (t chuẩn hoá)
const RISE: [number, number] = [0.04, 0.56]; // cực quang bốc lên
const FLIP: [number, number] = [0.57, 0.64]; // đảo màu nền ≈0.36s (điểm sống còn)
const A_OUT = 0.4; // từ đầu câu A bắt đầu blur-out (stagger 0.04, mỗi từ 0.10) → 0.58 xong
const B_IN = 0.7; // từ đầu câu B blur-in (stagger 0.05, mỗi từ 0.11); 0.12 ≈ 0.6s khoảng trống không chữ

export const AuroraBloomBgFlip: React.FC = () => {
  const t = useT();
  // blob bốc lên + phóng to
  const rise = seg(t, RISE[0], RISE[1], E.outCubic);
  const flip = seg(t, FLIP[0], FLIP[1], E.inOutQuad); // ép tối nhanh, cố ý chỉ ~0.35s
  // Lúc đảo blob nhóm co nhẹ: "co" lại thành dư quang, kèm chút giảm chấn bật lại (overshoot đọc như bị ấn xuống rồi vững lại)
  const squash = seg(t, FLIP[0], FLIP[1] + 0.06, EASE.overshoot);
  // Trôi tương đối của lõi cam / lớp magenta (khác tần số, khác pha, bên trong blob có dòng chảy chứ không phải cả khối lên xuống)
  const drift = Math.sin(t * Math.PI * 2.2);
  const drift2 = Math.sin(t * Math.PI * 1.6 + 1.1);

  const blob = (style: React.CSSProperties, color: string, stop = 68): React.CSSProperties => ({
    position: 'absolute',
    borderRadius: '50%',
    filter: 'blur(60px)',
    background: `radial-gradient(circle,${color} 0%,${color.replace(/[\d.]+\)$/, '0)')} ${stop}%)`,
    ...style,
  });

  return (
    <DesignStage bg={mix(LIGHT, DARK, flip)}>
      {/* Ánh sáng mềm phía trên cảnh sáng (thu lại khi đảo) + ánh trời lạnh cảnh tối (xuất hiện sau khi đảo), cả hai màu nền đều có ánh sáng định hướng */}
      <div
        style={{
          position: 'absolute', inset: 0, opacity: 1 - flip,
          background: 'radial-gradient(ellipse 70% 60% at 50% 8%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute', inset: 0, opacity: flip,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(70,72,120,0.22) 0%, rgba(70,72,120,0) 70%)',
        }}
      />
      {/* Nhóm blob nhoè nét: cả khối translateY bốc lên + scale phóng to, sau flip bị ép thành dư quang */}
      <div
        style={{
          position: 'absolute',
          inset: '-10%',
          transform: `translateY(${lerp(rise, 32, -6)}%) scale(${lerp(rise, 1, 1.25) * (1 - 0.06 * squash)})`,
          opacity: lerp(flip, 1, 0.4),
        }}
      >
        {/* Blob chính màu tím */}
        <div style={blob({ left: '8%', bottom: '-45%', width: '90%', height: '85%' }, 'rgba(107,79,224,.85)')} />
        {/* Lớp chuyển tiếp magenta: màu trung gian giữa tím và cam, tránh hai màu ghép cứng ra dải xám */}
        <div
          style={blob(
            { left: '22%', bottom: '-36%', width: '60%', height: '58%', transform: `translateX(${drift2 * 6}%)` },
            'rgba(176,86,170,.6)', 64,
          )}
        />
        {/* Lõi cam: trôi ngang chậm, cao hơn lớp chính một chút, lúc bốc lên lộ đầu trước */}
        <div
          style={blob(
            { left: '32%', bottom: '-18%', width: '44%', height: '46%', transform: `translateX(${drift * 8}%)` },
            'rgba(217,122,74,.9)', 66,
          )}
        />
        {/* Mép trắng hoà: thu lại trong cảnh tối */}
        <div
          style={{
            ...blob({ left: '-12%', bottom: '-40%', width: '64%', height: '60%' }, 'rgba(255,255,255,.8)', 62),
            opacity: 1 - flip,
          }}
        />
      </div>

      {/* Hàng chữ: flex căn giữa, hai câu mỗi câu định vị tuyệt đối (căn giữa cùng một điểm, không chiếm chỗ nhau) */}
      <div
        style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: PF.sans, fontWeight: 600, fontSize: 26, letterSpacing: '-0.022em',
        }}
      >
        {/* Chữ A: đẩy lại gần rất chậm khi đứng yên, giai đoạn blob bốc lên blur-out từng từ (bị ánh sáng nuốt thì nổi lên theo ánh sáng) */}
        <div style={{ position: 'absolute', transform: `scale(${lerp(seg(t, 0, A_OUT + 0.18, EASE.swift), 1, 1.035)})` }}>
          {WA.map((w, i) => {
            const out = seg(t, A_OUT + i * 0.04, A_OUT + 0.1 + i * 0.04, E.inQuad);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  margin: '0 .16em',
                  color: mix(INK, INK, 0), // màu chữ cảnh sáng
                  opacity: 1 - out,
                  filter: out > 0.005 ? `blur(${out * 8}px)` : 'none',
                  transform: `translateY(${-out * 5}px)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        {/* Chữ B sau khoảng trống: blur-in từng từ + nổi lên rồi hạ vị trí + thu màu tím→trắng (khoảnh khắc chốt chuyển trắng = bản chốt) */}
        <div style={{ position: 'absolute' }}>
          {WB.map((w, i) => {
            const d0 = B_IN + i * 0.05;
            const a = seg(t, d0, d0 + 0.11, E.outQuint);
            const c = seg(t, d0 + 0.06, d0 + 0.15, E.outQuad);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  margin: '0 .16em',
                  opacity: a,
                  filter: a < 0.995 ? `blur(${(1 - a) * 8}px)` : 'none',
                  transform: `translateY(${(1 - a) * 6}px)`,
                  color: mix(DEEPP, WHITE, c),
                  // Chữ tím trước khi thu màu có chút tự phát sáng, chuyển trắng thì thu lại
                  textShadow: `0 0 ${10 * (1 - c)}px rgba(124,92,255,${(0.45 * a * (1 - c)).toFixed(3)})`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>

      <Vignette strength={lerp(flip, 0.07, 0.55)} inner={0.45} color="#0c0c16" />
      <Grain opacity={lerp(flip, 0.05, 0.09)} blend="soft-light" scale={0.25} />
    </DesignStage>
  );
};
