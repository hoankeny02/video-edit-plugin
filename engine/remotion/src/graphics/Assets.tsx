import {AbsoluteFill, Freeze, interpolate, OffthreadVideo, spring, staticFile, useVideoConfig} from 'remotion';
import {colorOf, fontOf, textStroke, useEnterExit, type GfxProps} from './shared';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type LineAsset = {file: string; w: number; h: number; fps: number; in: number; start_box: number[]; box: number[]};

// LineCallout — 1 mẫu "kẻ line" của brand (do-hoa-dong/, va fx-import): chấm đặt tại (x, y), đường kẻ vẽ ra,
// giữ, rồi rút về (chạy ngược). Nhãn chữ nằm ở đầu kia của đường kẻ.
export const LineCallout: React.FC<GfxProps & {uid?: string}> = ({props, brand, frames, uid}) => {
	const {frame, fps} = useEnterExit(frames);
	const {width, height} = useVideoConfig();
	const a = props._asset as LineAsset | undefined;
	if (!a) return null;
	// vẽ vào / rút về theo tốc độ gốc, nhưng nén lại khi đồ hoạ ngắn (luôn còn ≥ 40% thời gian giữ cho nhãn)
	const inF = Math.max(1, Math.round(a.in * a.fps));
	const inE = Math.max(1, Math.min(inF, Math.floor(frames * 0.35)));
	const outF = Math.max(1, Math.min(inE, Math.floor(frames * 0.25)));
	const src = Math.round(frame < inE ? (frame * inF) / inE : frame > frames - outF ? (Math.max(0, frames - frame) * inF) / outF : inF - 1);
	const aw = props.scale * width;
	const ah = (aw * a.h) / a.w;
	const dotX = (a.start_box[0] + a.start_box[2]) / 2;
	const dotY = (a.start_box[1] + a.start_box[3]) / 2;
	const left = props.x * width - dotX * aw;
	const top = props.y * height - dotY * ah;
	// đầu kia của đường kẻ: góc khung bao xa chấm nhất (khung mảnh thì bám theo trục của chấm)
	const [x0, y0, x1, y1] = a.box;
	const ex = x1 - x0 < 0.02 ? dotX : Math.abs(x0 - dotX) > Math.abs(x1 - dotX) ? x0 : x1;
	const ey = y1 - y0 < 0.02 ? dotY : Math.abs(y0 - dotY) > Math.abs(y1 - dotY) ? y0 : y1;
	const toRightRaw = ex >= dotX;
	// nhãn luôn nằm trong khung (cách mép 40px) kể cả khi đường kẻ chạy ra ngoài
	const endX = toRightRaw ? Math.min(left + ex * aw, width - 40) : Math.max(left + ex * aw, 40);
	const endY = top + ey * ah;
	const toRight = toRightRaw;
	const labelIn = spring({frame: frame - inE * 0.7, fps, config: {damping: 14, stiffness: 150}});
	const labelOut = interpolate(frame, [frames - outF - 4, frames - outF + 2], [1, 0], clamp);
	const color = colorOf(brand, props.color);
	const id = `line-${uid ?? 'x'}`;
	const [r, g, b] = [1, 3, 5].map((i) => parseInt((color.length === 7 ? color : '#ffffff').slice(i, i + 2), 16) / 255);
	return (
		<AbsoluteFill>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={id} x="-5%" y="-5%" width="110%" height="110%">
					<feMorphology operator="dilate" radius={props.weight} />
					<feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 1 0`} />
				</filter>
			</svg>
			<div style={{position: 'absolute', left, top, width: aw, height: ah, filter: `url(#${id}) drop-shadow(0 0 ${props.glow}px ${color})`}}>
				<Freeze frame={src}>
					<OffthreadVideo src={staticFile(a.file)} transparent muted style={{width: '100%', height: '100%'}} />
				</Freeze>
			</div>
			{props.text && (
				<div
					style={{
						position: 'absolute',
						left: endX,
						top: endY - 14,
						transform: `translate(${toRight ? '-100%' : '0'}, -100%) translateY(${(1 - labelIn) * 30}px)`,
						opacity: Math.min(labelIn, 1) * labelOut,
						width: 'max-content',
						maxWidth: width * 0.8,
						textAlign: toRight ? 'right' : 'left',
						whiteSpace: 'pre-line',
						color: '#fff',
						fontSize: props.size,
						lineHeight: 1.1,
						textShadow: '0 4px 18px rgba(0,0,0,0.6)',
						...fontOf(brand, 800),
					}}
				>
					{props.text}
					{props.subtext && <div style={{fontSize: props.size * 0.55, color, marginTop: 6, ...fontOf(brand, 600)}}>{props.subtext}</div>}
				</div>
			)}
		</AbsoluteFill>
	);
};

// ZoomPunch (phần chữ) — chữ khoá to màu nhấn hiện cùng cú zoom; phần phóng video nằm trong VideoTrack
export const ZoomText: React.FC<GfxProps> = ({props, brand, frames}) => {
	const {enter, exit} = useEnterExit(frames);
	if (!props.text) return null;
	const s = props.snap ? 1 : enter;
	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: 60,
					right: 60,
					top: `${props.y * 100}%`,
					transform: `translateY(-50%) scale(${interpolate(s, [0, 1], [1.6, 1])})`,
					opacity: Math.min(s * 2, 1) * exit,
					textAlign: 'center',
					fontSize: props.size,
					lineHeight: 1,
					color: colorOf(brand, props.color),
					textShadow: '0 8px 30px rgba(0,0,0,0.45)',
					...textStroke(props.stroke),
					...fontOf(brand, 900),
				}}
			>
				{props.text}
			</div>
		</AbsoluteFill>
	);
};
