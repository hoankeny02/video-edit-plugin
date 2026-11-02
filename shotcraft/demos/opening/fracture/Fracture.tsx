// fracture — Fracture Reassemble, mảnh vỡ hội tụ (motion-lab chốt bản, chuyển sang Remotion gốc)
// Các ô 5×5 từ trạng thái mảnh vỡ ngẫu nhiên trong không gian 3D (±dịch chuyển lớn + xoay ngẫu nhiên ba trục) hội tụ thành cả tấm poster,
// vào vị trí theo khoảng cách Manhattan từ tâm ra ngoài dạng gợn sóng; sau hold, mọi mảnh vỡ theo hướng rời xa tâm xoay tăng tốc bay ra khỏi khung hình.
// Phát xuôi = mở đầu, phát ngược = chuyển cảnh. Toạ độ thiết kế 480×270 (DesignStage phóng to theo tỉ lệ), thông số được chuẩn định theo hệ toạ độ này.
//
// Nâng chất cảm:
// - 25 ô cắt từ **cùng một tấm poster** (mỗi ô lệch background-position theo ô của mình), ghép đủ mới thấy hình hoàn chỉnh,
//   chứ không phải 25 ô mỗi ô một màu chắp vá; poster = nền sâu tông lạnh + ánh sáng mềm góc trên trái + một cung chân trời phát sáng ở đáy + tiêu đề
// - Tiêu đề in trên poster (mỗi ô mang mảnh chữ của mình), sáng lên ở đoạn hold; lúc rời cảnh chữ bị xé đi cùng các mảnh vỡ, không mờ dần riêng nữa
// - Ô được làm sáng tối theo hướng (càng nghiêng hướng camera càng tối), mép trên có 1px highlight đón sáng; ~10f cuối lúc vào vị trí là một lần lắc nhỏ tắt dần = “tách” vào khớp
// - Đoạn hold cả tấm poster đẩy lại gần cực chậm 3%; đoạn bay (hội tụ/tản ra) bọc CameraMotionBlur, đoạn hold không bọc
// - Nền từ #0b0b10 phẳng chết đổi sang nền sâu ánh sáng mềm có sắc độ + một quầng sáng môi trường sau poster sáng lên theo mức độ ghép
// - DesignStage dùng raster="zoom": chữ trong ô 3D được raster hoá theo độ phân giải đích, không dựa vào transform phóng to bitmap (Q2)
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { DesignStage, E, rand, seg, useT } from '../../_fixtures/Motion';
import { bezier, Backdrop, FONT, Grain } from '../../_fixtures/Polish';
import { BrandWordmark } from '../../_fixtures/Brand';

export const FRACTURE_DURATION = 156; // 5200ms @30fps

const N = 5;
const ACCENT_HUE = 218; // sắc độ nhấn của mẫu, có thể thay theo dự án (toàn bộ màu poster đều suy ra từ đây)
const PW = 380; // kích thước thiết kế của poster (sau khi ghép)
const PH = 230;
const TW = PW / N; // 76 — khoảng cách ô
const TH = PH / N; // 46
const SEAM = 0.5; // đường ghép (px thiết kế, sau phóng to là 2px) — ghép đủ vẫn nhận ra là các ô, mà không cắt khuyết nét chữ

// Đường cong hội tụ: khởi đầu mềm, giữa nhanh, trước khi vào vị trí giảm tốc dài (so với inOutCubic đối xứng thì “hút” vào khe hơn)
const landEase = bezier(0.42, 0, 0.3, 1);

// Ảnh nền poster (cả tấm, vẽ theo PW×PH; mỗi ô lấy ô của mình)
const h = ACCENT_HUE;
const POSTER_BG = [
  // Cung chân trời phát sáng ở đáy: một vòng nhẫn mảnh sáng + quầng mềm phía ngoài
  `radial-gradient(circle at 64% 168%, rgba(0,0,0,0) 0 61%, hsla(${h},80%,78%,0.85) 61.6%, hsla(${h},70%,62%,0.28) 63.2%, hsla(${h},60%,50%,0) 70%)`,
  // Ánh sáng nền bên trong cung
  `radial-gradient(ellipse 70% 55% at 64% 100%, hsla(${h},70%,55%,0.32) 0%, hsla(${h},70%,45%,0) 70%)`,
  // Ánh sáng chính góc trên trái
  `radial-gradient(ellipse 55% 75% at 18% 0%, hsla(${h},45%,78%,0.30) 0%, hsla(${h},45%,70%,0) 65%)`,
  // Màu nền: gradient dọc nền sâu tông lạnh
  `linear-gradient(165deg, hsl(${h},30%,21%) 0%, hsl(${h},34%,12%) 55%, hsl(${h},38%,8%) 100%)`,
].join(', ');

