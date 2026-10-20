import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BRollItem, Timeline} from '../types';

// Lớp B-roll: tắt tiếng (giữ tiếng người nói gốc), vào/ra mượt.
export const BRollTrack: React.FC<{timeline: Timeline}> = ({timeline}) => {
	const fps = timeline.fps;
	return (
		<>
			{(timeline.broll ?? []).map((b) => {
				const from = Math.round(b.start * fps);
				const dur = Math.round((b.end - b.start) * fps);
				if (dur <= 0) return null;
				return (
					<Sequence key={b.id} from={from} durationInFrames={dur} name={`B-roll câu ${b.sentence}`}>
						{b.mode === 'card' ? <Card item={b} frames={dur} /> : <Full item={b} frames={dur} />}
					</Sequence>
				);
			})}
		</>
	);
};

const Media: React.FC<{item: BRollItem; frames: number; fit: 'cover' | 'contain'}> = ({item, frames, fit}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const src = staticFile(item.file);
	// Ảnh tĩnh: phóng chậm (Ken Burns) để không bị "đứng hình"
	const kb = interpolate(frame, [0, frames], [1, 1.1]);
	const style = {width: '100%', height: '100%', objectFit: fit} as const;
	if (item.type === 'image') return <Img src={src} style={{...style, transform: `scale(${kb})`}} />;
	return <OffthreadVideo src={src} muted trimBefore={Math.round(item.clip_start * fps)} style={style} />;
};

const useInOut = (frames: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({frame, fps, config: {damping: 18, stiffness: 180}});
	const exit = interpolate(frame, [frames - 5, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return {enter, exit};
};

const Full: React.FC<{item: BRollItem; frames: number}> = ({item, frames}) => {
	const {enter, exit} = useInOut(frames);
	return (
		<AbsoluteFill style={{opacity: Math.min(enter * 1.5, 1) * exit, transform: `scale(${interpolate(enter, [0, 1], [1.08, 1])})`}}>
			<Media item={item} frames={frames} fit="cover" />
		</AbsoluteFill>
	);
};

const Card: React.FC<{item: BRollItem; frames: number}> = ({item, frames}) => {
	const {enter, exit} = useInOut(frames);
	const {width, height} = useVideoConfig();
	const w = width * 0.78;
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div
				style={{
					position: 'absolute',
					top: height * 0.13,
					width: w,
					height: w,
					borderRadius: 40,
					overflow: 'hidden',
					background: '#fff',
					boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
					opacity: exit,
					transform: `translateY(${interpolate(enter, [0, 1], [-80, 0])}px) scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
				}}
			>
				<Media item={item} frames={frames} fit="cover" />
			</div>
		</AbsoluteFill>
	);
};
