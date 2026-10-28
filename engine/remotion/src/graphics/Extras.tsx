import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ICONS} from './icons';
import {colorOf, fontOf, useEnterExit} from './shared';
import type {GfxProps} from './shared';

// BrandIcon — icon thương hiệu trong huy hiệu tròn trắng: nảy vào, nhún và lắc nhẹ liên tục.
export const BrandIcon: React.FC<GfxProps> = ({props, frames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {exit} = useEnterExit(frames);
	const d = Math.round((props.delay ?? 0) * fps);
	const pop = spring({frame: frame - d, fps, config: {damping: 8, stiffness: 200}});
	const ic = ICONS[props.name] ?? ICONS.claude;
	const size = props.size;
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				width: size,
				height: size,
				marginLeft: -size / 2,
				marginTop: -size / 2,
				borderRadius: '50%',
				background: '#fff',
				boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				opacity: exit,
				transform: `translateY(${Math.sin((frame + d) / 9) * 6}px) scale(${pop}) rotate(${Math.sin((frame + d) / 11) * 7}deg)`,
			}}
		>
			<svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56}>
				<path d={ic.d} fill={ic.color} />
			</svg>
		</div>
	);
};

// MarkBox — khung chỉ vào chỗ cần xem (toạ độ 0–1 theo khung hình), viền phát sáng nhấp nháy.
export const MarkBox: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame} = useEnterExit(frames);
	const c = colorOf(brand, props.color);
	const pulse = 1 + Math.sin(frame / 4) * 0.012;
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				width: `${props.w * 100}%`,
				height: `${props.h * 100}%`,
				border: `${props.thickness}px solid ${c}`,
				borderRadius: props.radius,
				boxShadow: `0 0 28px ${c}`,
				opacity: exit * Math.min(1, enter * 2),
				transform: `scale(${interpolate(enter, [0, 1], [1.12, 1]) * pulse})`,
			}}
		/>
	);
};

// SectionTitle — tiêu đề cảnh: dòng lớn + dòng phụ, hiện kiểu glitch (lệch màu) rồi ổn định.
export const SectionTitle: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame} = useEnterExit(frames);
	const gl = frame < 9 ? (9 - frame) * 2.2 : 0;
	const accent = brand.colors.highlight ?? '#FF2D9B';
	return (
		<div
			style={{
				position: 'absolute',
				left: 40,
				right: 40,
				top: `${props.y * 100}%`,
				textAlign: 'center',
				color: '#fff',
				fontStyle: 'italic',
				...fontOf(brand, 900),
				opacity: exit * Math.min(1, enter * 2.5),
				transform: `scale(${interpolate(enter, [0, 1], [1.2, 1])})`,
				textShadow: `${gl}px 0 0 rgba(0,255,255,0.8), ${-gl}px 0 0 ${accent}`,
			}}
		>
			<div style={{fontSize: props.size, lineHeight: 1.0, letterSpacing: 2}}>{props.big}</div>
			{props.sub ? <div style={{fontSize: props.size * 0.52, marginTop: 14, fontWeight: 800}}>{props.sub}</div> : null}
		</div>
	);
};

// Sticker — emoji hoặc sao pixel nảy vào, lắc nhẹ.
export const Sticker: React.FC<GfxProps> = ({props, brand, frames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {exit} = useEnterExit(frames);
	const pop = spring({frame, fps, config: {damping: 8, stiffness: 220}});
	const accent = brand.colors.highlight ?? '#FF2D9B';
	const wobble = Math.sin(frame / 7) * 8 + props.rotate;
	const cells = [[0, 1, 0], [1, 1, 1], [0, 1, 0]];
	const unit = props.size / 6;
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				marginLeft: -props.size / 2,
				marginTop: -props.size / 2,
				fontSize: props.size,
				lineHeight: 1,
				opacity: exit,
				transform: `scale(${pop}) rotate(${wobble}deg)`,
				filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
			}}
		>
			{props.kind === 'pixel' ? (
				cells.map((row, i) => (
					<div key={i} style={{display: 'flex'}}>
						{row.map((c, k) => (
							<div key={k} style={{width: unit * 2, height: unit * 2, background: c ? (i === 1 && k === 1 ? '#fff' : accent) : 'transparent'}} />
						))}
					</div>
				))
			) : (
				props.emoji
			)}
		</div>
	);
};
