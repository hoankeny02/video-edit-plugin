import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Brand} from '../types';

export type GfxProps<P = Record<string, any>> = {props: P; brand: Brand; frames: number};

export const fontOf = (brand: Brand, weight?: number): React.CSSProperties => ({
	fontFamily: `"${brand.font.family}", "Be Vietnam Pro", sans-serif`,
	fontWeight: weight ?? brand.font.weight,
});

export const colorOf = (brand: Brand, key: string): string =>
	key === 'white' ? '#FFFFFF' : brand.colors[key] ?? key;

// Vào bằng lò xo, ra bằng mờ dần 6 khung cuối
export const useEnterExit = (frames: number, delay = 0) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({frame: frame - delay, fps, config: {damping: 15, stiffness: 160}});
	const exit = interpolate(frame, [frames - 6, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return {enter, exit, frame, fps};
};

// Nền phía sau đồ hoạ: làm mờ hoặc tối video bên dưới
export const Backdrop: React.FC<{kind: string; opacity: number; brand: Brand}> = ({kind, opacity, brand}) => {
	if (kind === 'none' || kind === 'card') return null;
	const style: React.CSSProperties =
		kind === 'blur'
			? {backdropFilter: 'blur(28px) brightness(0.6)', WebkitBackdropFilter: 'blur(28px) brightness(0.6)'}
			: kind === 'brand'
				? {background: brand.colors.secondary ?? brand.colors.dark}
				: {background: 'rgba(0,0,0,0.55)'};
	return <AbsoluteFill style={{...style, opacity}} />;
};

export const textStroke = (px = 6): React.CSSProperties => ({
	WebkitTextStroke: `${px}px #000`,
	paintOrder: 'stroke fill',
});

// Hiệu ứng lớp video ("layer": "video" trong catalog): nhận chính video người nói (`video`, vẽ được nhiều lần),
// khung hình cục bộ `frame` (0 = lúc bắt đầu hiệu ứng) và `uid` để đặt id riêng cho filter SVG.
export type VideoFxProps<P = Record<string, any>> = GfxProps<P> & {frame: number; video: React.ReactNode; uid: string};

// Tiến độ 0→1 trong hiệu ứng và khoảng cách tới điểm cắt (0 ở giữa, 1 ở hai đầu)
export const fxPhase = (frame: number, frames: number) => {
	const p = Math.min(Math.max(frame / Math.max(frames - 1, 1), 0), 1);
	return {p, mid: p < 0.5, edge: Math.abs(p - 0.5) * 2};
};
