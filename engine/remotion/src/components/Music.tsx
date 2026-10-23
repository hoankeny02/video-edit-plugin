import {useMemo} from 'react';
import {Audio, interpolate, staticFile, useVideoConfig} from 'remotion';
import type {Brand, Timeline} from '../types';
import {sfxDuck} from './Sfx';

// Nhạc nền lặp lại, tự giảm âm lượng khi đang nói (ducking) và khi có tiếng hiệu ứng, mờ dần ở cuối video
export const Music: React.FC<{music: NonNullable<Brand['music']>; timeline: Timeline}> = ({music, timeline}) => {
	const {fps, durationInFrames} = useVideoConfig();

	const talking = useMemo(() => {
		const arr = new Float32Array(durationInFrames);
		for (const w of timeline.words) {
			const a = Math.max(0, Math.floor((w.start - 0.15) * fps));
			const b = Math.min(durationInFrames - 1, Math.ceil((w.end + 0.15) * fps));
			for (let f = a; f <= b; f++) arr[f] = 1;
		}
		// Làm mượt để âm lượng không giật
		const smooth = new Float32Array(durationInFrames);
		const r = 6;
		for (let f = 0; f < durationInFrames; f++) {
			let s = 0;
			let n = 0;
			for (let k = Math.max(0, f - r); k <= Math.min(durationInFrames - 1, f + r); k++) {
				s += arr[k];
				n++;
			}
			smooth[f] = s / n;
		}
		return smooth;
	}, [timeline.words, fps, durationInFrames]);

	return (
		<Audio
			src={staticFile(music.file)}
			loop
			volume={(f) => {
				const duck = 1 - (1 - music.duck) * (talking[f] ?? 0);
				const fade = interpolate(f, [durationInFrames - music.fadeOut * fps, durationInFrames], [1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				return music.volume * duck * fade * sfxDuck(timeline.sfx_events, f, fps);
			}}
		/>
	);
};
