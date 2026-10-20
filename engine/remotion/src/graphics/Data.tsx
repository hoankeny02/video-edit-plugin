import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import {Backdrop, colorOf, fontOf, useEnterExit, type GfxProps} from './shared';

const fmt = (n: number, decimals: number) =>
	n.toLocaleString('vi-VN', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});

// CounterNumber — số nhảy từ A → B
export const CounterNumber: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const runFrames = Math.min(frames * 0.6, fps * 1.4);
	const v = interpolate(frame, [0, runFrames], [props.from, props.to], {
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const card = props.background === 'card';
	// Tự co cỡ chữ theo độ dài (ví dụ "60 GIÂY", "1.000.000đ") để luôn nằm trên 1 dòng
	const longest = `${props.prefix}${fmt(props.to, props.decimals)}${props.suffix}`.length;
	const numSize = Math.min(210, 1300 / Math.max(longest, 1));
	return (
		<AbsoluteFill>
			<Backdrop kind={props.background} opacity={Math.min(enter * 1.4, 1) * exit} brand={brand} />
			<div
				style={{
					position: 'absolute',
					left: '50%',
					top: `${props.y * 100}%`,
					transform: `translate(-50%,-50%) scale(${interpolate(enter, [0, 1], [0.6, 1])})`,
					opacity: exit,
					textAlign: 'center',
					background: card ? colorOf(brand, 'primary') : 'transparent',
					padding: card ? '50px 80px' : 0,
					borderRadius: 50,
					boxShadow: card ? '0 30px 80px rgba(0,0,0,0.35)' : undefined,
					minWidth: 560,
				}}
			>
				<div style={{fontSize: numSize, lineHeight: 1, whiteSpace: 'nowrap', color: card ? '#fff' : colorOf(brand, 'highlight'), ...fontOf(brand, 900), fontVariantNumeric: 'tabular-nums'}}>
					{props.prefix}
					{fmt(v, props.decimals)}
					{props.suffix}
				</div>
				{props.label && <div style={{marginTop: 16, fontSize: 52, color: '#fff', ...fontOf(brand, 700)}}>{props.label}</div>}
			</div>
		</AbsoluteFill>
	);
};

const ICON: Record<string, (i: number) => string> = {
	number: (i) => String(i + 1),
	check: () => '✓',
	dot: () => '•',
	cross: () => '✕',
};

// BulletList — danh sách hiện lần lượt
export const BulletList: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const iconBg = props.icon === 'cross' ? '#E53935' : colorOf(brand, 'primary');
	return (
		<AbsoluteFill>
			<Backdrop kind="blur" opacity={Math.min(enter * 1.4, 1) * exit} brand={brand} />
			<div style={{position: 'absolute', left: 90, right: 90, top: `${props.y * 100}%`, transform: 'translateY(-50%)', opacity: exit}}>
				{props.title && (
					<div style={{fontSize: 76, color: colorOf(brand, 'highlight'), marginBottom: 40, ...fontOf(brand, 900), opacity: enter}}>
						{props.title}
					</div>
				)}
				{(props.items as string[]).map((item, i) => {
					const s = spring({frame: frame - 6 - i * props.stagger * fps, fps, config: {damping: 14, stiffness: 170}});
					return (
						<div
							key={i}
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 30,
								marginBottom: 30,
								opacity: Math.min(s * 1.5, 1),
								transform: `translateX(${interpolate(s, [0, 1], [-120, 0])}px)`,
							}}
						>
							<div
								style={{
									flex: '0 0 96px',
									height: 96,
									borderRadius: 48,
									background: iconBg,
									color: '#fff',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									fontSize: 54,
									...fontOf(brand, 900),
								}}
							>
								{ICON[props.icon](i)}
							</div>
							<div style={{fontSize: 60, lineHeight: 1.2, color: '#fff', ...fontOf(brand, 700)}}>{item}</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// Compare — 2 cột so sánh
export const Compare: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const col = (title: string, items: string[], good: boolean, side: number) => {
		const s = spring({frame: frame - side * 8, fps, config: {damping: 15, stiffness: 160}});
		return (
			<div
				style={{
					flex: 1,
					background: good ? colorOf(brand, 'primary') : 'rgba(255,255,255,0.12)',
					border: good ? 'none' : '3px solid rgba(255,255,255,0.4)',
					borderRadius: 36,
					padding: '40px 32px',
					opacity: Math.min(s * 1.5, 1),
					transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px)`,
				}}
			>
				<div style={{fontSize: 58, color: good ? '#fff' : '#ccc', marginBottom: 26, ...fontOf(brand, 900)}}>
					{good ? '✓ ' : '✕ '}
					{title}
				</div>
				{items.map((it, i) => (
					<div key={i} style={{fontSize: 44, lineHeight: 1.25, color: '#fff', marginBottom: 18, ...fontOf(brand, 600)}}>
						{it}
					</div>
				))}
			</div>
		);
	};
	return (
		<AbsoluteFill>
			<Backdrop kind="blur" opacity={Math.min(enter * 1.4, 1) * exit} brand={brand} />
			<div style={{position: 'absolute', left: 60, right: 60, top: `${props.y * 100}%`, transform: 'translateY(-50%)', display: 'flex', gap: 30, opacity: exit}}>
				{col(props.leftTitle, props.left, false, 0)}
				{col(props.rightTitle, props.right, true, 1)}
			</div>
		</AbsoluteFill>
	);
};
