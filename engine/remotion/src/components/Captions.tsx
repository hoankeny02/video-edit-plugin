import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {activeGraphics} from '../graphics';
import type {Brand, CaptionPage, Timeline, Word} from '../types';

// Phụ đề động: hiện theo "trang" (1–2 dòng), nhấn từ đang nói theo brand.captions.style
export const Captions: React.FC<{timeline: Timeline; brand: Brand}> = ({timeline, brand}) => {
	const frame = useCurrentFrame();
	const {fps, height} = useVideoConfig();
	const t = frame / fps;
	const pages = timeline.captions?.pages ?? [];
	const page = pages.find((p) => t >= p.start && t < p.end);
	if (!page) return null;
	if (activeGraphics(timeline, t).some((g) => g.hideCaptions)) return null;
	const c = brand.captions;
	const pageFrame = frame - Math.round(page.start * fps);
	const keys = new Set(timeline.captions?.keys ?? []);

	let scale = 1;
	let opacity = 1;
	if (c.animation === 'pop') {
		scale = interpolate(spring({frame: pageFrame, fps, config: {damping: 14, stiffness: 220}}), [0, 1], [0.82, 1]);
	}
	if (c.animation === 'fade' || c.animation === 'pop') {
		opacity = interpolate(pageFrame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
	}

	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: height * c.y,
				transform: `translateY(-50%) scale(${scale})`,
				opacity,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: c.fontSize * 0.12,
				fontFamily: `"${brand.font.family}", "Be Vietnam Pro", sans-serif`,
				fontWeight: brand.font.weight,
				fontSize: c.fontSize,
				lineHeight: 1.15,
				textAlign: 'center',
			}}
		>
			{page.lines.map((line, li) => (
				<div key={li} style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: c.fontSize * 0.36}}>
					{line.map((w) => (
						<CaptionWord key={w.i} word={w} t={t} page={page} brand={brand} isKey={keys.has(w.i)} />
					))}
				</div>
			))}
		</div>
	);
};

// isKey: từ khoá người dùng tô trong editor (timeline.captions.keys) — luôn nổi màu nhấn, kể cả khi chưa nói tới
const CaptionWord: React.FC<{word: Word; t: number; page: CaptionPage; brand: Brand; isKey?: boolean}> = ({word, t, page, brand, isKey}) => {
	const c = brand.captions;
	const all = page.lines.flat();
	// Từ đang nói = từ cuối cùng đã bắt đầu (giữ nhấn trong lúc ngừng ngắn giữa 2 từ)
	const active = all.filter((w) => w.start <= t).pop();
	const isActive = active?.i === word.i;
	const spoken = word.start <= t;
	const text = c.uppercase ? word.w.toLocaleUpperCase('vi') : word.w;

	let color = c.textColor;
	let background = 'transparent';
	if (c.style === 'highlight-box' && isActive) {
		background = c.highlightColor;
		color = c.highlightTextColor;
	}
	if (c.style === 'highlight-color' && isActive) color = c.highlightColor;
	if (c.style === 'karaoke' && spoken) color = c.highlightColor;
	if (isKey && background === 'transparent') {
		background = c.highlightColor;
		color = c.highlightTextColor;
	}

	const boxed = background !== 'transparent';
	return (
		<span
			style={{
				color,
				background,
				borderRadius: c.fontSize * 0.18,
				padding: `0 ${c.fontSize * 0.14}px`,
				margin: `0 ${-c.fontSize * 0.14}px`,
				WebkitTextStroke: boxed ? undefined : `${c.strokeWidth}px ${c.strokeColor}`,
				paintOrder: 'stroke fill',
				textShadow: c.shadow && !boxed ? '0 6px 18px rgba(0,0,0,0.55)' : undefined,
				transform: isActive ? 'scale(1.06)' : undefined,
				display: 'inline-block',
			}}
		>
			{text}
		</span>
	);
};
