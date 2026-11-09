import {interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {cutPoint, TRANSITIONS, withDefaults} from '../graphics/defaults';
import type {Brand, Clip, ColorGrade, Faces, Timeline} from '../types';

// Chỉnh màu nhẹ theo brand (brand.color_grade): sáng, tương phản, bão hoà, ấm
// warmth > 0: ấm (sepia nhẹ); < 0: lạnh (xoay sắc xanh + giảm vàng)
const gradeFilter = (g?: ColorGrade) => {
	if (!g) return undefined;
	const w = g.warmth ?? 0;
	const temp = w >= 0 ? `sepia(${w})` : `hue-rotate(${Math.round(w * 40)}deg) saturate(${1 + w * 0.3})`;
	return `brightness(${g.brightness ?? 1}) contrast(${g.contrast ?? 1}) saturate(${g.saturate ?? 1}) ${temp}`;
};

// Ghép các đoạn GIỮ của video gốc theo timeline.clips, cắt khung 9:16, phóng xen kẽ để che chỗ nối.
export const VideoTrack: React.FC<{timeline: Timeline; zoom: Brand['zoom']; grade?: ColorGrade}> = ({timeline, zoom, grade}) => {
	const {fps, clips, source} = timeline;
	// Timeline bản 2: mỗi đoạn có thể lấy từ một nguồn khác nhau (sources[src]); bản 1 chỉ có source.
	const fileOf = (c: Clip) => (c.src && timeline.sources?.[c.src]?.file) || source.file;
	return (
		<>
			{clips.map((c, k) => {
				const from = Math.round(c.at * fps);
				const to = Math.round((c.at + (c.out - c.in) / (c.rate ?? 1)) * fps);
				if (to <= from) return null;
				return (
					<Sequence key={c.id} from={from} durationInFrames={to - from} name={`Đoạn ${c.id}`}>
						<ZoomedVideo src={staticFile(fileOf(c))} clip={c} index={k} fps={fps} zoom={zoom} frames={to - from} punch={punchAt(timeline, from)} filter={gradeFilter(grade)} smooth={grade?.smooth ?? 0} volume={timeline.audio?.voice ?? 1} faces={grade?.smooth_face ? timeline.faces : undefined} fit={timeline.fit} />
					</Sequence>
				);
			})}
		</>
	);
};

// Zoom nhấn (đồ hoạ ZoomPunch): phóng nhanh vào rồi trả về (snap = nhảy thẳng, kiểu digital zoom);
// chuyển cảnh có props.punch: từ điểm cắt phóng thêm (nhân) trong punchHold giây. Tính theo khung hình của cả video.
const punchAt = (timeline: Timeline, seqFrom: number) => (localFrame: number) => {
	const t = (seqFrom + localFrame) / timeline.fps;
	let extra = 0;
	let mul = 1;
	for (const g of timeline.graphics ?? []) {
		if (TRANSITIONS.includes(g.type)) {
			const p = withDefaults(g);
			const cut = cutPoint(g);
			if (Number(p.punch) > 0 && t >= cut && t < cut + Number(p.punchHold)) mul = Math.max(mul, 1 + Number(p.punch));
			continue;
		}
		if (g.type !== 'ZoomPunch' || t < g.start || t >= g.end) continue;
		const amount = Number(g.props.amount ?? 0.18);
		const d = g.end - g.start;
		const k = t - g.start;
		const inT = g.props.snap ? 0.001 : Math.min(0.25, d / 3);
		const v = g.props.hold
			? interpolate(k, [0, inT], [0, amount], {extrapolateRight: 'clamp'})
			: g.props.snap
				? amount
				: interpolate(k, [0, inT, d - inT, d], [0, amount, amount, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		extra = Math.max(extra, v);
	}
	return {extra, mul};
};

const ZoomedVideo: React.FC<{
	src: string;
	clip: Clip;
	index: number;
	fps: number;
	frames: number;
	zoom: Brand['zoom'];
	punch: (f: number) => {extra: number; mul: number};
	filter?: string;
	smooth?: number;
	volume?: number;
	faces?: Faces;
	fit?: 'cover' | 'blur';
}> = ({src, clip, index, fps, frames, zoom, punch, filter, smooth = 0, volume = 1, faces, fit}) => {
	const frame = useCurrentFrame();
	const {width: W, height: H} = useVideoConfig();
	const z = zoom?.intensity ?? 0;
	let scale = 1;
	const cz = clip.zoom;
	if (cz) {
		// khung hình riêng đoạn này (editor): still = giữ cỡ; in = đẩy dần vào; out = lùi dần ra
		const s = cz.scale ?? 1;
		scale = cz.mode === 'in' ? interpolate(frame, [0, frames], [1, s], {extrapolateRight: 'clamp'}) : cz.mode === 'out' ? interpolate(frame, [0, frames], [s, 1], {extrapolateRight: 'clamp'}) : s;
	} else {
		if (zoom?.mode === 'alternate') scale = index % 2 === 1 ? 1 + z : 1;
		if (zoom?.mode === 'slow') scale = interpolate(frame, [0, frames], [1, 1 + z], {extrapolateRight: 'clamp'});
	}
	const pk = punch(frame);
	scale = (scale + pk.extra) * pk.mul;
	const style: React.CSSProperties = {
		position: 'absolute',
		inset: 0,
		width: '100%',
		height: '100%',
		objectFit: fit === 'blur' ? 'contain' : 'cover',
		transform: `scale(${scale})`,
		transformOrigin: cz ? `${(cz.x ?? 0.5) * 100}% ${(cz.y ?? 0.35) * 100}%` : '50% 35%',
		// khung bám mặt: video khác tỉ lệ khung (vd ngang → dọc) cắt lệch về phía mặt người nói
		objectPosition: cz && cz.x !== undefined ? `${cz.x * 100}% ${(cz.y ?? 0.4) * 100}%` : undefined,
		filter,
	};
	// Làm mịn da: chồng 1 bản nhoè lên ở chế độ "lighten" — chỉ làm sáng các điểm tối nhỏ (mụn, lỗ chân lông, nếp)
	// còn mép sáng/đường nét giữ nguyên. smooth 0–1 = độ đậm của lớp nhoè.
	// Làm mịn chỉ vùng mặt: che lớp nhoè bằng mặt nạ elip quanh mặt ở khung này (faces.json, đổi toạ độ theo cover/contain)
	let mask: string | undefined;
	let smoothOn = smooth > 0;
	if (smoothOn && faces) {
		const srcT = clip.in + (frame / fps) * (clip.rate ?? 1);
		let best: Faces['items'][number] | undefined;
		for (const f of faces.items) if (Math.abs(f.t - srcT) <= faces.step * 0.8 && (!best || Math.abs(f.t - srcT) < Math.abs(best.t - srcT))) best = f;
		if (!best) smoothOn = false;
		else {
			const s = fit === 'blur' ? Math.min(W / faces.w, H / faces.h) : Math.max(W / faces.w, H / faces.h);
			const ox = (faces.w * s - W) / 2;
			const oy = (faces.h * s - H) / 2;
			const cx = ((best.x + best.w / 2) * faces.w * s - ox) / W;
			const cy = ((best.y + best.h / 2) * faces.h * s - oy) / H;
			const rx = (best.w * faces.w * s) / W * 0.75;
			const ry = (best.h * faces.h * s) / H * 0.85;
			mask = `radial-gradient(ellipse ${(rx * 100).toFixed(1)}% ${(ry * 100).toFixed(1)}% at ${(cx * 100).toFixed(1)}% ${(cy * 100).toFixed(1)}%, #000 55%, transparent 100%)`;
		}
	}
	return (
		<>
			{fit === 'blur' ? (
				<OffthreadVideo src={src} muted trimBefore={Math.round(clip.in * fps)} playbackRate={clip.rate ?? 1} style={{...style, objectFit: 'cover', transform: 'scale(1.1)', filter: `${filter ?? ''} blur(40px) brightness(0.65)`}} />
			) : null}
			<OffthreadVideo src={src} trimBefore={Math.round(clip.in * fps)} playbackRate={clip.rate ?? 1} volume={volume} style={style} />
			{smoothOn ? (
				<OffthreadVideo
					src={src}
					muted
					trimBefore={Math.round(clip.in * fps)}
					playbackRate={clip.rate ?? 1}
					style={{...style, filter: `${filter ?? ''} blur(${(5 + smooth * 10).toFixed(1)}px) brightness(1.02)`, opacity: Math.min(0.85, smooth * (mask ? 1 : 0.8)), mixBlendMode: 'lighten', maskImage: mask, WebkitMaskImage: mask}}
				/>
			) : null}
		</>
	);
};
