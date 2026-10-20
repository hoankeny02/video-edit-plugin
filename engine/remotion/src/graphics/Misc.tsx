import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {Backdrop, colorOf, fontOf, useEnterExit, type GfxProps} from './shared';

// Arrow — mũi tên vẽ dần chỉ vào (toX, toY)
export const Arrow: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const {width, height} = useVideoConfig();
	const tx = props.toX * width;
	const ty = props.toY * height;
	const off = 300;
	const [sx, sy] = {
		left: [tx - off, ty - off * 0.6],
		right: [tx + off, ty - off * 0.6],
		top: [tx - off * 0.5, ty - off],
		bottom: [tx - off * 0.5, ty + off],
	}[props.from as 'left' | 'right' | 'top' | 'bottom'];
	const cx = (sx + tx) / 2 + (sy - ty) * 0.3;
	const cy = (sy + ty) / 2 - (sx - tx) * 0.3;
	const draw = interpolate(frame, [0, fps * 0.5], [0, 1], {extrapolateRight: 'clamp'});
	const ang = Math.atan2(ty - cy, tx - cx);
	const head = 46;
	const color = colorOf(brand, props.color);
	const bob = Math.sin(frame / 5) * 8 * draw;
	return (
		<AbsoluteFill style={{opacity: exit}}>
			<svg width={width} height={height} style={{position: 'absolute', transform: `translate(${Math.cos(ang) * bob}px, ${Math.sin(ang) * bob}px)`}}>
				<path
					d={`M ${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}`}
					stroke={color}
					strokeWidth={18}
					fill="none"
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray={1}
					strokeDashoffset={1 - draw}
					style={{filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))'}}
				/>
				{draw > 0.95 && (
					<polygon
						points={`${tx},${ty} ${tx - head * Math.cos(ang - 0.5)},${ty - head * Math.sin(ang - 0.5)} ${tx - head * Math.cos(ang + 0.5)},${ty - head * Math.sin(ang + 0.5)}`}
						fill={color}
					/>
				)}
			</svg>
			{props.label && (
				<div
					style={{
						position: 'absolute',
						left: sx,
						top: sy,
						transform: `translate(-50%, ${props.from === 'bottom' ? '20%' : '-120%'}) scale(${enter})`,
						background: color,
						color: props.color === 'primary' ? '#fff' : brand.colors.dark ?? '#000',
						padding: '12px 28px',
						borderRadius: 18,
						fontSize: 50,
						whiteSpace: 'nowrap',
						...fontOf(brand, 800),
					}}
				>
					{props.label}
				</div>
			)}
		</AbsoluteFill>
	);
};

// CTA — màn kêu gọi hành động cuối video
export const CTA: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const btn = spring({frame: frame - 10, fps, config: {damping: 10, stiffness: 150}});
	const pulse = 1 + Math.sin(frame / 4) * 0.035 * btn;
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: exit}}>
			<Backdrop kind={props.background} opacity={Math.min(enter * 1.4, 1)} brand={brand} />
			<div style={{textAlign: 'center', padding: '0 80px', transform: `translateY(${interpolate(enter, [0, 1], [80, 0])}px)`, opacity: Math.min(enter * 1.5, 1)}}>
				<div style={{fontSize: 104, lineHeight: 1.1, color: '#fff', ...fontOf(brand, 900), textShadow: '0 8px 30px rgba(0,0,0,0.4)'}}>{props.headline}</div>
				{props.subline && <div style={{fontSize: 52, marginTop: 30, color: 'rgba(255,255,255,0.88)', ...fontOf(brand, 600)}}>{props.subline}</div>}
				<div
					style={{
						display: 'inline-block',
						marginTop: 70,
						background: colorOf(brand, 'primary'),
						color: '#fff',
						fontSize: 66,
						padding: '30px 80px',
						borderRadius: 999,
						transform: `scale(${btn * pulse})`,
						boxShadow: `0 20px 60px ${colorOf(brand, 'primary')}88`,
						...fontOf(brand, 900),
					}}
				>
					{props.button}
				</div>
				{props.handle && <div style={{marginTop: 40, fontSize: 50, color: colorOf(brand, 'highlight'), ...fontOf(brand, 700), opacity: btn}}>{props.handle}</div>}
			</div>
		</AbsoluteFill>
	);
};

// ProgressBar — thanh tiến trình suốt video (vẽ theo khung hình của cả video)
export const ProgressBar: React.FC<GfxProps & {globalFrame: number; total: number}> = ({props, brand, globalFrame, total}) => (
	<div
		style={{
			position: 'absolute',
			left: 0,
			[props.position]: 0,
			height: props.height,
			width: `${(globalFrame / Math.max(total - 1, 1)) * 100}%`,
			background: colorOf(brand, 'primary'),
			boxShadow: `0 0 20px ${colorOf(brand, 'primary')}`,
		}}
	/>
);

// Flash — chớp trắng / quét màu thương hiệu
export const Flash: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {frame} = useEnterExit(frames);
	const p = frame / Math.max(frames - 1, 1);
	if (props.style === 'swipe') {
		return <AbsoluteFill style={{background: colorOf(brand, 'primary'), transform: `translateX(${interpolate(p, [0, 1], [-100, 100])}%) skewX(-12deg)`}} />;
	}
	return <AbsoluteFill style={{background: '#fff', opacity: interpolate(p, [0, 0.25, 1], [0, 0.85, 0])}} />;
};
