import {AbsoluteFill, Freeze, interpolate, OffthreadVideo, random, staticFile, useVideoConfig} from 'remotion';
import {colorOf, fxPhase, type VideoFxProps} from './shared';

// Chuyển cảnh lớp video — đặt ngay chỗ nối 2 đoạn; điểm cắt ở giữa hiệu ứng (IrisWipe: ở cuối).
// Sau điểm cắt video tự "cắt sang cận" theo props.punch / punchHold (xử lý trong VideoTrack).

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// WhipPan — lia máy thật nhanh: video trượt đi + nhoè theo hướng lia, cảnh sau lao vào từ phía đối diện
export const WhipPan: React.FC<VideoFxProps> = ({props, frame, frames, video, uid}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const horiz = props.direction === 'left' || props.direction === 'right';
	const sign = props.direction === 'left' || props.direction === 'up' ? -1 : 1;
	const off = p < 0.5 ? (p * 2) ** 2 * 0.65 : -(((1 - p) * 2) ** 2) * 0.65;
	const blur = Math.sin(Math.PI * p) * props.blur;
	const size = horiz ? width : height;
	const at = (k: number) => {
		const d = (off + k) * size * sign;
		return horiz ? `translate(${d}px, 0)` : `translate(0, ${d}px)`;
	};
	const id = `whip-${uid}`;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation={horiz ? `${blur} 0` : `0 ${blur}`} />
				</filter>
			</svg>
			{/* 2 bản nối nhau như một dải phim → không lộ khoảng đen khi trượt */}
			{[0, -1].map((k) => (
				<AbsoluteFill key={k} style={{transform: at(k), filter: blur > 0.5 ? `url(#${id})` : undefined}}>
					{video}
				</AbsoluteFill>
			))}
		</AbsoluteFill>
	);
};

// GlitchCut — nhiễu số: tách kênh màu đỏ/xanh, xé ngang thành dải, chớp âm bản ở điểm cắt
export const GlitchCut: React.FC<VideoFxProps> = ({props, frame, frames, video, uid}) => {
	const {edge} = fxPhase(frame, frames);
	const k = (1 - edge) ** 1.5 * props.intensity;
	const jitter = random(`g-${uid}-${frame}`);
	const split = 8 + 34 * k * (0.6 + jitter * 0.8);
	const tear = 120 * k * (jitter > 0.35 ? 1 : 0.2);
	const invert = props.invert && edge < 0.12;
	const id = `glitch-${uid}`;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
					<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
					<feOffset in="r" dx={-split} dy={0} result="r2" />
					<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
					<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
					<feOffset in="b" dx={split} dy={0} result="b2" />
					<feBlend in="r2" in2="g" mode="screen" result="rg" />
					<feBlend in="rg" in2="b2" mode="screen" result="rgb" />
					<feTurbulence type="fractalNoise" baseFrequency="0.00001 0.018" numOctaves={1} seed={Math.floor(jitter * 999)} result="noise" />
					<feComponentTransfer in="noise" result="bands">
						<feFuncR type="discrete" tableValues="0.5 0.5 0 1 0.5 0.2 0.5 0.85 0.5" />
						<feFuncG type="linear" slope={0} intercept={0.5} />
					</feComponentTransfer>
					<feDisplacementMap in="rgb" in2="bands" scale={tear} xChannelSelector="R" yChannelSelector="G" />
				</filter>
			</svg>
			<AbsoluteFill
				style={{
					transform: `scale(1.04) translateX(${(jitter - 0.5) * 30 * k}px)`,
					filter: k > 0.02 ? `url(#${id})${invert ? ' invert(1) hue-rotate(180deg)' : ''}` : undefined,
				}}
			>
				{video}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// LightLeak — vệt sáng phim loé qua khung (cam/hồng hoặc màu brand), cháy sáng ở điểm cắt
export const LightLeak: React.FC<VideoFxProps> = ({props, brand, frame, frames, video}) => {
	const {p, edge} = fxPhase(frame, frames);
	const k = 1 - edge;
	const [c1, c2] = props.colors === 'brand' ? [colorOf(brand, 'highlight'), colorOf(brand, 'primary')] : ['#FFB347', '#FF5E8A'];
	const sweep = interpolate(p, [0, 1], [-30, 130]);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{filter: `brightness(${1 + 0.45 * k ** 2}) saturate(${1 + 0.3 * k})`}}>{video}</AbsoluteFill>
			<AbsoluteFill
				style={{
					mixBlendMode: 'screen',
					opacity: Math.min(1, k * 1.6),
					background: [
						`radial-gradient(ellipse 70% 55% at ${sweep}% ${30 + p * 20}%, ${c1} 0%, ${c1}00 70%)`,
						`radial-gradient(ellipse 60% 70% at ${110 - sweep * 0.6}% ${70 - p * 25}%, ${c2} 0%, ${c2}00 70%)`,
						`linear-gradient(${100 + p * 40}deg, ${c2}00 20%, ${c1}aa 50%, ${c2}00 80%)`,
					].join(','),
				}}
			/>
			<AbsoluteFill style={{background: '#FFF6E8', mixBlendMode: 'screen', opacity: Math.max(0, k - 0.6) * 1.2}} />
		</AbsoluteFill>
	);
};

