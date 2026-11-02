// page-waterfall-wall — tường thác trang: các lát ảnh chụp trang thật xếp thành 3 cột, cuộn vô hạn lệch tốc độ và ngược chiều trên mặt tường ngả ra sau,
// máy quay ngoài đẩy chậm, tạo cảm giác "nội dung nhiều đến cuộn không hết".
// Lớp chất cảm (bản chỉnh):
// · Chỉ dùng lát ở cấp thẻ (card1–10, không dùng lại giữa các cột); ảnh chụp cả trang trống projects-empty từng lẫn vào và
//   lát thanh tìm kiếm 2032×88 mảnh dài trong tường đọc như thẻ trống / mảnh vụn, đã bỏ
// · 3 cột rộng 420px, cả tường thu gọn vào khung hình (trước đây cột rộng 560 × 1.2 khiến hai cột bên bị khung hình cắt mất một nửa, chữ ở cột trái/phải méo phối cảnh nặng)
// · Phóng to và đẩy chậm của tường chuyển sang CSS zoom (co giãn cấp bố cục), chữ trong lát được raster theo kích thước hiển thị (Q2), không còn bị phóng to rồi mờ
// · Thay màu đặc #101014 + mặt nạ gradient màu đặc bằng: nền ánh sáng dịu cảnh tối tông lạnh (sau tường có một quầng chàm yếu) + làm mờ viền trên dưới
//   (gradient lấy màu thật ở mép trên dưới của nền) + phía xa trên cùng tối nhẹ (phối cảnh khí quyển) + vignette + hạt nhiễu
// · Thẻ lát thêm đường chân tóc và mép sáng phía trên, đổ bóng chia hai lớp (bóng tiếp xúc + bóng môi trường)
// Đường dẫn ảnh gốc thống nhất đọc từ textures/live/ (khớp với Motion Workbench / public của mẫu).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop, Grain } from '../../_fixtures/Polish';
import { VerticalTicker, TickerColumn } from './VerticalTicker';

export const PAGE_WATERFALL_WALL_DURATION = 150; // 5s (vòng lặp vô hạn, cắt theo nhu cầu của đoạn)

const BG = '#0d0e13';
const ZOOM = 1.2; // giá trị nền bù phần phối cảnh co lại (scale 1.2 theo thẻ cảnh quay)
const PUSH = 0.06; // máy quay đẩy chậm 1→1.06

const shot = (file: string) => (
  <div
    style={{
      position: 'relative',
      borderRadius: 20,
      overflow: 'hidden',
      background: '#fefcf9',
      boxShadow: '0 2px 4px rgba(0,0,0,0.35), 0 22px 48px -12px rgba(0,0,0,0.6)',
    }}
  >
    <Img src={staticFile(`textures/live/${file}`)} style={{ width: '100%', display: 'block' }} />
    {/* đường chân tóc + mép sáng phía trên (cắt trong góc bo) */}
    <div
      style={{
        position: 'absolute', inset: 0, borderRadius: 20, pointerEvents: 'none',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.9)',
      }}
    />
  </div>
);

// 3 cột lệch tốc độ, ngược chiều (thông số theo thẻ cảnh quay: loop 12/9/14s, cột giữa ngược chiều); 10 lát thẻ chia 4/3/3, không dùng lại giữa các cột
export const buildColumns = (loops: [number, number, number]): TickerColumn[] => [
  {
    items: ['card1.png', 'card2.png', 'card3.png', 'card10.png'].map(shot),
    durationInSeconds: loops[0],
    direction: -1,
  },
  {
    items: ['card4.png', 'card5.png', 'card6.png'].map(shot),
    durationInSeconds: loops[1],
    direction: 1,
  },
  {
    items: ['card7.png', 'card8.png', 'card9.png'].map(shot),
    durationInSeconds: loops[2],
    direction: -1,
  },
];

// Làm mờ viền trên/dưới: màu gradient lấy màu thật của nền tối ở mép trên / dưới (phía xa trên cùng làm mờ dài hơn), hàng mềm vào mềm ra
const FADE_TOP = 'linear-gradient(to bottom, #111319 0%, rgba(17,19,25,0.85) 10%, rgba(17,19,25,0) 30%)';
const FADE_BOTTOM = 'linear-gradient(to top, #08090c 0%, rgba(8,9,12,0.8) 8%, rgba(8,9,12,0) 22%)';

const Wall: React.FC<{ loops: [number, number, number]; zoom: number }> = ({ loops, zoom }) => (
  <AbsoluteFill>
    {/* zoom giúp tường bố cục và raster theo kích thước hiển thị; bên trong là canvas css rộng 1920/zoom căn giữa, xếp 3 cột */}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920 / zoom, height: 1080 / zoom, zoom }}>
      <VerticalTicker columns={buildColumns(loops)} backgroundColor="transparent" maskHeight={0} scale={1} columnWidth={420} gap={26} />
    </div>
    {/* phối cảnh khí quyển: phía xa của tường (phần trên khung hình) tối nhẹ */}
    <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(13,14,19,0.5) 0%, rgba(13,14,19,0) 50%)', pointerEvents: 'none' }} />
    <AbsoluteFill style={{ background: FADE_TOP, pointerEvents: 'none' }} />
    <AbsoluteFill style={{ background: FADE_BOTTOM, pointerEvents: 'none' }} />
  </AbsoluteFill>
);

export const PageWaterfallWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // Đẩy chậm của máy quay ký sinh ở lớp ngoài, tường tự lặp vòng, máy quay một chiều (phủ tuyến tính toàn cảnh, theo định nghĩa của thẻ cảnh quay)
  const push = interpolate(frame, [0, durationInFrames], [1, 1 + PUSH], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Backdrop tone="dark" light={{ x: 0.5, y: 0.42 }} accent="#5b63d3" grain={0} vignette={0} />
      <Wall loops={[12, 9, 14]} zoom={ZOOM * push} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(5,6,10,0) 55%, rgba(5,6,10,0.55) 100%)', pointerEvents: 'none' }} />
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};

// Dùng để tự kiểm đường nối: loop ngắn (3s=90f), không đẩy máy quay, f0 và f90 phải giống nhau từng pixel
export const SeamTest: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <Wall loops={[3, 3, 3]} zoom={ZOOM} />
  </AbsoluteFill>
);
