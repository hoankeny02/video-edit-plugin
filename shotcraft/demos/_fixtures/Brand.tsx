// Bộ nhận diện giữ chỗ cho demo — logo / tên / khẩu hiệu xuất hiện trong demo đều lấy từ đây:
// biểu tượng <BrandMark>, chữ ký <BrandWordmark>, màu BRAND, kho câu chữ PITCH.
// Đây là thương hiệu trung tính để demo chạy được; khi dùng cho sản phẩm thật, thay toàn bộ bằng
// logo, tên, màu và câu chữ của brand đang làm (brand kit trong studio).
// Hàm thuần theo props, chỉ phụ thuộc react; chép demo thì mang theo file này và sửa đường dẫn import.
import React from 'react';

export const BRAND = {
  name: 'thương hiệu', // tên chính thức (giữ chỗ)
  short: 'Thương hiệu', // tên ngắn trong câu / khi thiếu chỗ
  repo: 'tenthuonghieu.vn', // địa chỉ web giữ chỗ
  amber: '#8B5CF6', // màu nhấn (tên khoá giữ nguyên để demo cũ không phải sửa)
  ink: '#16161D', // màu biểu tượng trên nền sáng
  paper: '#F6F5FA', // màu biểu tượng trên nền tối / nền sáng
  slate: '#A9A6B8', // chữ phụ (nền tối)
  font: '"Be Vietnam Pro", Inter, "Helvetica Neue", Arial, sans-serif', // font chữ ký, đủ dấu tiếng Việt
} as const;

// Hai nét của biểu tượng (viewBox 0 0 128 128): frame = hai góc khung đối nhau, cut = hình thoi ở giữa.
// Xuất riêng để demo diễn hoạt từng nét (vẽ khung trước, thoi bật vào sau…).
export const MARK_PATHS = {
  frame: 'M16 16h44v14H30v30H16V16Z M112 112H68V98h30V68h14v44Z',
  cut: 'M64 42l22 22-22 22-22-22 22-22Z',
} as const;

// Biểu tượng. tone='dark' cho nền tối, 'light' cho nền sáng; frameColor / cutColor để ghi đè.
// frameProgress 0→1: khung hiện dần từ trái sang phải; cutProgress 0→1: hình thoi lớn dần từ tâm.
export const BrandMark: React.FC<{
  size?: number; tone?: 'dark' | 'light'; frameColor?: string; cutColor?: string;
  frameProgress?: number; cutProgress?: number; style?: React.CSSProperties;
}> = ({ size = 96, tone = 'dark', frameColor, cutColor, frameProgress = 1, cutProgress = 1, style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fp = Math.max(0, Math.min(1, frameProgress));
  const cp = Math.max(0, Math.min(1, cutProgress));
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        <clipPath id={`f${id}`}><rect x={16} y={0} width={96 * fp} height={128} /></clipPath>
      </defs>
      {fp > 0 && <path d={MARK_PATHS.frame} fill={frameColor ?? (tone === 'dark' ? BRAND.paper : BRAND.ink)} clipPath={fp < 1 ? `url(#f${id})` : undefined} />}
      {cp > 0 && (
        <path d={MARK_PATHS.cut} fill={cutColor ?? BRAND.amber}
          transform={cp < 1 ? `translate(64 64) scale(${cp}) translate(-64 -64)` : undefined} />
      )}
    </svg>
  );
};

// Chữ ký: biểu tượng + tên nằm ngang (biểu tượng cao ≈ 2,1 lần cỡ chữ, đậm 700, giãn chữ +0.03em).
// size = cỡ chữ (px); chỉ cần chữ thì mark={false}.
export const BrandWordmark: React.FC<{
  size?: number; tone?: 'dark' | 'light'; color?: string; mark?: boolean;
  markScale?: number; gap?: number; weight?: number; fontFamily?: string; style?: React.CSSProperties;
}> = ({ size = 48, tone = 'dark', color, mark = true, markScale = 2.1, gap, weight, fontFamily, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: gap ?? size * 0.5, ...style }}>
    {mark && <BrandMark size={size * markScale} tone={tone} />}
    <span style={{
      fontFamily: fontFamily ?? BRAND.font,
      fontSize: size, fontWeight: weight ?? 700, lineHeight: 1, letterSpacing: '0.03em', whiteSpace: 'nowrap',
      color: color ?? (tone === 'dark' ? BRAND.paper : BRAND.ink),
    }}>{BRAND.name}</span>
  </div>
);

// Kho câu chữ giữ chỗ — viết khẩu hiệu / tiêu đề / lời khen thì chọn ở đây hoặc viết lại theo giọng này.
// Không bịa số liệu (số người dùng, số sao…) lên hình. Tên khoá `en` giữ nguyên để demo cũ chạy được.
export const PITCH = {
  en: {
    motto: 'Làm video sản phẩm, gọn trong một buổi.',
    taglines: [
      'Từ ảnh chụp màn hình tới video ra mắt.',
      'Sản phẩm của bạn, chuyển động có nhịp.',
      'Kịch bản, chuyển động, âm thanh, bàn giao.',
      'Mỗi cảnh quay đều đã được tinh chỉnh.',
      'Video sản phẩm có chất điện ảnh.',
      'Bạn đạo diễn, agent dựng hình.',
      'Một câu lệnh, một video hoàn chỉnh.',
      'Thư viện cảnh quay cho video sản phẩm.',
    ],
    features: [
      'Thẻ cảnh quay', 'Chụp trang thật', 'Máy quay 2.5D', 'Cắt theo nhịp nhạc',
      'Âm thanh chuẩn phim', 'Bàn chỉnh chuyển động', 'Dựng bằng Remotion', 'Xuất MP4',
    ],
    praise: [
      'Như video ra mắt của một studio thật.',
      'Lần đầu thấy agent hiểu nhịp dựng.',
      'Chiều gửi yêu cầu, tối đã có video.',
      'Những đường máy này tự làm phải mất cả tuần.',
      'Có motion đẹp mà không tốn tiền thuê motion designer.',
    ],
    works: 'Dựng bằng Remotion',
  },
} as const;