// Bảng tham số ô: ô vị trí + trạng thái mảnh vỡ ngẫu nhiên lúc vào + hướng rời đi (hạt giống hoàn toàn trùng effect.js)
const TILES = Array.from({ length: N * N }, (_, seed) => {
  const r = Math.floor(seed / N);
  const c = seed % N;
  // Hướng rời đi: rời xa tâm khung hình (ô ở tâm cho góc ngẫu nhiên), đảm bảo tất cả bay ra khỏi khung hình
  const ang =
    r === 2 && c === 2
      ? rand(seed + 300) * Math.PI * 2
      : Math.atan2(r - 2 + (rand(seed + 310) - 0.5) * 0.8, c - 2 + (rand(seed + 320) - 0.5) * 0.8);
  return {
    r,
    c,
    dx: (rand(seed) - 0.5) * 900,
    dy: (rand(seed + 50) - 0.5) * 600,
    dz: (rand(seed + 100) - 0.3) * 700,
    rx: (rand(seed + 150) - 0.5) * 360,
    ry: (rand(seed + 200) - 0.5) * 360,
    rz: (rand(seed + 250) - 0.5) * 360,
    exX: Math.cos(ang) * (620 + rand(seed + 330) * 260),
    exY: Math.sin(ang) * (470 + rand(seed + 340) * 220),
    exR: (rand(seed + 350) - 0.5) * 300,
    wob: rand(seed + 360) < 0.5 ? -1 : 1, // hướng lắc nhỏ lúc vào khe
    delay: (Math.abs(r - 2) + Math.abs(c - 2)) * 0.045,
  };
});

// Chữ trên poster: dòng mày + wordmark brand mẫu (biểu tượng + wordmark chữ thường; in trên poster, cắt lát theo ô)
const PosterType: React.FC<{ on: number }> = ({ on }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: PW,
      height: PH,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      // Đệm đáy 16 (= chiều cao dòng mày + gap): tâm wordmark rơi đúng vào tâm ô hàng thứ 3 (y=115), biểu tượng không bị đường ghép ngang cắt
      paddingBottom: 16,
      boxSizing: 'border-box',
      fontFamily: FONT.sans,
      color: '#f3f5fb',
      opacity: on,
    }}
  >
    <div style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: '0.24em', color: `hsla(${h},70%,86%,0.85)` }}>
      INTRODUCING
    </div>
    {/* Khi cỡ chữ 22 cả dòng căn giữa, biểu tượng vừa rơi vào ô cột thứ 2 (x≈76–119), không vắt qua đường ghép dọc */}
    <BrandWordmark size={22} tone="dark" gap={9} />
  </div>
);

