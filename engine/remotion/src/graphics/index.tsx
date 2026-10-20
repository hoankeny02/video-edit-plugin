import {Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Brand, Graphic, Timeline} from '../types';
import catalog from './catalog.json';
import {BulletList, Compare, CounterNumber} from './Data';
import {Arrow, CTA, Flash, ProgressBar} from './Misc';
import {KeywordBadge, LowerThird, QuoteCard, TitlePop} from './Text';
import type {GfxProps} from './shared';

// Thêm component mới: viết component + khai báo trong catalog.json + đăng ký ở đây.
const REGISTRY: Record<string, React.FC<GfxProps>> = {
	TitlePop,
	KeywordBadge,
	CounterNumber,
	BulletList,
	Arrow,
	LowerThird,
	CTA,
	QuoteCard,
	Compare,
	Flash,
	ZoomPunch: () => null, // xử lý trong VideoTrack (phóng chính video)
};

type Catalog = Record<string, {props: Record<string, {default?: unknown}>}>;

export const withDefaults = (g: Graphic): Record<string, any> => {
	const spec = (catalog as Catalog)[g.type]?.props ?? {};
	const out: Record<string, any> = {};
	for (const [k, v] of Object.entries(spec)) if (v.default !== undefined) out[k] = v.default;
	return {...out, ...g.props};
};

export const activeGraphics = (timeline: Timeline, t: number) =>
	(timeline.graphics ?? []).filter((g) => t >= g.start && t < g.end);

export const GraphicsLayer: React.FC<{timeline: Timeline; brand: Brand}> = ({timeline, brand}) => {
	const fps = timeline.fps;
	return (
		<>
			{(timeline.graphics ?? []).map((g) => {
				if (g.type === 'ProgressBar') return <Progress key={g.id} g={g} brand={brand} />;
				const C = REGISTRY[g.type];
				if (!C) return null;
				const from = Math.round(g.start * fps);
				const dur = Math.round((g.end - g.start) * fps);
				if (dur <= 0) return null;
				return (
					<Sequence key={g.id} from={from} durationInFrames={dur} name={`${g.type} #${g.id}`} layout="none">
						<div style={{position: 'absolute', inset: 0}}>
							<C props={withDefaults(g)} brand={brand} frames={dur} />
						</div>
					</Sequence>
				);
			})}
		</>
	);
};

const Progress: React.FC<{g: Graphic; brand: Brand}> = ({g, brand}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return <ProgressBar props={withDefaults(g)} brand={brand} frames={durationInFrames} globalFrame={frame} total={durationInFrames} />;
};
