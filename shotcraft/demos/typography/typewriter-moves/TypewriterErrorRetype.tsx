// typewriter-error-retype | máy đánh chữ xoá nhầm gõ lại
// Chữ lớn căn giữa nền sáng (dòng mở đề Introducing brand mẫu): từ f2 gõ "just a slideshow" (16 ký tự) 2f/ký tự → f32–48 dừng
// 16f (con trỏ nháy hai lần = do dự) → từ f48 lùi xoá từng ký tự 1.5f/ký tự xoá "a slideshow" (11 ký tự,
// ký tự biến mất ngay) → từ f68 dứt khoát gõ "your cinematic crew" (19 ký tự) 1.5f/ký tự,
// f95 gõ xong) → con trỏ nháy hai chu kỳ (10f/chu kỳ) rồi f110 tắt vĩnh viễn. Nhịp ba cấp: gõ 2f/xoá
// 1.5f/gõ lại 1.5f và không dừng. Đúng lúc gõ xong (f96–110, song song với con trỏ nháy hai lần hoàn tất) một lớp nền bút dạ màu nhấn
// trải từ trái sang phải dưới nửa thân "cinematic crew" cho tuyên ngôn một điểm chốt; sau f110 đứng yên hoàn toàn, tổng 160f → đoạn kết đứng yên thật 50f.
// Cảm giác monospace: từng ký tự một span bề rộng cố định (font monospace 100px, ô 60px), không có animation letter-spacing. Mọi frame đều xác định.
// Chất cảm: nền quầng sáng mềm + hạt, mực chính gần đen, con trỏ là thanh dọc bo tròn màu nhấn 6px.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, ramp } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const TYPEWRITER_ERROR_RETYPE_DURATION = 160;

const TEXT1 = 'just a slideshow'; // 16 chars
const KEEP = 5; // Giữ lại "just "
const DEL = TEXT1.length - KEEP; // 11 ký tự cần xoá
const TEXT2 = 'your cinematic crew'; // 19 chars

const T1 = 2; // Điểm bắt đầu gõ lượt đầu, 2f/ký tự
const PAUSE_START = T1 + (TEXT1.length - 1) * 2; // f32 gõ xong
const DS = PAUSE_START + 16; // f48 bắt đầu xoá, 1.5f/ký tự
const RS = 68; // Điểm bắt đầu gõ lại, 1.5f/ký tự (xoá xong f64.5 rồi ngập ngừng nhỏ 3.5f)
const TYPE2_END = RS + (TEXT2.length - 1) * 1.5; // f95 gõ xong
const CURSOR_OFF = 115; // Sau hai chu kỳ nháy 10f thì tắt (lần thay đổi hình ảnh cuối cùng f110)

const SIZE = 100; // Cỡ chữ
const CHAR_W = 60; // Bề rộng ký tự của font monospace 100px (0.6em)
const LEFT = (1920 - 24 * CHAR_W) / 2; // Câu cuối 24 ký tự cả khối căn giữa, lúc gõ mép trái neo cố định không dịch ngang
const HL_START = 96; // Nền bút dạ bắt đầu: gõ xong là trải, cùng lúc với con trỏ nháy hai lần hoàn tất, trải xong trước f110
const HL_DUR = 14;
const HL_FROM = 10; // Số thứ tự ký tự bắt đầu của "cinematic crew" (câu cuối "just your cinematic crew" từ ký tự thứ 10)
const HL_LEN = 14;

// Con trỏ hiển thị: lúc gõ/xoá luôn sáng; đoạn dừng chu kỳ 8f nháy hai lần; sau khi gõ xong chu kỳ 10f nháy hai lần; sau đó tắt vĩnh viễn
const cursorOn = (f: number): boolean => {
  if (f >= CURSOR_OFF) return false;
  if (f >= TYPE2_END) {
    // Từ f95: on[95,100) off[100,105) on[105,110) off[110,115)
    return Math.floor((f - TYPE2_END) / 5) % 2 === 0;
  }
  if (f >= DS) return true; // Xoá + gõ lại: luôn sáng (dứt khoát)
  if (f >= PAUSE_START) {
    // Đoạn do dự f32–48: on[32,36) off[36,40) on[40,44) off[44,48)
    return Math.floor((f - PAUSE_START) / 4) % 2 === 0;
  }
  return true; // Lượt gõ đầu: luôn sáng
};

