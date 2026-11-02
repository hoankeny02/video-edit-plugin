// clipcard-looping — thẻ hồi quy vòng lặp ClipCard với cross-fade
// Bao phủ ba tình huống biên mà maintainer review nêu tên:
//   1) vòng lặp cross-fade không tắt tiếng (muted=false) — âm lượng lớp ra/lớp vào bù nhau mờ vào,
//      không chồng hai track âm thanh đầy đủ ở vùng chồng lấp;
//   2) kết hợp startFrom>0 với loop — bước lặp hiệu dụng = loopDurationInFrames - startFrom,
//      nếu không thì mỗi lớp phát từ startFrom, bước theo độ dài đầy đủ, sẽ bị đóng băng ở cuối tư liệu;
//   3) Sequence ngắn lồng trong Composition dài — số lớp tính theo thời lượng shot (prop durationInFrames),
//      chứ không theo tổng thời lượng Composition, sẽ không sinh ra những lớp không bao giờ được nhìn thấy.
//
// Tư liệu: src của ClipCard là mp4 thật dưới public/. Trước khi render demo này, hãy đặt một đoạn
// video ngắn vào public/clips/clipcard-demo.mp4 của dự án (khuyên dùng 30fps, hình vuông).
// Ba tình huống dùng chung một đoạn tư liệu, nhưng điều khiển bằng tham số khác nhau, tiện đối chiếu phát lại.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { ClipCard } from '../../../assets/lib/ClipCard';

export const CLIPCARD_LOOPING_DURATION = 120; // 4s @30fps
const CLIP = 'clips/clipcard-demo.mp4';

export const ClipCardLooping: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: '#0b0b0f',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 36,
      }}
    >
      {/* Tình huống 1: muted=false + loop — âm lượng bù nhau mờ vào, không có lớp chồng hai âm */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <ClipCard
          src={CLIP}
          muted={false}
          loopDurationInFrames={60}
          loopCrossfadeInFrames={10}
          durationInFrames={120}
          size={200}
          caption="muted=false · loop"
          captionSize={11}
        />
        {/* Tình huống 2: startFrom=12 + loop — bước hiệu dụng 60-12=48 */}
        <ClipCard
          src={CLIP}
          muted
          startFrom={12}
          loopDurationInFrames={60}
          loopCrossfadeInFrames={10}
          durationInFrames={120}
          size={200}
          caption="startFrom=12 · loop"
          captionSize={11}
        />
      </div>

      {/* Tình huống 3: Sequence ngắn (120f) lồng vào Composition dài (không truyền durationInFrames,
              số lớp tính từ thời lượng composition của useVideoConfig → cần truyền durationInFrames rõ ràng;
              ở đây dùng một lớp Sequence bọc để mô phỏng cấu trúc "shot ngắn, dự án dài") */}
      <Sequence name="short-shot" from={0} durationInFrames={120} layout="none">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <ClipCard
            src={CLIP}
            muted
            loopDurationInFrames={45}
            loopCrossfadeInFrames={8}
            durationInFrames={120}
            size={200}
            caption="45f clip · 120f shot"
            captionSize={11}
          />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