// IrisWipe — chấm màu xuất hiện ở (x, y) rồi nở thành vòng tròn có viền, bên trong là cảnh cận
export const IrisWipe: React.FC<VideoFxProps> = ({props, brand, frame, frames, video, uid}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const cx = props.x * width;
	const cy = props.y * height;
	const far = Math.max(...[[0, 0], [width, 0], [0, height], [width, height]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
	const dot = 16;
	const r = p < 0.18 ? interpolate(p, [0, 0.18], [0, dot], clamp) : interpolate(p, [0.18, 1], [dot, far + 30], {...clamp, easing: (x) => x ** 2.2});
	const color = colorOf(brand, props.color);
	const ring = props.ring * Math.min(1, (1 - p) * 6);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{video}
			<AbsoluteFill style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>
				<AbsoluteFill style={{transform: `scale(${1 + Number(props.punch)})`, transformOrigin: '50% 35%'}}>{video}</AbsoluteFill>
				{p < 0.2 && <AbsoluteFill style={{background: color}} />}
			</AbsoluteFill>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}} id={`iris-${uid}`}>
				<circle cx={cx} cy={cy} r={Math.max(r, 0.1)} fill="none" stroke={color} strokeWidth={ring} />
			</svg>
		</AbsoluteFill>
	);
};

// PixelDissolve — vỡ thành ô vuông to dần tới điểm cắt rồi nét lại ở cảnh sau
export const PixelDissolve: React.FC<VideoFxProps> = ({props, frame, frames, video, uid}) => {
	const {edge} = fxPhase(frame, frames);
	// mỗi ô lấy màu từ 1 chấm mẫu 4px ở giữa ô rồi giãn ra cả ô; chấm 1px biến mất khi dựng thu nhỏ (--preview, gallery)
	const half = Math.max(1, Math.round((2 + (props.size - 2) * (1 - edge) ** 1.4) / 2));
	const size = half * 2;
	const id = `pix-${uid}`;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse">
					<feFlood x={half - 2} y={half - 2} width={4} height={4} />
					<feComposite width={size} height={size} />
					<feTile result="grid" />
					<feComposite in="SourceGraphic" in2="grid" operator="in" />
					<feMorphology operator="dilate" radius={Math.max(0, half - 2)} />
				</filter>
			</svg>
			<AbsoluteFill style={{filter: size >= 4 ? `url(#${id})` : undefined}}>{video}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// FilmBurn — phủ 1 file chuyển cảnh film burn / light leak của brand (do-hoa-dong/, va fx-import), hoà trộn screen
export const FilmBurn: React.FC<VideoFxProps> = ({props, frame, frames, video}) => {
	const {fps} = useVideoConfig();
	const a = props._asset as undefined | {file: string; duration: number};
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{video}
			{/* hiệu ứng lớp video chạy theo khung hình của cả video → Freeze đưa file phủ về khung cục bộ */}
			{a && (
				<Freeze frame={frame}>
				<OffthreadVideo
					src={staticFile(a.file)}
					muted
					playbackRate={Math.max(0.25, Math.min(4, (a.duration * fps) / Math.max(frames, 1)))}
					style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'screen', opacity: props.opacity}}
				/>
				</Freeze>
			)}
		</AbsoluteFill>
	);
};
