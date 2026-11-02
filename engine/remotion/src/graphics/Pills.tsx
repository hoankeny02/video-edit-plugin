import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {colorOf, fontOf, useEnterExit, type GfxProps} from './shared';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Chữ trên nền nhãn: trắng trên nền đậm (hồng, navy, tím chú thích), còn lại navy
const DARK_BG = ['highlight', 'pink', 'secondary', 'dark', 'indigo', 'magenta', 'tim_chu_thich', 'cam_chu_thich'];
const inkOn = (brand: GfxProps['brand'], key: string) =>
	DARK_BG.includes(key) ? '#FFFFFF' : brand.colors.secondary ?? brand.colors.dark ?? '#000';

// Một nhãn bo tròn bật ra; dùng chung cho PillStack và nhãn phụ của BigStat
const Pill: React.FC<{text: string; color: string; size: number; brand: GfxProps['brand']; enter: number}> = ({text, color, size, brand, enter}) => (
	<div
		style={{
			display: 'inline-block',
			background: colorOf(brand, color),
			color: inkOn(brand, color),
			padding: `${size * 0.2}px ${size * 0.5}px`,
			borderRadius: size,
			...fontOf(brand, 800),
			fontSize: size,
			lineHeight: 1.2,
			whiteSpace: 'nowrap',
			boxShadow: '0 8px 24px rgba(44,48,95,0.25)',
			transform: `scale(${interpolate(enter, [0, 1], [0.4, 1])})`,
			opacity: Math.min(enter * 2, 1),
		}}
	>
		{text}
	</div>
);

// PillStack — nhãn hiện lần lượt theo lời nói và cộng dồn thành danh sách cạnh người nói
export const PillStack: React.FC<GfxProps> = ({props, brand, frames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const items: string[] = props.items ?? [];
	const colors: string[] = props.colors?.length ? props.colors : ['cyan'];
	const exit = interpolate(frame, [frames - 6, frames], [1, 0], clamp);
	const align = props.align === 'right' ? 'flex-end' : props.align === 'center' ? 'center' : 'flex-start';
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				transform: `translate(${props.align === 'right' ? '-100%' : props.align === 'center' ? '-50%' : '0'}, 0)`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: align,
				gap: props.size * 0.35,
				opacity: exit,
			}}
		>
			{items.map((text, i) => {
				const at = Math.round((props.at?.[i] ?? i * props.stagger) * fps);
				if (frame < at) return null;
				const enter = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 200}});
				return <Pill key={i} text={text} color={colors[i % colors.length]} size={props.size} brand={brand} enter={enter} />;
			})}
		</div>
	);
};

// BigStat — chữ/số to viền trắng dày đặt cạnh người nói, kèm nhãn phụ nhỏ bên dưới
export const BigStat: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const sub = spring({frame: frame - 6, fps, config: {damping: 14, stiffness: 180}});
	const align = props.align === 'right' ? 'flex-end' : props.align === 'center' ? 'center' : 'flex-start';
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				transform: `translate(${props.align === 'right' ? '-100%' : props.align === 'center' ? '-50%' : '0'}, -50%)`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: align,
				gap: props.size * 0.12,
				opacity: exit,
			}}
		>
			<div
				style={{
					...fontOf(brand, 900),
					fontSize: props.size,
					lineHeight: 1.15,
					color: colorOf(brand, props.color),
					WebkitTextStroke: `${props.stroke}px #FFFFFF`,
					paintOrder: 'stroke fill',
					textShadow: '0 10px 30px rgba(44,48,95,0.35)',
					whiteSpace: 'pre',
					textAlign: props.align === 'right' ? 'right' : props.align === 'center' ? 'center' : 'left',
					transform: `scale(${interpolate(enter, [0, 1], [0.6, 1])})`,
					transformOrigin: props.align === 'right' ? 'right center' : props.align === 'center' ? 'center' : 'left center',
				}}
			>
				{props.text}
			</div>
			{props.sub ? <Pill text={props.sub} color={props.subColor} size={props.size * 0.32} brand={brand} enter={sub} /> : null}
		</div>
	);
};

// BrandBoard — màn nền phẳng màu brand: tiêu đề + ảnh/ảnh chụp màn hình trong khung trắng hiện lần lượt
export const BrandBoard: React.FC<GfxProps> = ({props, brand, frames}) => {
	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const fade = interpolate(frame, [0, 5, frames - 6, frames], [0, 1, 1, 0], clamp);
	const images: {file: string; label?: string}[] = props.images ?? [];
	const cols = props.cols || (images.length <= 1 ? 1 : images.length <= 4 ? 2 : 3);
	const gap = 36;
	const cell = (width - 2 * 70 - (cols - 1) * gap) / cols;
	const title = spring({frame, fps, config: {damping: 16, stiffness: 170}});
	const ink = brand.colors.secondary ?? '#000';
	return (
		<AbsoluteFill style={{background: colorOf(brand, props.background), opacity: fade}}>
			{props.title ? (
				<div
					style={{
						position: 'absolute',
						left: 70,
						right: 70,
						top: `${props.titleY * 100}%`,
						textAlign: 'center',
						...fontOf(brand, 900),
						fontSize: props.titleSize,
						lineHeight: 1.2,
						color: colorOf(brand, props.titleColor),
						whiteSpace: 'pre-line',
						transform: `translateY(${interpolate(title, [0, 1], [40, 0])}px)`,
						opacity: title,
					}}
				>
					{props.title}
				</div>
			) : null}
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					// Có tiêu đề: ảnh xếp ngay dưới tiêu đề (không đè); không tiêu đề: căn giữa quanh y
					top: props.title ? `calc(${props.titleY * 100}% + ${props.titleSize * 1.2 * (String(props.title).split('\n').length) + 40}px)` : `${props.y * 100}%`,
					transform: props.title ? 'none' : 'translateY(-50%)',
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap,
				}}
			>
				{images.map((im, i) => {
					const at = Math.round((props.at?.[i] ?? 0.25 + i * props.stagger) * fps);
					const k = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 170}});
					return (
						<div key={i} style={{width: cell, opacity: frame < at ? 0 : Math.min(k * 1.5, 1), transform: `translateY(${interpolate(k, [0, 1], [50, 0])}px) scale(${interpolate(k, [0, 1], [0.9, 1])})`}}>
							{im.label ? (
								<div style={{...fontOf(brand, 800), fontSize: 34, color: ink, textAlign: 'center', marginBottom: 12}}>{im.label}</div>
							) : null}
							<div style={{background: '#FFFFFF', padding: 10, borderRadius: props.radius, boxShadow: '0 18px 44px rgba(44,48,95,0.3)'}}>
								<Img
									src={staticFile(im.file)}
									style={{width: '100%', height: cell * props.ratio, objectFit: 'cover', display: 'block', borderRadius: props.radius - 8}}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
