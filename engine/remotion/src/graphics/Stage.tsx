import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {colorOf, type VideoFxProps} from './shared';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Spotlight — tối quanh người nói, chừa vòng sáng ở (x, y); vòng mở ra lúc vào, toả hết lúc ra
export const Spotlight: React.FC<VideoFxProps> = ({props, frame, frames, video}) => {
	const {width, height, fps} = useVideoConfig();
	const open = spring({frame, fps, config: {damping: 18, stiffness: 90}});
	const out = interpolate(frame, [frames - 10, frames], [0, 1], clamp);
	const base = props.radius * width;
	const r = base * open * (1 + Math.sin(frame / 18) * 0.015) + out * height;
	const cx = props.x * width;
	const cy = props.y * height;
	const feather = props.feather * width;
	const dark = `rgba(0,0,0,${(1 - props.dim) * (1 - out)})`;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{filter: `saturate(${1 - 0.3 * open * (1 - out)})`}}>{video}</AbsoluteFill>
			<AbsoluteFill
				style={{background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(0,0,0,0) ${Math.max(r - feather, 0)}px, ${dark} ${r}px)`}}
			/>
		</AbsoluteFill>
	);
};

type Panel = {x: number; y: number; w: number; h: number; zoom: number; from: 'top' | 'bottom' | 'left' | 'right'};

const LAYOUTS: Record<string, Panel[]> = {
	// trên: cảnh rộng, dưới: cận mặt (như cắt 2 góc máy)
	rows: [
		{x: 0, y: 0, w: 1, h: 0.5, zoom: 1, from: 'top'},
		{x: 0, y: 0.5, w: 1, h: 0.5, zoom: 1.9, from: 'bottom'},
	],
	// 3 cột: rộng → vừa → cận
	cols: [
		{x: 0, y: 0, w: 1 / 3, h: 1, zoom: 1, from: 'top'},
		{x: 1 / 3, y: 0, w: 1 / 3, h: 1, zoom: 1.5, from: 'bottom'},
		{x: 2 / 3, y: 0, w: 1 / 3, h: 1, zoom: 2.2, from: 'top'},
	],
};

// SplitScreen — chia khung thành nhiều ô cùng chiếu người nói ở các cỡ cảnh khác nhau; "rows-cols" đổi bố cục giữa chừng
export const SplitScreen: React.FC<VideoFxProps> = ({props, brand, frame, frames, video}) => {
	const {width, height, fps} = useVideoConfig();
	const second = props.layout === 'rows-cols' && frame >= frames / 2;
	const layout = props.layout === 'rows-cols' ? (second ? 'cols' : 'rows') : props.layout;
	const local = second ? frame - Math.floor(frames / 2) : frame;
	const panels = LAYOUTS[layout] ?? LAYOUTS.rows;
	const out = interpolate(frame, [frames - 8, frames], [0, 1], clamp);
	const gap = props.gap;
	const fx = props.x * width;
	const fy = props.y * height;
	return (
		<AbsoluteFill style={{background: colorOf(brand, props.lineColor), overflow: 'hidden'}}>
			{panels.map((pn, k) => {
				const s = spring({frame: local - k * 3, fps, config: {damping: 16, stiffness: 140}});
				const pw = pn.w * width - gap;
				const ph = pn.h * height - gap;
				const dist = (1 - s) + out;
				const slide = {
					top: `translateY(${-dist * height}px)`,
					bottom: `translateY(${dist * height}px)`,
					left: `translateX(${-dist * width}px)`,
					right: `translateX(${dist * width}px)`,
				}[pn.from];
				// đặt khuôn mặt (x, y) vào giữa ô, phóng theo cỡ cảnh của ô (cảnh rộng phủ kín ô)
				const z = Math.max(pn.zoom, pw / width, ph / height);
				const tx = pw / 2 - fx * z;
				const ty = Math.min(0, Math.max(ph - height * z, ph * 0.42 - fy * z));
				return (
					<div
						key={`${layout}-${k}`}
						style={{position: 'absolute', left: pn.x * width + gap / 2, top: pn.y * height + gap / 2, width: pw, height: ph, overflow: 'hidden', transform: slide}}
					>
						<div style={{position: 'absolute', left: 0, top: 0, width, height, transformOrigin: '0 0', transform: `translate(${Math.min(0, Math.max(pw - width * z, tx))}px, ${ty}px) scale(${z})`}}>
							{video}
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
