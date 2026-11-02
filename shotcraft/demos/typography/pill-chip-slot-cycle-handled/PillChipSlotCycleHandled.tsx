// pill-chip-slot-cycle-handled — Chip Slot Cycle: viên thuốc cuộn dọc đẩy chữ hai bên (bản chốt của motion-lab chuyển sang Remotion thuần)
// Câu nền trắng "Your [chip] Handled": từ trong viên thuốc tối màu xoay vòng theo kiểu cuộn dọc (Shots→Camera→Sound→Renders,
// bốn việc brand mẫu làm thay bạn: cảnh quay / đường máy / âm thanh / render),
// phía trên và dưới lộ các mục ma màu xám, độ rộng viên thuốc đổi mượt theo độ dài từ, chữ hai bên bị đẩy ra rồi khép lại tự nhiên.
// Toạ độ thiết kế 480×270 (DesignStage phóng to đúng tỉ lệ), các giá trị trong bảng thông số được hiệu chuẩn theo hệ toạ độ này.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';

export const PILL_CHIP_SLOT_CYCLE_HANDLED_DURATION = 150; // 5000ms @30fps

const WORDS = [
  { w: 'Shots', e: '🎬' },
  { w: 'Camera', e: '🎥' },
  { w: 'Sound', e: '🔊' },
  { w: 'Renders', e: '🎞️' },
];
const FONT = '700 22px -apple-system,system-ui,sans-serif';
// Độ rộng từ dự phòng (khi effect.js gốc chưa gắn: ước tính số ký tự×13, cộng thêm khoảng đệm trong viên thuốc 74);
// frame đầu useLayoutEffect đo thực bằng offsetWidth rồi thay vào, khớp từng pixel với bản render gốc
const FALLBACK_WIDTHS = WORDS.map((o) => o.w.length * 13 + 74);

// Chữ tĩnh hai bên ("Your" / "Handled")
const SIDE: React.CSSProperties = {
  color: '#15171d',
  fontWeight: 800,
  fontSize: 30,
  letterSpacing: -0.5,
  flex: 'none',
};

export const PillChipSlotCycleHandled: React.FC = () => {
  const t = useT();

  // Đo độ rộng: giống effect.js gốc, dùng span ẩn đo offsetWidth của từng từ (+74 khoảng đệm viên thuốc),
  // chỉ đo một lần ở lần dàn trang đầu; trước khi đo xong dùng ước tính dự phòng, tránh nháy ở frame đầu
  const measRef = useRef<HTMLDivElement>(null);
  const [widths, setWidths] = useState<number[]>(FALLBACK_WIDTHS);
  useLayoutEffect(() => {
    const spans = measRef.current?.children;
    if (!spans) return;
    setWidths(
      WORDS.map((o, i) => ((spans[i] as HTMLElement).offsetWidth || o.w.length * 13) + 74),
    );
  }, []);

  // Ba lần chuyển: 0.25 / 0.47 / 0.69, mỗi lần dùng inOutCubic 0.12 đẩy tiến một nấc
  let pos = 0;
  for (const s0 of [0.25, 0.47, 0.69]) pos += seg(t, s0, s0 + 0.12, E.inOutCubic);
  const ci = Math.min(WORDS.length - 1, Math.floor(pos));
  const frac = pos - ci;
  // Độ rộng viên thuốc nội suy từ từ hiện tại → từ kế tiếp, đẩy chữ hai bên ra mượt
  const chipW = lerp(frac, widths[ci], widths[Math.min(ci + 1, WORDS.length - 1)]);

  // Mục ma: hàng xóm trước/sau của từ hiện tại, dịch nhẹ theo lúc cuộn, khi dừng lại về độ trong suốt cơ sở
  const near = Math.round(pos);
  const roll = (pos - near) * 48 * 0.5;
  const settle = 1 - Math.min(1, Math.abs(pos - near) * 3);
  const ghost = (top: number): React.CSSProperties => ({
    position: 'absolute',
    left: '50%',
    top,
    font: FONT,
    color: '#15171d',
    whiteSpace: 'nowrap',
    transform: `translateX(-50%) translateY(${-roll}px)`,
    opacity: 0.13 * (0.4 + settle * 0.6),
  });

  return (
    <DesignStage bg="#fbfbfd">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: '-apple-system,system-ui,sans-serif',
        }}
      >
        {/* Span ẩn để đo độ rộng (tương đương meas trong setup gốc, không tham gia hiển thị dàn trang) */}
        <div ref={measRef} style={{ position: 'absolute', visibility: 'hidden' }}>
          {WORDS.map((o) => (
            <span key={o.w} style={{ whiteSpace: 'nowrap', font: FONT }}>
              {o.w}
            </span>
          ))}
        </div>
        <div style={SIDE}>Your</div>
        <div style={{ position: 'relative', flex: 'none' }}>
          {/* Viên thuốc tối màu: trong overflow hidden đặt cột cuộn gồm 4 hàng từ */}
          <div
            style={{
              position: 'relative',
              height: 48,
              width: chipW,
              margin: '0 14px',
              flex: 'none',
              borderRadius: 99,
              background: '#1a1c24',
              boxShadow: '0 8px 24px rgba(20,22,40,.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                transform: `translateY(${-pos * 48}px)`,
              }}
            >
              {WORDS.map(({ w, e }) => (
                <div
                  key={w}
                  style={{
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    paddingLeft: 18,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ fontSize: 18 }}>{e}</span>
                  <span style={{ font: FONT, color: '#fff' }}>{w}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Các mục ma màu xám phía trên và dưới ngoài viên thuốc */}
          <div style={ghost(-38)}>{near > 0 ? WORDS[near - 1].w : ''}</div>
          <div style={ghost(58)}>{near < WORDS.length - 1 ? WORDS[near + 1].w : ''}</div>
        </div>
        <div style={SIDE}>Handled</div>
      </div>
    </DesignStage>
  );
};
