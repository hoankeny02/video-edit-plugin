import {Audio, Sequence, staticFile} from 'remotion';
import type {SfxEvent, Timeline} from '../types';

// Tiếng hiệu ứng (whoosh/pop/tick/ding) phát đúng lúc đồ hoạ xuất hiện. Thời điểm + file do scripts/graphics.py
// (resolve_sfx) tính sẵn trong timeline.sfx_events.
export const SfxTrack: React.FC<{timeline: Timeline}> = ({timeline}) => {
	const fps = timeline.fps;
	return (
		<>
			{(timeline.sfx_events ?? []).map((e, k) => (
				<Sequence
					key={`${e.id}-${k}`}
					from={Math.max(0, Math.round(e.start * fps))}
					durationInFrames={Math.max(1, Math.ceil(e.dur * fps) + 2)}
					name={`SFX ${e.type} #${e.id}`}
					layout="none"
				>
					<Audio src={staticFile(e.file)} volume={e.volume * (timeline.audio?.sfx ?? 1)} />
				</Sequence>
			))}
		</>
	);
};

// Hệ số giảm nhạc nền khi đang có tiếng hiệu ứng (1 = giữ nguyên): kéo nhạc xuống e.duck trong lúc tiếng kêu,
// lên/xuống mượt trong 3 khung hình.
export const sfxDuck = (events: SfxEvent[] | undefined, frame: number, fps: number) => {
	let m = 1;
	for (const e of events ?? []) {
		const a = e.start * fps;
		const b = (e.start + e.dur) * fps;
		const ramp = 3;
		if (frame < a - ramp || frame > b + ramp) continue;
		const k = frame < a ? (a - frame) / ramp : frame > b ? (frame - b) / ramp : 0;
		m = Math.min(m, e.duck + (1 - e.duck) * k);
	}
	return m;
};
