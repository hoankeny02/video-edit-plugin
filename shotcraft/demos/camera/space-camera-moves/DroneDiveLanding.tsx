import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { FakeDashboard } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, Grain, mix, ramp } from '../../_fixtures/Polish';

// drone-dive-landing: góc nhìn thượng đế nhìn xuống dashboard nằm phẳng cả trang (góc cúi gần vuông góc, thu nhỏ ở giữa),
// camera lao xuống — góc cúi được nâng phẳng, trang phóng to đứng thẳng, đoạn cuối giảm tốc đuôi dài kiểu đệm khí,
// dừng vững ngay trước thẻ hero để cận cảnh. Là bản dịch sang đường máy của cảnh drone FPV lao xuống hạ cánh.
//
// Điểm cải tổ: trang không còn là một tấm mỏng lơ lửng trong khoảng trống — nó lơ lửng phía trên một mặt đất lưới chấm
// (mặt đất và trang cùng ở trong một thế giới 3D, khi lao xuống lưới chấm ập về phía ống kính làm tham chiếu tốc độ), trên mặt đất
// có bóng tiếp xúc cùng hình dạng, siết lại và đặc dần theo "hạ cánh"; trước khi lao xuống có ~2.5% chuẩn bị nâng lên; sau khi dừng
// xung quanh hơi tối đi, tiêu điểm thu về thẻ hero, và để 1.2s thở.
//
// thẻ hero = ô trái trên của lưới A trong FakeDashboard:
// sidebar 220 + padding 36 = bắt đầu từ x 256, độ rộng cột (1628-56)/3 = 524;
// thanh trên 72 + padding 36 = bắt đầu từ y 108, chiều cao hàng (936-28)/2 = 454.
// tâm thẻ (256+262, 108+227) = (518, 335), suốt cả cảnh transform-origin được ghim ở đây.
const HERO = { cx: 518, cy: 335, w: 524, h: 454 };
const DIVE_START = 24; // 24f đầu: thiết lập góc nhìn thượng đế + chuẩn bị nâng lên
const DIVE_END = 49; // đoạn lao chính 25f, ease-in(cubic) càng lao càng nhanh
const LAND_END = 69; // đoạn đệm khí 20f, ease-out(quint) giảm tốc đuôi dài, sau đó đứng yên thật
const DIVE_SHARE = 0.82; // đoạn lao chiếm 82% hành trình, 18% còn lại dành cho đệm khí
const PRE_LIFT = 0.025; // camera nâng lên trước khi lao (hành trình lùi 2.5%): chuẩn bị trước chuyển động lớn
export const DRONE_DIVE_LANDING_DURATION = 105; // sau khi dừng hold 36f (1.2s)

// Trang được dàn theo hệ số phóng đại ở điểm cuối (CSS zoom), rồi cả khối scale(1/Z) thu lại:
// lớp composite 3D được raster ở độ phân giải 1.35 lần, chữ cận cảnh điểm cuối không bị nhoè (chuẩn thẩm mỹ Q2)
const Z = 1.35;
const LIFT = 150; // độ cao lơ lửng ban đầu (px cục bộ của trang, sau scale thế giới khoảng 60px)

// Một hành trình p: chuẩn bị (-2.5%) → lao xuống → đệm khí
const travel = (frame: number) => {
  const pre = -PRE_LIFT * ramp(frame, 4, DIVE_START - 4, EASE.smooth);
  if (frame < DIVE_START) return pre;
  const pDive = interpolate(frame, [DIVE_START, DIVE_END], [-PRE_LIFT, DIVE_SHARE], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  if (frame < DIVE_END) return pDive;
  return (
    DIVE_SHARE +
    interpolate(frame, [DIVE_END, LAND_END], [0, 1 - DIVE_SHARE], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.poly(5)),
    })
  );
};

