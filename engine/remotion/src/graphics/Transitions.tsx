import {AbsoluteFill, Freeze, interpolate, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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

// ── Chuyển cảnh kiểu CapCut (bộ "7 chuyển cảnh" Nghề Content): cảnh sau lộ ra đè lên cảnh trước ──
// Cả hai cảnh đều lấy từ cùng `video`: trước điểm cắt cảnh sau là khung đứng ở điểm cắt, sau điểm cắt
// cảnh trước là khung đứng ngay trước điểm cắt — nên hiệu ứng chạy hết độ dài mà điểm cắt vẫn ở giữa.
const useScenes = (frame: number, frames: number, video: React.ReactNode) => {
	const abs = useCurrentFrame();
	const cut = abs - frame + Math.floor(frames / 2);
	return {
		a: abs < cut ? video : <Freeze frame={cut - 1}>{video}</Freeze>,
		b: abs >= cut ? video : <Freeze frame={cut}>{video}</Freeze>,
	};
};

const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 3;

// PolyBurst (Bung đa giác) — mảnh đa giác méo bung từ giữa ra, xoay nhẹ, viền trắng như giấy, phủ kín sang cảnh sau
export const PolyBurst: React.FC<VideoFxProps> = ({props, brand, frame, frames, video, uid}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const {a, b} = useScenes(frame, frames, video);
	const n = Math.max(5, Math.round(props.sides));
	const r = easeInOut(Math.min(1, p * 1.15)) * Math.hypot(width, height) * 0.62;
	const turn = (p * props.spin * Math.PI) / 180;
	const pts = Array.from({length: n}, (_, i) => {
		const ang = ((i + (random(`pa-${uid}-${i}`) - 0.5) * 0.6) / n) * Math.PI * 2 + turn;
		const rr = r * (0.7 + 0.6 * random(`pr-${uid}-${i}`));
		return [width / 2 + Math.cos(ang) * rr, height * 0.45 + Math.sin(ang) * rr];
	});
	const poly = pts.map(([x, y]) => `${x}px ${y}px`).join(', ');
	const edge = colorOf(brand, props.edge);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			{a}
			<AbsoluteFill style={{filter: `drop-shadow(0 0 30px rgba(0,0,0,${0.6 * (1 - p)}))`}}>
				<AbsoluteFill style={{clipPath: `polygon(${poly})`}}>{b}</AbsoluteFill>
			</AbsoluteFill>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				<polygon points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={edge} strokeWidth={props.border * (1 - p)} strokeLinejoin="round" />
			</svg>
		</AbsoluteFill>
	);
};

// EyeBlink (Chớp mắt) — hai mí đen cong khép từ trên xuống/dưới lên, nhắm ở điểm cắt rồi mở ra cảnh sau
export const EyeBlink: React.FC<VideoFxProps> = ({props, brand, frame, frames, video, uid}) => {
	const {width, height} = useVideoConfig();
	const {edge} = fxPhase(frame, frames);
	const c = Math.min(1, easeInOut(1 - edge) * 1.25); // 1 = nhắm hẳn (giữ vài khung quanh điểm cắt)
	const bulge = 220;
	const h = c * (height / 2 + bulge) - bulge * 0.4;
	const color = colorOf(brand, props.color);
	const id = `blink-${uid}`;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: color}}>
			<AbsoluteFill style={{transform: `scale(${1 + 0.06 * c})`, filter: `brightness(${1 - 0.35 * c})`}}>{video}</AbsoluteFill>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				<filter id={id}>
					<feGaussianBlur stdDeviation={props.soft} />
				</filter>
				<g filter={`url(#${id})`} fill={color}>
					<path d={`M-50,-50 H${width + 50} V${h} Q${width / 2},${h + bulge * c} -50,${h} Z`} />
					<path d={`M-50,${height + 50} H${width + 50} V${height - h} Q${width / 2},${height - h - bulge * c} -50,${height - h} Z`} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

