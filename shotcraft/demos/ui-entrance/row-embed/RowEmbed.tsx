// row-embed — hàng nội dung từ trên không hạ xuống, rotateX phẳng lại, khoảnh khắc nhúng vào thì cạnh đáy sáng lên khe màu nhấn
// Cảnh quay trang chi tiết/danh sách kiểu "dữ liệu có cấu trúc mọc vào trang". Mã tham khảo tách từ template SceneDetail:
// các hàng theo nhịp bay vào từng hàng từ trên không (perspective translateY(−120·air) + rotateX(16°·air) +
// scale vượt nhẹ rồi press nảy lại), vị trí hàng trước hết phủ miếng vá màu nền trang giữ chỗ, đặt xuống rồi biến mất để texture lộ ra,
// khoảnh khắc nhúng vào khe màu nhấn 2px ở cạnh đáy hàng mở từ giữa ra hai bên rồi mờ đi, máy quay đồng thời từ từ lia xuống.
// Nhịp (bản chỉnh chất cảm): cue = 12/22/31/39/46 (khoảng cách 10→7 giảm dần, mưa hàng càng rơi càng nhanh), bay 12f,
// hàng cuối đặt xuống ở 58f, khe màu nhấn kết thúc ở 66f ≤ ngân sách 68f của cảnh quay.
// Thân bay = miếng cắt backgroundImage offset âm của ảnh chụp cả trang (Q1: miếng cắt không vẽ lại nội dung).
// Điểm chính của bản chỉnh chất cảm:
// - Miếng vá khe trống lấy màu nền thật của trang #f9f6f1 (bản gốc #fdfcfa thiên trắng, năm khe đọc thành một tấm bảng trắng), và vẽ một
//   khung khe đứt nét cực nhạt — người xem thấy "ở đây có một chỗ trống đang chờ", đặt xuống là "gài vào" (Q9);
// - rơi đổi thành "tăng tốc đập vào khe" (đoạn cuối vẫn còn tốc độ) + press nảy lại, đoạn bay thêm mờ chuyển động dọc theo tốc độ;
// - bóng tiếp xúc của khe thu chặt và đặc lại khi hàng tới gần (gần đất nhỏ mà đặc), lúc rời đất là bóng môi trường lớn mà mờ;
// - khung máy quay đổi thành suốt cảnh được trang phủ kín (bản gốc điểm đầu lộ khoảng trống ngoài đỉnh trang, điểm cuối lộ khoảng trống 160px ngoài đáy trang).
import React from 'react';
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { PageCam2D, CamKey2D } from '../../_fixtures/PageCam2D';
import { Grain, Vignette } from '../../_fixtures/Polish';
import layout from '../../_textures/live-layout.json';

export const ROW_EMBED_DURATION = 68;

const DETAIL_H = layout.detail.pageH;
const rows = layout.detail.rows;
const PAGE_BG = '#f9f6f1'; // màu nền thật của vùng nội dung trong ảnh chụp (lấy mẫu từng pixel)

// Điểm đầu cy=500@1.12: đỉnh trang vừa ra khỏi khung; điểm cuối cy=740@1.25: vừa lia xuống vừa đẩy lại gần nhẹ, đáy trang sát mép dưới khung hình,
// mép trên khung hình rơi giữa đường phân cách "Chỉnh sửa metadata" và "Thông tin dự án" (không cắt nửa dòng chữ)
const DETAIL_CAM: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 500, zoom: 1.12 },
  { frame: 68, cx: 960, cy: 740, zoom: 1.25 },
];

const CUES = [12, 22, 31, 39, 46];
const FLY = 12;
// Rơi: khởi đầu chậm, đoạn cuối vẫn mang tốc độ đập vào khe (độ dốc điểm cuối ≈1.25), press nảy lại hấp thụ va chạm
const FLY_EASE = Easing.bezier(0.5, 0, 0.8, 0.75);
const detailSrc = staticFile('textures/live/detail-full.png');
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const airOf = (frame: number, cue: number) => 1 - interpolate(frame, [cue, cue + FLY], [0, 1], { ...clamp, easing: FLY_EASE });

