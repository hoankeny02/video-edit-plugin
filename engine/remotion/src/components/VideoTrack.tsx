import {interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {Brand, Clip, ColorGrade, Timeline} from '../types';

// Chỉnh màu nhẹ theo brand (brand.color_grade): sáng, tương phản, bão hoà, ấm
const gradeFilter = (g?: ColorGrade) =>
	g ? `brightness(${g.brightness ?? 1}) contrast(${g.contrast ?? 1}) saturate(${g.saturate ?? 1}) sepia(${g.warmth ?? 0})` : undefined;

// Ghép các đoạn GIỮ của video gốc theo timeline.clips, cắt khung 9:16, phóng xen kẽ để che chỗ nối.
export const VideoTrack: React.FC<{timeline: Timeline; zoom: Brand['zoom']; grade?: ColorGrade}> = ({timeline, zoom, grade}) => {
	const {fps, clips, source} = timeline;
	return (
		<>
			{clips.map((c, k) => {
				const from = Math.round(c.at * fps);
				const to = Math.round((c.at + c.out - c.in) * fps);
				if (to <= from) return null;
				return (
					<Sequence key={c.id} from={from} durationInFrames={to - from} name={`Đoạn ${c.id}`}>
						<ZoomedVideo src={staticFile(source.file)} clip={c} index={k} fps={fps} zoom={zoom} frames={to - from} punch={punchAt(timeline, from)} filter={gradeFilter(grade)} />
					</Sequence>
				);
			})}
		</>
	);
};

// Zoom nhấn (đồ hoạ ZoomPunch): phóng nhanh vào rồi trả về; tính theo khung hình của cả video
const punchAt = (timeline: Timeline, seqFrom: number) => (localFrame: number) => {
	const t = (seqFrom + localFrame) / timeline.fps;
	let extra = 0;
	for (const g of timeline.graphics ?? []) {
		if (g.type !== 'ZoomPunch' || t < g.start || t >= g.end) continue;
		const amount = Number(g.props.amount ?? 0.18);
		const d = g.end - g.start;
		const k = t - g.start;
		const inT = Math.min(0.25, d / 3);
		const v = g.props.hold
			? interpolate(k, [0, inT], [0, amount], {extrapolateRight: 'clamp'})
			: interpolate(k, [0, inT, d - inT, d], [0, amount, amount, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		extra = Math.max(extra, v);
	}
	return extra;
};

const ZoomedVideo: React.FC<{
	src: string;
	clip: Clip;
	index: number;
	fps: number;
	frames: number;
	zoom: Brand['zoom'];
	punch: (f: number) => number;
	filter?: string;
}> = ({src, clip, index, fps, frames, zoom, punch, filter}) => {
	const frame = useCurrentFrame();
	const z = zoom?.intensity ?? 0;
	let scale = 1;
	if (zoom?.mode === 'alternate') scale = index % 2 === 1 ? 1 + z : 1;
	if (zoom?.mode === 'slow') scale = interpolate(frame, [0, frames], [1, 1 + z], {extrapolateRight: 'clamp'});
	scale += punch(frame);
	return (
		<OffthreadVideo
			src={src}
			trimBefore={Math.round(clip.in * fps)}
			style={{
				width: '100%',
				height: '100%',
				objectFit: 'cover',
				transform: `scale(${scale})`,
				transformOrigin: '50% 35%',
				filter,
			}}
		/>
	);
};
