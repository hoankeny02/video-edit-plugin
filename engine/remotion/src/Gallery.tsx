import {AbsoluteFill} from 'remotion';
import {GraphicsLayer} from './graphics';
import type {Brand, Timeline} from './types';

// Khung trưng bày 1 component trên nền mẫu (dùng cho va gfx-gallery)
export const Gallery: React.FC<{type: string; props: Record<string, unknown>; brand: Brand}> = ({type, props, brand}) => {
	const timeline = {
		fps: 30,
		graphics: [{id: 1, type, start: 0, end: 3, props}],
	} as unknown as Timeline;
	return (
		<AbsoluteFill style={{background: `linear-gradient(160deg, ${brand.colors.secondary} 0%, #3a4a5a 55%, #8a6a50 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: '70%', textAlign: 'center', fontSize: 64, color: 'rgba(255,255,255,0.35)', fontFamily: 'Be Vietnam Pro', fontWeight: 800}}>
				(video người nói ở đây)
			</div>
			<GraphicsLayer timeline={timeline} brand={brand} />
			<div style={{position: 'absolute', left: 40, top: 40, padding: '8px 22px', background: '#000a', color: '#fff', borderRadius: 12, fontSize: 44, fontFamily: 'monospace'}}>{type}</div>
		</AbsoluteFill>
	);
};
