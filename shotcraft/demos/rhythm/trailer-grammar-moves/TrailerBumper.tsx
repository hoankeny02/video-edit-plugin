// trailer-bumper | tiền trailer cắt nhanh
// Cấu trúc là toàn bộ: ba cú cắt nhanh liên tiếp 9f (A toàn trang / B toàn trang / A thẻ Top pages ở cột giữa 2.2x dí sát mặt cận cảnh) → 6f đen tuyền thở
// → tiêu đề lớn mở đầu chính thức mờ vào + nhích lên nhẹ 16f rồi định hình. Bên trong mỗi cảnh cắt nhanh có đẩy lại gần nhẹ 1→1.04.
// Kết tĩnh thật: khoảng cách chữ của tiêu đề thu xong trong 30f (63f) thì mọi animation kết thúc, tĩnh 77f (>40f).
// Chất cảm: bố cục ba cảnh khác nhau (toàn cảnh / toàn cảnh đổi trang / cận cảnh), cận cảnh phóng to đi bằng CSS zoom raster theo kích thước đích (Q2);
// ba cảnh thống nhất tối góc ống kính + hạt nhiễu, như quay bằng cùng một máy; nền đen là khung rỗng đen tuyền thật sự (lặng một nhịp);
// thẻ chữ mở đầu là tiêu đề cấp thành phẩm: nền sáng mềm + dòng mày + tiêu đề chính (wordmark chữ thường toàn bộ của brand mẫu) + phụ đề (tagline thương hiệu), tiêu đề chính vừa mờ vào nhích lên vừa có khoảng cách chữ từ
// 0.05em thu chậm tới −0.012em (“hơi thở” của tiêu đề trailer), phụ đề theo sau muộn 6f, sau 63f cả khung đóng băng.
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame, interpolate, Easing } from 'remotion';
import { G, FakeDashboard } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, Grain, Vignette, mix, ramp, tracking } from '../../_fixtures/Polish';
import { BRAND, PITCH } from '../../_fixtures/Brand';

export const TRAILER_BUMPER_DURATION = 140; // cắt nhanh 27f + nền đen 6f + tiêu đề vào 30f + tĩnh 77f

// Trục thời gian (frame)
const CUT_1 = 0; // cảnh 1: variant A toàn trang
const CUT_2 = 9; // cảnh 2: variant B toàn trang
const CUT_3 = 18; // cảnh 3: variant A thẻ cột giữa 2.2x dí sát mặt cận cảnh
const BLACK = 27; // đen tuyền lặng
const TITLE = 33; // mở đầu chính thức
const TITLE_IN = 16; // thời lượng tiêu đề mờ vào + nhích lên
const SETTLED = TITLE + 30; // khoảng cách chữ thu xong = frame animation cuối cùng của cả video

// Đẩy lại gần nhẹ bên trong cảnh cắt nhanh: local 0→9f trong cảnh, scale 1→1.04 (đều: bò đều trong 9f, qua điểm cắt đọc như cùng một hơi thở)
const push = (frame: number, start: number) =>
  interpolate(frame, [start, start + 9], [1, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

// Điểm lấy nét cảnh 3: tâm thẻ trên cột giữa Top pages (các dòng /changelog v.v.) → đẩy tới tâm màn hình
const FOCUS_X = 1071;
const FOCUS_Y = 335;
const CLOSE = 2.2;

const Shot: React.FC<{ children: React.ReactNode; s: number }> = ({ children, s }) => (
  <AbsoluteFill style={{ background: G.canvas, overflow: 'hidden' }}>
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 50%' }}>{children}</AbsoluteFill>
    <Vignette strength={0.18} inner={0.5} color="#1a1c24" />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

export const TrailerBumper: React.FC = () => {
  const frame = useCurrentFrame();

  // — Đoạn 1–3: ba cú cắt nhanh liên tiếp —
  if (frame < BLACK) {
    if (frame < CUT_2) {
      // Cảnh 1: A toàn trang + đẩy lại gần nhẹ
      return (
        <Shot s={push(frame, CUT_1)}>
          <FakeDashboard variant="A" />
        </Shot>
      );
    }
    if (frame < CUT_3) {
      // Cảnh 2: B toàn trang + đẩy lại gần nhẹ
      return (
        <Shot s={push(frame, CUT_2)}>
          <FakeDashboard variant="B" />
        </Shot>
      );
    }
    // Cảnh 3: A thẻ cột giữa 2.2x dí sát mặt cận cảnh (CSS zoom phóng to cấp bố cục), chồng cùng một đẩy lại gần nhẹ
    return (
      <Shot s={push(frame, CUT_3)}>
        <div
          style={{
            position: 'absolute',
            // zoom phóng to cả left/top của chính nó: left = 960/s − cx ⇒ điểm lấy nét rơi vào tâm màn hình
            left: 960 / CLOSE - FOCUS_X,
            top: 540 / CLOSE - FOCUS_Y,
            width: 1920,
            height: 1080,
            zoom: CLOSE,
          }}
        >
          <FakeDashboard variant="A" />
        </div>
      </Shot>
    );
  }

  // — Đoạn 4: đen tuyền lặng 6f, phải đen tuyền không có gì —
  if (frame < TITLE) {
    return <AbsoluteFill style={{ background: '#000000' }} />;
  }

  // — Đoạn 5: mở đầu chính thức — thẻ chữ tiêu đề mờ vào + nhích lên 16f, khoảng cách chữ thu chậm 30f rồi định hình —
  const opacity = interpolate(frame, [TITLE, TITLE + TITLE_IN], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const rise = interpolate(frame, [TITLE, TITLE + TITLE_IN], [44, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const track = mix(0.05, -0.012, ramp(frame, TITLE, SETTLED - TITLE, EASE.out));
  const eyebrow = ramp(frame, TITLE + 2, 16, EASE.out);
  const sub = ramp(frame, TITLE + 6, 18, EASE.out);
  // Nền mở đầu “sáng lên” từ nền đen: nền 12f mờ từ đen sang nền sáng mềm (sau nền đen không nhảy cứng sang trắng lớn)
  const lightUp = ramp(frame, TITLE, 12, EASE.out);

  return (
    <AbsoluteFill style={{ background: '#000000', overflow: 'hidden', fontFamily: FONT.sans }}>
      <Freeze frame={SETTLED} active={frame >= SETTLED}>
        <AbsoluteFill style={{ opacity: lightUp }}>
          <Backdrop tone="light" light={{ x: 0.5, y: 0.36 }} vignette={0.2} />
        </AbsoluteFill>
      </Freeze>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translateY(${rise}px)`,
          }}
        >
          <div
            style={{
              opacity: eyebrow,
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: G.accent,
              marginBottom: 30,
            }}
          >
            INTRODUCING
          </div>
          <div
            style={{
              opacity,
              fontFamily: BRAND.font,
              fontWeight: 800,
              fontSize: 176,
              lineHeight: 1,
              color: G.ink1,
              letterSpacing: `${track.toFixed(4)}em`,
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {BRAND.name}
          </div>
          <div
            style={{
              opacity: sub,
              marginTop: 38,
              fontSize: 40,
              fontWeight: 500,
              color: G.ink2,
              letterSpacing: tracking(40),
            }}
          >
            {PITCH.en.taglines[1]}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