// Lưới chấm mặt đất: mặt phẳng lớn trải ra quanh hero, mờ dần hướng tâm ra xa, không vẽ biên cứng
const FLOOR = { x: -2400, y: -1500, w: 6720, h: 3300 };
const floorStyle: React.CSSProperties = {
  position: 'absolute',
  left: FLOOR.x,
  top: FLOOR.y,
  width: FLOOR.w,
  height: FLOOR.h,
  backgroundImage: 'radial-gradient(circle at 3px 3px, rgba(40,44,60,0.34) 2.2px, rgba(40,44,60,0) 3.2px)',
  backgroundSize: '48px 48px',
  backgroundPosition: `${(-FLOOR.x) % 48}px ${(-FLOOR.y) % 48}px`,
  WebkitMaskImage: `radial-gradient(ellipse ${FLOOR.w * 0.36}px ${FLOOR.h * 0.42}px at ${-FLOOR.x + 960}px ${-FLOOR.y + 600}px, #000 30%, transparent 100%)`,
  maskImage: `radial-gradient(ellipse ${FLOOR.w * 0.36}px ${FLOOR.h * 0.42}px at ${-FLOOR.x + 960}px ${-FLOOR.y + 600}px, #000 30%, transparent 100%)`,
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const p = travel(frame);

  // ba trục liên động, tất cả do cùng một p điều khiển (một thao tác liên tục của cùng một "camera")
  const rotX = mix(72, 0, p); // nâng phẳng góc cúi
  const scale = mix(0.42, 1.35, p); // toàn cảnh thu nhỏ → cận cảnh hero
  // dịch chuyển: điểm đầu để cả trang nằm phẳng ở giữa khung hình; điểm cuối tâm thẻ hero đối thẳng tâm khung hình
  const tx = mix(256, 960 - HERO.cx, p);
  const ty = mix(170, 540 - HERO.cy, p);

  // hạ cánh: độ cao lơ lửng thu về 0 theo hành trình (cuối đoạn đệm khí vừa đúng chạm đất)
  const lift = LIFT * Math.pow(1 - Math.min(1, Math.max(0, p)), 1.4);
  // bóng tiếp xúc: khi cao thì lớn và mờ, lệch xuống phải (ánh sáng chính trái trên), khi chạm đất thì khô lại và đặc
  const shOff = lift * 0.22;
  const shBlur = 22 + lift * 0.42;
  const shOp = interpolate(p, [0, 0.9, 1], [0.16, 0.12, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* camera = vùng chứa perspective; mặt đất + trang cùng một thế giới, rotateX + scale + translate quanh tâm thẻ hero */}
      <AbsoluteFill style={{ perspective: 1400 }}>
        <div
          style={{
            position: 'absolute',
            width: 1920,
            height: 1080,
            transformOrigin: `${HERO.cx}px ${HERO.cy}px`,
            transform: `translate(${tx}px, ${ty}px) rotateX(${rotX}deg) scale(${scale})`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* lưới chấm mặt đất (khi lao xuống ập về ống kính = tham chiếu tốc độ) */}
          <div style={{ ...floorStyle, opacity: 1 - 0.45 * Math.min(1, Math.max(0, p)) }} />
          {/* bóng tiếp xúc mặt đất: cùng hình dạng với trang, siết lại theo hạ cánh */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              borderRadius: 18,
              background: 'rgba(22,24,34,1)',
              opacity: shOp,
              filter: `blur(${shBlur.toFixed(1)}px)`,
              transform: `translate3d(${(shOff * 0.5).toFixed(1)}px, ${shOff.toFixed(1)}px, 1px) scale(${(1 + lift * 0.0004).toFixed(4)})`,
            }}
          />
          {/* thân trang: lơ lửng trên mặt đất ở độ cao lift */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              borderRadius: 16,
              overflow: 'hidden',
              transform: `translateZ(${lift.toFixed(2)}px)`,
              boxShadow: '0 0 0 1px rgba(20,22,28,0.10)',
            }}
          >
            <div style={{ width: 1920 * Z, height: 1080 * Z, transform: `scale(${1 / Z})`, transformOrigin: '0 0' }}>
              <div style={{ zoom: Z }}>
                <FakeDashboard variant="A" />
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Tiêu điểm sau khi dừng: một vòng quanh thẻ hero tối nhẹ (không gian màn hình, hero đã ở tâm khung hình), chỉ xuất hiện ở đoạn đứng yên
const Focus: React.FC = () => {
  const frame = useCurrentFrame();
  const k = ramp(frame, LAND_END - 6, 22, EASE.out);
  if (k <= 0) return null;
  // kích thước màn hình của thẻ hero ở điểm cuối = 524×454 × 1.35
  const hw = (HERO.w * 1.35) / 2 + 40;
  const hh = (HERO.h * 1.35) / 2 + 40;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity: k,
        background: `radial-gradient(${hw * 1.9}px ${hh * 1.9}px at 50% 50%, rgba(14,16,24,0) 48%, rgba(14,16,24,0.13) 100%)`,
      }}
    />
  );
};

export const DroneDiveLanding: React.FC = () => (
  <AbsoluteFill>
    {/* nền đứng yên, đặt ngoài motion blur: lấy mẫu nhiều lần chồng gradient diện rộng sẽ lượng tử hoá ra vòng màu */}
    <Backdrop tone="light" light={{ x: 0.5, y: 0.12 }} grain={0} vignette={0.16} />
    <CameraMotionBlur shutterAngle={220} samples={12}>
      <Scene />
    </CameraMotionBlur>
    <Focus />
    {/* hạt đặt ngoài motion blur: không bị lấy trung bình mất bởi lấy mẫu nhiều lần */}
    <Grain opacity={0.06} />
  </AbsoluteFill>
);