export const TypewriterErrorRetype: React.FC = () => {
  const f = useCurrentFrame();

  // Số ký tự đã gõ lượt đầu
  const n1 = f < T1 ? 0 : Math.min(TEXT1.length, Math.floor((f - T1) / 2) + 1);
  // Số ký tự đã xoá (xoá từ cuối)
  const removed = f < DS ? 0 : Math.min(DEL, Math.floor((f - DS) / 1.5) + 1);
  // Số ký tự đã gõ lượt hai
  const n2 = f < RS ? 0 : Math.min(TEXT2.length, Math.floor((f - RS) / 1.5) + 1);

  const shown =
    TEXT1.slice(0, Math.max(KEEP, n1 - removed)).slice(0, n1) +
    TEXT2.slice(0, n2);

  const chars = shown.split('');

  const hl = ramp(f, HL_START, HL_DUR, EASE.snappy);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden' }}>
      <Backdrop tone="light" light={{ x: 0.42, y: 0.3 }} accent="#5b63d3" />
      {/* Nền bút dạ: chỉ trải ở nửa thân từ tuyên ngôn, trái→phải */}
      {hl > 0 && (
        <div style={{
          position: 'absolute', left: LEFT + HL_FROM * CHAR_W - 10, top: 540 + SIZE * 0.06,
          width: (HL_LEN * CHAR_W + 20) * hl, height: SIZE * 0.36, borderRadius: 6,
          background: 'linear-gradient(90deg, rgba(91,99,211,0.26) 0%, rgba(91,99,211,0.20) 100%)',
        }} />
      )}
      {/* Dòng mở đề: căn thẳng mép trái với dòng gõ, mở màn 10f fade-in, giải thích "đây là một câu giới thiệu sản phẩm" — biểu tượng brand mẫu + tên thương hiệu chữ thường */}
      <div style={{
        position: 'absolute', left: LEFT + 6, top: 540 - SIZE * 0.55 - 70,
        display: 'flex', alignItems: 'center', gap: 12,
        fontFamily: FONT.sans, fontSize: 34, fontWeight: 500, letterSpacing: '0.01em', color: G.ink3,
        opacity: ramp(f, 0, 10, EASE.out),
      }}>
        <BrandMark size={40} tone="light" style={{ marginTop: -2 }} />
        <span>Introducing <span style={{ fontFamily: BRAND.font, fontWeight: 700, letterSpacing: '0.03em', color: G.ink1 }}>{BRAND.name}</span></span>
      </div>
      {/* Neo mép trái: lúc gõ không dịch ngang (cảm giác máy đánh chữ thật); dòng căn giữa dọc tại 540 */}
      <div
        style={{
          position: 'absolute',
          left: LEFT,
          top: 540 - (SIZE * 1.1) / 2,
          display: 'flex',
          alignItems: 'center',
          height: SIZE * 1.1,
        }}
      >
        {chars.map((c, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              width: CHAR_W,
              textAlign: 'center',
              fontFamily: FONT.mono,
              fontSize: SIZE,
              fontWeight: 600,
              color: G.ink1,
              lineHeight: 1.1,
            }}
          >
            {c === ' ' ? '\u00a0' : c}
          </span>
        ))}
        {/* Con trỏ: thanh dọc màu nhấn, gắn có điều kiện thay vì opacity 0 */}
        {cursorOn(f) && (
          <span
            style={{
              display: 'inline-block',
              width: 6,
              height: SIZE * 0.98,
              marginLeft: 4,
              borderRadius: 3,
              background: G.accent,
              boxShadow: '0 0 12px rgba(91,99,211,0.35)',
            }}
          />
        )}
      </div>
    </div>
  );
};
