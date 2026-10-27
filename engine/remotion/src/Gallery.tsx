import {AbsoluteFill} from 'remotion';
import {GraphicsLayer, VideoStage} from './graphics';
import type {Brand, Timeline} from './types';

// "Video" giả cho ảnh trưng bày: nền + bóng người (plugin không chứa ảnh người thật)
const FakeSpeaker: React.FC<{brand: Brand}> = ({brand}) => (
	<AbsoluteFill style={{background: `linear-gradient(160deg, ${brand.colors.secondary} 0%, #3a4a5a 55%, #8a6a50 100%)`}}>
		<svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
			<rect x="80" y="160" width="300" height="1100" rx="20" fill="#ffffff10" />
			<rect x="760" y="260" width="240" height="900" rx="20" fill="#ffffff0c" />
			<ellipse cx="540" cy="600" rx="170" ry="210" fill="#e9c4a6" />
			<path d="M210 1920 C 210 1150, 330 940, 540 930 C 750 940, 870 1150, 870 1920 Z" fill="#1d1d28" />
			<rect x="380" y="380" width="320" height="120" rx="60" fill="#1d1d28" />
		</svg>
		<div style={{position: 'absolute', left: 0, right: 0, top: '70%', textAlign: 'center', fontSize: 56, color: 'rgba(255,255,255,0.35)', fontFamily: 'Be Vietnam Pro', fontWeight: 800}}>
			(video người nói ở đây)
		</div>
	</AbsoluteFill>
);

// Khung trưng bày 1 component trên nền mẫu (dùng cho va gfx-gallery)
export const Gallery: React.FC<{type: string; props: Record<string, unknown>; brand: Brand}> = ({type, props, brand}) => {
	const timeline = {
		fps: 30,
		graphics: [{id: 1, type, start: 0, end: 3, props}],
	} as unknown as Timeline;
	return (
		<AbsoluteFill>
			<VideoStage timeline={timeline} brand={brand}>
				<FakeSpeaker brand={brand} />
			</VideoStage>
			<GraphicsLayer timeline={timeline} brand={brand} />
			<div style={{position: 'absolute', left: 40, top: 40, padding: '8px 22px', background: '#000a', color: '#fff', borderRadius: 12, fontSize: 44, fontFamily: 'monospace'}}>{type}</div>
		</AbsoluteFill>
	);
};
