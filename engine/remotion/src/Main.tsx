import {AbsoluteFill} from 'remotion';
import {BRollTrack} from './components/BRoll';
import {Captions} from './components/Captions';
import {Logo} from './components/Logo';
import {Music} from './components/Music';
import {SfxTrack} from './components/Sfx';
import {VideoTrack} from './components/VideoTrack';
import {useBrandFont} from './fonts';
import {GraphicsLayer, VideoStage} from './graphics';
import type {MainProps} from './types';

// Thứ tự lớp (dưới → trên): video đã cắt (+ hiệu ứng lớp video: chuyển cảnh, spotlight, chia khung) → B-roll → đồ hoạ → phụ đề → logo; nhạc nền + tiếng hiệu ứng riêng.
// layer = "full" (tất cả) | "video" | "broll" | "overlay" (đồ hoạ+phụ đề+logo) | "music" | "sfx" — dùng cho bước export.
export const Main: React.FC<MainProps> = ({timeline, brand, layer = 'full'}) => {
	useBrandFont(brand.font?.family, brand.font?.file ?? null);
	const music = timeline.music === undefined ? brand.music : timeline.music;
	const grade = timeline.color ? {...(brand.color_grade ?? {}), ...timeline.color} : brand.color_grade;
	const vig = grade?.vignette ?? 0;
	const show = (l: string) => layer === 'full' || layer === l;
	return (
		<AbsoluteFill style={{backgroundColor: layer === 'full' || layer === 'video' ? '#000' : 'transparent'}}>
			{show('video') && (
				<VideoStage timeline={timeline} brand={brand}>
					<VideoTrack timeline={timeline} zoom={brand.zoom} grade={grade} />
				</VideoStage>
			)}
			{show('video') && vig > 0 && (
				<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(0,0,0,${Math.min(0.85, vig)}) 100%)`, pointerEvents: 'none'}} />
			)}
			{show('broll') && <BRollTrack timeline={timeline} />}
			{show('overlay') && <GraphicsLayer timeline={timeline} brand={brand} />}
			{show('overlay') && brand.captions?.enabled && <Captions timeline={timeline} brand={brand} />}
			{show('overlay') && brand.logo && <Logo logo={brand.logo} />}
			{show('music') && music && <Music music={{...music, volume: music.volume * (timeline.audio?.music ?? 1)}} timeline={timeline} />}
			{show('sfx') && <SfxTrack timeline={timeline} />}
		</AbsoluteFill>
	);
};