const Scene: React.FC = () => {
  const t = useT();
  const T = FRACTURE_DURATION - 1; // đổi t→frame
  const typeOn = seg(t, 0.42, 0.52, E.outCubic);
  // Đoạn hold đẩy lại gần cực chậm (0.45 bắt đầu, lúc tản ra tiếp tục giữ tốc độ không phanh gấp)
  const push = 1 + 0.03 * seg(t, 0.45, 1, E.inOutQuad);
  // Mức độ ghép → ánh sáng môi trường sau poster
  const whole = seg(t, 0.28, 0.55, E.outCubic) * (1 - seg(t, 0.7, 0.86, E.inQuad));
  return (
    <DesignStage raster="zoom">
      <Backdrop tone="dark" light={{ x: 0.5, y: 0.08 }} accent={`hsl(${h},70%,60%)`} grain={0} vignette={0.55} />
      {/* Ánh sáng môi trường sau poster: sáng lên khi ghép đủ, như poster đang phát sáng */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 52% 56% at 50% 52%, hsla(${h},70%,58%,0.26) 0%, hsla(${h},70%,50%,0) 70%)`,
          opacity: whole,
        }}
      />
      <div style={{ position: 'absolute', inset: 0, perspective: 900, overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: PW,
            height: PH,
            margin: `${-PH / 2}px 0 0 ${-PW / 2}px`,
            transformStyle: 'preserve-3d',
            transform: `scale(${push})`,
          }}
        >
          {TILES.map((tl, i) => {
            const land = tl.delay + 0.34;
            const tin = seg(t, tl.delay, land, landEase);
            // Cửa sổ rời cảnh siết lại: ô góc muộn nhất 0.79 mới bay, bay xong trước 0.97 (bản gốc 0.85 mới bay khiến lúc t=1 vẫn chưa ra khỏi khung)
            const tout = seg(t, 0.7 + tl.delay * 0.5, 0.7 + tl.delay * 0.5 + 0.18, E.inCubic);
            const inv = 1 - tin; // vào: trạng thái mảnh vỡ → vào vị trí
            // Lắc nhỏ lúc vào khe: ~10f sau khi vào vị trí rotateX lắc tắt dần một lần (≤2.5°) + hơi ép vào z
            const since = (t - land) * T; // số frame đã trôi qua sau khi vào vị trí
            const settle = since > 0 && since < 14 ? Math.exp(-since / 3.2) * Math.sin(since * 0.75) : 0;
            const rx = tl.rx * inv + tl.wob * 2.5 * settle;
            const ry = tl.ry * inv;
            const rz = tl.rz * inv + tl.exR * tout;
            const tz = tl.dz * inv - 4 * Math.abs(settle);
            // Làm sáng tối theo hướng: pháp tuyến càng lệch khỏi camera càng tối (cosθ = cos rx · cos ry)
            const facing = Math.abs(Math.cos((rx * Math.PI) / 180) * Math.cos((ry * Math.PI) / 180));
            const shade = (1 - facing) * 0.6;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: tl.c * TW + SEAM / 2,
                  top: tl.r * TH + SEAM / 2,
                  width: TW - SEAM,
                  height: TH - SEAM,
                  borderRadius: 1.6,
                  overflow: 'hidden',
                  transform: `translate3d(${tl.dx * inv + tl.exX * tout}px,${tl.dy * inv + tl.exY * tout}px,${tz}px)
          rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
                  opacity: Math.min(1, tin * 2.5), // rời cảnh không mờ dần, thực thể bay ra khỏi khung hình
                  boxShadow: `inset 0 0.35px 0 rgba(255,255,255,0.16), inset 0 0 0 0.3px rgba(255,255,255,0.07)`,
                }}
              >
                {/* Lát poster của ô này (ảnh nền + chữ), dịch ngược theo vị trí ô */}
                <div style={{ position: 'absolute', left: -tl.c * TW - SEAM / 2, top: -tl.r * TH - SEAM / 2, width: PW, height: PH, background: POSTER_BG }}>
                  <PosterType on={typeOn} />
                </div>
                {/* Sáng tối theo hướng */}
                {shade > 0.004 && <div style={{ position: 'absolute', inset: 0, background: `rgba(4,6,12,${shade.toFixed(3)})` }} />}
              </div>
            );
          })}
        </div>
      </div>
    </DesignStage>
  );
};

export const Fracture: React.FC = () => {
  const t = useT();
  // Chỉ thêm motion blur cho đoạn bay: hội tụ (t<0.53) và tản ra (t>0.7); đoạn hold đọc chữ nên giữ sắc nét
  const flying = t < 0.53 || t > 0.7;
  return (
    <AbsoluteFill>
      {flying ? (
        <CameraMotionBlur shutterAngle={170} samples={8}>
          <Scene />
        </CameraMotionBlur>
      ) : (
        <Scene />
      )}
      {/* Hạt nhiễu đặt ngoài blur (lấy mẫu nhiều lần sẽ làm hạt bị phẳng) */}
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};
