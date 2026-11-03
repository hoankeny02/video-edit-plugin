import {Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Brand, Graphic, Timeline} from '../types';
import {LineCallout, ZoomText} from './Assets';
import {BulletList, Compare, CounterNumber} from './Data';
import {BrandIcon, MarkBox, SectionTitle, Sticker} from './Extras';
import {isVideoFx, withDefaults} from './defaults';
import {Arrow, CTA, Flash, ProgressBar} from './Misc';
import {BigStat, BrandBoard, PillStack} from './Pills';
import {SplitScreen, Spotlight} from './Stage';
import {KeywordBadge, LowerThird, QuoteCard, TitlePop} from './Text';
import {EyeBlink, FilmBurn, FilmRoll, GlitchCut, HandSlide, IrisWipe, LightLeak, PixelDissolve, PolyBurst, SlashWipe, SwirlSpin, WhipPan} from './Transitions';
import type {GfxProps, VideoFxProps} from './shared';

// Thêm component mới: viết component + khai báo trong catalog.json + đăng ký ở đây.
// Lớp phủ (vẽ trên video, xuất được thành lớp overlay trong suốt):
const REGISTRY: Record<string, React.FC<GfxProps & {uid?: string}>> = {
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
	LineCallout,
	BrandIcon,
	MarkBox,
	SectionTitle,
	Sticker,
	PillStack,
	BigStat,
	BrandBoard,
	ZoomPunch: ZoomText, // chữ khoá (nếu có); phần phóng video nằm trong VideoTrack
};

// Lớp video ("layer": "video" trong catalog): nhận chính video người nói để biến đổi — xem VideoStage
const VIDEO_FX: Record<string, React.FC<VideoFxProps>> = {
	WhipPan,
	GlitchCut,
	LightLeak,
	IrisWipe,
	PixelDissolve,
	FilmBurn,
	PolyBurst,
	EyeBlink,
	FilmRoll,
	HandSlide,
	SwirlSpin,
	SlashWipe,
	Spotlight,
	SplitScreen,
};

export {withDefaults};

export const activeGraphics = (timeline: Timeline, t: number) =>
	(timeline.graphics ?? []).filter((g) => t >= g.start && t < g.end);

// Bọc video người nói bằng các hiệu ứng lớp video đang chạy (lồng nhau theo thứ tự trong timeline)
export const VideoStage: React.FC<{timeline: Timeline; brand: Brand; children: React.ReactNode}> = ({timeline, brand, children}) => {
	const frame = useCurrentFrame();
	const fps = timeline.fps;
	let node = children;
	for (const g of timeline.graphics ?? []) {
		const C = VIDEO_FX[g.type];
		if (!C || !isVideoFx(g.type)) continue;
		const from = Math.round(g.start * fps);
		const dur = Math.round((g.end - g.start) * fps);
		if (frame < from || frame >= from + dur) continue;
		node = <C key={g.id} props={withDefaults(g)} brand={brand} frames={dur} frame={frame - from} video={node} uid={String(g.id)} />;
	}
	return <>{node}</>;
};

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
							<C props={withDefaults(g)} brand={brand} frames={dur} uid={String(g.id)} />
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
