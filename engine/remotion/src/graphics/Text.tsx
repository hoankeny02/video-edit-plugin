import {AbsoluteFill, interpolate, spring} from 'remotion';
import {Backdrop, colorOf, fontOf, textStroke, useEnterExit, type GfxProps} from './shared';

// TitlePop — tiêu đề to, từng chữ bay lên / nảy ra / gõ chữ
export const TitlePop: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit, frame, fps} = useEnterExit(frames);
	const hl = new Set<string>((props.highlight ?? []).map((s: string) => s.toLocaleLowerCase("vi")));
	const lines: string[] = String(props.text).split('\n');
	let k = 0;
	return (
		<AbsoluteFill>
			<Backdrop kind={props.background} opacity={Math.min(enter * 1.4, 1) * exit} brand={brand} />
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: `${props.y * 100}%`,
					transform: 'translateY(-50%)',
					textAlign: 'center',
					opacity: exit,
					...fontOf(brand, 900),
					fontSize: props.size,
					lineHeight: 1.08,
					color: '#fff',
				}}
			>
				{lines.map((line, li) => (
					<div key={li}>
						{line.split(' ').map((word, wi) => {
							const i = k++;
							const d = i * 3;
							const s = spring({frame: frame - d, fps, config: {damping: 13, stiffness: 180}});
							let t = '';
							if (props.animation === 'fly-up') t = `translateY(${interpolate(s, [0, 1], [90, 0])}px)`;
							if (props.animation === 'pop') t = `scale(${interpolate(s, [0, 1], [0.3, 1])})`;
							const visible = props.animation === 'typewriter' ? frame >= d : true;
							const isHl = [...hl].some((h) => h.split(' ').includes(word.toLocaleLowerCase('vi')));
							const txt = props.uppercase ? word.toLocaleUpperCase('vi') : word;
							return (
								<span
									key={wi}
									style={{
										display: 'inline-block',
										margin: '0 0.14em',
										transform: t,
										opacity: visible ? Math.min(s * 1.5, 1) : 0,
										color: isHl ? colorOf(brand, 'highlight') : '#fff',
										textShadow: '0 8px 30px rgba(0,0,0,0.5)',
										...textStroke(props.background === 'none' ? 8 : 0),
									}}
								>
									{txt}
								</span>
							);
						})}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

// KeywordBadge — nhãn nhỏ bật ra, nghiêng nhẹ
export const KeywordBadge: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit} = useEnterExit(frames);
	const bg = colorOf(brand, props.color);
	const fg = props.color === 'highlight' || props.color === 'white' ? brand.colors.dark ?? '#000' : '#fff';
	return (
		<div
			style={{
				position: 'absolute',
				left: `${props.x * 100}%`,
				top: `${props.y * 100}%`,
				transform: `translate(-50%,-50%) rotate(${props.rotate}deg) scale(${interpolate(enter, [0, 1], [0, 1])})`,
				opacity: exit,
				background: bg,
				color: fg,
				padding: `${props.size * 0.22}px ${props.size * 0.5}px`,
				borderRadius: props.size * 0.3,
				...fontOf(brand, 900),
				fontSize: props.size,
				whiteSpace: 'nowrap',
				boxShadow: '0 14px 40px rgba(0,0,0,0.35)',
			}}
		>
			{props.text}
		</div>
	);
};

// QuoteCard — thẻ trích dẫn
export const QuoteCard: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit} = useEnterExit(frames);
	return (
		<AbsoluteFill>
			<Backdrop kind="blur" opacity={Math.min(enter * 1.4, 1) * exit} brand={brand} />
			<div
				style={{
					position: 'absolute',
					left: 80,
					right: 80,
					top: `${props.y * 100}%`,
					transform: `translateY(-50%) translateY(${interpolate(enter, [0, 1], [60, 0])}px)`,
					opacity: exit * Math.min(enter * 1.5, 1),
					background: '#fff',
					borderRadius: 40,
					padding: '90px 70px 60px',
					boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
					...fontOf(brand, 700),
				}}
			>
				<div style={{position: 'absolute', top: -40, left: 50, fontSize: 220, lineHeight: 1, color: colorOf(brand, 'primary'), ...fontOf(brand, 900)}}>“</div>
				<div style={{fontSize: 64, lineHeight: 1.25, color: brand.colors.dark ?? '#111'}}>{props.quote}</div>
				{props.author && <div style={{marginTop: 36, fontSize: 42, color: colorOf(brand, 'primary')}}>— {props.author}</div>}
			</div>
		</AbsoluteFill>
	);
};

// LowerThird — tên + chức danh trượt vào
export const LowerThird: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit} = useEnterExit(frames);
	const x = interpolate(enter, [0, 1], [-900, 0]);
	return (
		<div style={{position: 'absolute', left: 60, top: `${props.y * 100}%`, transform: `translateX(${x}px)`, opacity: exit}}>
			<div style={{display: 'flex', alignItems: 'stretch'}}>
				<div style={{width: 16, background: colorOf(brand, 'highlight'), borderRadius: 8, marginRight: 22}} />
				<div>
					<div style={{background: colorOf(brand, 'primary'), color: '#fff', padding: '10px 28px', borderRadius: 14, fontSize: 58, ...fontOf(brand, 800)}}>
						{props.name}
					</div>
					{props.title && (
						<div style={{marginTop: 10, background: '#fff', color: brand.colors.dark ?? '#111', padding: '8px 28px', borderRadius: 12, fontSize: 38, display: 'inline-block', ...fontOf(brand, 600)}}>
							{props.title}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};
