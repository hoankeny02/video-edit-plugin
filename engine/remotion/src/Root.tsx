import {Composition} from 'remotion';
import {Gallery} from './Gallery';
import {Main} from './Main';
import type {MainProps} from './types';
import './fonts';

// Props thật được truyền từ scripts/render.py (--props=work/render-props.json).
const empty = {
	timeline: {fps: 30, width: 1080, height: 1920, duration: 1, clips: [], words: []},
	brand: {},
} as unknown as MainProps;

export const RemotionRoot: React.FC = () => (
	<>
	<Composition
		id="Main"
		component={Main}
		defaultProps={empty}
		fps={30}
		width={1080}
		height={1920}
		durationInFrames={30}
		calculateMetadata={({props}) => {
			const t = props.timeline;
			return {
				fps: t.fps,
				width: t.width,
				height: t.height,
				durationInFrames: Math.max(1, Math.round(t.duration * t.fps)),
			};
		}}
	/>
	<Composition
		id="Gallery"
		component={Gallery}
		defaultProps={{type: 'TitlePop', props: {}, brand: empty.brand}}
		fps={30}
		width={1080}
		height={1920}
		durationInFrames={90}
	/>
	</>
);