// FilmRoll (Lấy nét cuộn phim) — khung thu nhỏ, hiện 2 dải lỗ phim, cảnh trước cuộn lên và cảnh sau chạy theo như cuộn phim
export const FilmRoll: React.FC<VideoFxProps> = ({props, frame, frames, video, uid}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const {a, b} = useScenes(frame, frames, video);
	const k = Math.sin(Math.PI * p);
	const s = 1 - 0.16 * Math.min(1, k * 1.6);
	const gap = 40;
	const y = -easeInOut(p) * (height + gap);
	const speed = Math.abs(Math.cos(Math.PI * p) * Math.PI);
	const blur = (1 - Math.min(1, speed / 2)) * props.blur;
	const hole = {w: 26, h: 40, step: 78};
	const holes = Math.ceil(height / hole.step) + 2;
	const span = holes * hole.step;
	const id = `roll-${uid}`;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="-5%" y="-20%" width="110%" height="140%">
					<feGaussianBlur stdDeviation={`0 ${blur}`} />
				</filter>
			</svg>
			<AbsoluteFill style={{transform: `scale(${s})`}}>
				<AbsoluteFill style={{transform: `translateY(${y}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined}}>
					<AbsoluteFill style={{overflow: 'hidden'}}>{a}</AbsoluteFill>
					<AbsoluteFill style={{overflow: 'hidden', top: height + gap, height}}>{b}</AbsoluteFill>
				</AbsoluteFill>
			</AbsoluteFill>
			{/* dải lỗ phim hai bên, trôi cùng cuộn phim */}
			{[0, 1].map((side) => (
				<div key={side} style={{position: 'absolute', top: 0, bottom: 0, width: (width * (1 - s)) / 2, [side ? 'right' : 'left']: 0, overflow: 'hidden', opacity: Math.min(1, k * 2)}}>
					{Array.from({length: holes}, (_, i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: '50%',
								marginLeft: -hole.w / 2,
								width: hole.w,
								height: hole.h,
								borderRadius: 6,
								background: props.holes,
								top: ((((i * hole.step + y * s) % span) + span) % span) - hole.step,
							}}
						/>
					))}
				</div>
			))}
			<AbsoluteFill style={{background: '#fff', mixBlendMode: 'overlay', opacity: 0.12 * k * random(`fl-${uid}-${frame}`)}} />
		</AbsoluteFill>
	);
};

// Bàn tay kéo (găng trắng viền đen) — vẽ bằng SVG, không cần file
const Hand: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', left: x - size * 0.45, top: y - size * 0.5}}>
		<g fill="#fff" stroke="#111" strokeWidth={4} strokeLinejoin="round">
			<rect x="30" y="8" width="13" height="46" rx="6.5" />
			<rect x="44" y="4" width="13" height="50" rx="6.5" />
			<rect x="58" y="8" width="13" height="46" rx="6.5" />
			<rect x="72" y="18" width="12" height="38" rx="6" />
			<path d="M18 52 C 12 44, 20 36, 28 44 L 32 50 L 32 40 L 84 44 L 84 66 C 84 84, 72 94, 56 94 C 42 94, 34 86, 28 76 Z" />
		</g>
	</svg>
);

// HandSlide (Kéo trượt) — bàn tay kéo cảnh sau từ cạnh vào, phủ dần lên cảnh trước
export const HandSlide: React.FC<VideoFxProps> = ({props, frame, frames, video}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const {a, b} = useScenes(frame, frames, video);
	const fromRight = props.from !== 'left';
	const x = easeInOut(p) * width; // phần cảnh sau đã lộ
	const edgeX = fromRight ? width - x : x;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			{a}
			<AbsoluteFill style={{transform: `translateX(${fromRight ? width - x : x - width}px)`, boxShadow: '0 0 60px rgba(0,0,0,0.55)'}}>{b}</AbsoluteFill>
			{p > 0.02 && p < 0.97 && <Hand x={edgeX + (fromRight ? 30 : -30)} y={height * props.y} size={props.hand} />}
		</AbsoluteFill>
	);
};

// SwirlSpin (Biến dạng xoáy) — cảnh trước xoáy vặn + phóng to vào giữa, cảnh sau xoáy ngược ra và dừng lại
export const SwirlSpin: React.FC<VideoFxProps> = ({props, frame, frames, video, uid}) => {
	const {p, mid, edge} = fxPhase(frame, frames);
	const {a, b} = useScenes(frame, frames, video);
	const k = (1 - edge) ** 1.6;
	const dir = props.direction === 'left' ? -1 : 1;
	const ang = (mid ? 1 : -1) * k * props.turns * dir;
	const {width, height} = useVideoConfig();
	// phóng đủ để khung xoay vẫn phủ kín màn hình (không lộ góc đen)
	const [c, s] = [Math.abs(Math.cos((ang * Math.PI) / 180)), Math.abs(Math.sin((ang * Math.PI) / 180))];
	const scale = Math.max((width * c + height * s) / width, (width * s + height * c) / height) * (1 + 0.4 * k);
	const id = `swirl-${uid}`;
	const ghosts = [0, 1, 2, 3];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="-20%" y="-20%" width="140%" height="140%">
					<feTurbulence type="turbulence" baseFrequency="0.004" numOctaves={2} seed={7} result="n" />
					<feDisplacementMap in="SourceGraphic" in2="n" scale={props.warp * k} xChannelSelector="R" yChannelSelector="B" />
				</filter>
			</svg>
			{ghosts.map((g) => (
				<AbsoluteFill
					key={g}
					style={{
						transform: `rotate(${ang - g * 9 * k * dir * (mid ? 1 : -1)}deg) scale(${scale})`,
						opacity: g === 0 ? 1 : 0.28 * k,
						filter: k > 0.05 ? `url(#${id})` : undefined,
					}}
				>
					{p < 0.5 ? a : b}
				</AbsoluteFill>
			))}
		</AbsoluteFill>
	);
};

// SlashWipe (Cắt chéo) — một nhát chém chéo: dải cảnh sau mở rộng từ đường chéo, mép loé trắng
export const SlashWipe: React.FC<VideoFxProps> = ({props, frame, frames, video}) => {
	const {width, height} = useVideoConfig();
	const {p} = fxPhase(frame, frames);
	const {a, b} = useScenes(frame, frames, video);
	const t = (props.angle * Math.PI) / 180;
	const [dx, dy] = [Math.cos(t), -Math.sin(t)]; // hướng nhát chém (chéo lên phải)
	const [nx, ny] = [-dy, dx];
	const L = Math.hypot(width, height);
	const w = easeOut(p) ** 1.2 * L * 0.6;
	const [cx, cy] = [width / 2, height / 2];
	const pt = (s: number, o: number) => `${cx + dx * s + nx * o}px ${cy + dy * s + ny * o}px`;
	const band = [pt(-L, -w), pt(L, -w), pt(L, w), pt(-L, w)].join(', ');
	const glint = props.glint ? Math.max(0, 1 - p * 2.2) : 0;
	const line = (o: number) => ({x1: cx - dx * L + nx * o, y1: cy - dy * L + ny * o, x2: cx + dx * L + nx * o, y2: cy + dy * L + ny * o});
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			{a}
			<AbsoluteFill style={{clipPath: `polygon(${band})`}}>{b}</AbsoluteFill>
			{glint > 0 && (
				<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
					{[-w, w].map((o) => (
						<line key={o} {...line(o)} stroke="#fff" strokeWidth={10 * glint + 2} opacity={glint} />
					))}
				</svg>
			)}
		</AbsoluteFill>
	);
};