export const RowEmbed: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <PageCam2D src="textures/live/detail-full.png" pageH={DETAIL_H} keys={DETAIL_CAM} bg={PAGE_BG}>
        {rows.map((r, i) => {
          const cue = CUES[i];
          const land = cue + FLY;

          // Miếng vá khe trống (màu nền thật) + khung khe nét đứt, đặt xuống 2f thì biến mất
          const patchOpacity = interpolate(frame, [land, land + 2], [1, 0], clamp);
          // Khung khe sáng lên nhẹ khi hàng bay tới ("ở đây"), đặt xuống là biến mất cùng miếng vá
          const slotHint = interpolate(frame, [cue - 6, cue + 4], [0.55, 1], clamp);

          // flying row: texture-crop dropping in from the air
          let flyer: React.ReactNode = null;
          let contact: React.ReactNode = null;
          if (frame >= cue && frame < land + 4) {
            const air = airOf(frame, cue);
            const p = 1 - air;
            const appear = interpolate(frame, [cue, cue + 3], [0, 1], clamp);
            const scale =
              frame < land
                ? 1.06 - 0.065 * p
                : interpolate(frame, [land, land + 4], [0.995, 1], { ...clamp, easing: Easing.out(Easing.quad) });
            // Tốc độ dọc (px trang/frame) → mờ chuyển động, đặt xuống là 0
            const vy = 120 * (airOf(frame - 0.5, cue) - airOf(frame + 0.5, cue));
            const mb = frame < land ? Math.min(3.2, vy * 0.22) : 0;
            flyer = (
              <div
                key={`row-${i}`}
                style={{
                  position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h,
                  opacity: appear, zIndex: 3, pointerEvents: 'none',
                  transform: `perspective(900px) translateY(${(-120 * air).toFixed(2)}px) rotateX(${(16 * air).toFixed(3)}deg) scale(${scale.toFixed(4)})`,
                  filter: mb > 0.25 ? `url(#row-mb-${i})` : undefined,
                }}
              >
                {mb > 0.25 && (
                  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                    <filter id={`row-mb-${i}`} x="-5%" y="-30%" width="110%" height="160%">
                      <feGaussianBlur stdDeviation={`0 ${mb.toFixed(2)}`} />
                    </filter>
                  </svg>
                )}
                <div
                  style={{
                    position: 'absolute', inset: 0, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff',
                    backgroundImage: `url(${detailSrc})`,
                    backgroundSize: `1920px ${DETAIL_H}px`,
                    backgroundPosition: `-${r.x}px -${r.y}px`,
                    // Hai lớp bóng: bóng môi trường lớn mà mờ khi rời đất + bóng gần đất nhạt dần theo độ cao; 1px phía trên đón sáng
                    boxShadow:
                      `inset 0 1px 0 rgba(255,255,255,${(0.9 * air).toFixed(3)}), ` +
                      `0 0 0 1px rgba(60,45,25,${(0.07 * air).toFixed(3)}), ` +
                      `0 ${(34 * air).toFixed(1)}px ${(64 * air).toFixed(1)}px -${(10 * air).toFixed(1)}px rgba(40,30,18,${(0.24 * air).toFixed(3)}), ` +
                      `0 ${(6 * air).toFixed(1)}px ${(14 * air).toFixed(1)}px rgba(40,30,18,${(0.1 * air).toFixed(3)})`,
                  }}
                />
              </div>
            );
            // Bóng tiếp xúc của khe: hàng càng gần càng đặc càng nhỏ (4f trước khi đặt xuống đậm nhất), sau khi đặt xuống 3f nhạt đi
            const near = interpolate(air, [0, 0.5], [1, 0], clamp);
            const contactOp = frame < land ? near * 0.5 : interpolate(frame, [land, land + 3], [0.5, 0], clamp);
            contact = (
              <div
                key={`contact-${i}`}
                style={{
                  position: 'absolute', left: r.x + 10, top: r.y + 6, width: r.w - 20, height: r.h - 6, borderRadius: 10,
                  boxShadow: `0 ${(2 + 6 * air).toFixed(1)}px ${(6 + 18 * air).toFixed(1)}px rgba(60,42,20,${(0.22 * contactOp).toFixed(3)})`,
                  zIndex: 2, pointerEvents: 'none',
                }}
              />
            );
          }

          // embed flash: 2px amber seam at the row's bottom edge, expanding from
          // the center on touchdown, then fading out (làm mờ hai đầu, cắt trong bề rộng hàng)
          let seam: React.ReactNode = null;
          if (frame >= land && frame < land + 8) {
            const spread = interpolate(frame, [land, land + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const seamOpacity = interpolate(frame, [land, land + 2, land + 8], [1, 1, 0], clamp);
            const seamW = r.w * spread;
            seam = (
              <div
                key={`seam-${i}`}
                style={{
                  position: 'absolute',
                  left: r.x + (r.w - seamW) / 2,
                  top: r.y + r.h - 2,
                  width: seamW, height: 2, borderRadius: 1,
                  background:
                    'linear-gradient(90deg, rgba(196,120,40,0) 0%, oklch(60% 0.14 62) 18%, oklch(66% 0.15 66) 50%, oklch(60% 0.14 62) 82%, rgba(196,120,40,0) 100%)',
                  boxShadow: '0 0 7px rgba(200,128,52,0.38)',
                  opacity: seamOpacity, zIndex: 4, pointerEvents: 'none',
                }}
              />
            );
          }

          return (
            <React.Fragment key={i}>
              {patchOpacity > 0 ? (
                <div
                  key={`patch-${i}`}
                  style={{
                    position: 'absolute', left: r.x - 8, top: r.y - 4,
                    width: r.w + 24, height: r.h + 8, background: PAGE_BG,
                    opacity: patchOpacity, zIndex: 1, pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute', left: 8, top: 10, width: r.w, height: r.h - 12, borderRadius: 8,
                      border: '1px dashed rgba(120,96,64,0.20)', boxSizing: 'border-box', opacity: slotHint,
                      background: 'rgba(120,96,64,0.018)',
                    }}
                  />
                </div>
              ) : null}
              {contact}
              {flyer}
              {seam}
            </React.Fragment>
          );
        })}
      </PageCam2D>
      <Vignette strength={0.1} color="#3a2c1c" inner={0.55} />
      <Grain opacity={0.035} />
    </AbsoluteFill>
  );
};
