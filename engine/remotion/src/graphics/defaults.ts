import type {Graphic} from '../types';
import catalog from './catalog.json';

type Catalog = Record<string, {layer?: string; props: Record<string, {default?: unknown}>}>;

export const withDefaults = (g: Graphic): Record<string, any> => {
	const spec = (catalog as Catalog)[g.type]?.props ?? {};
	const out: Record<string, any> = {};
	for (const [k, v] of Object.entries(spec)) if (v.default !== undefined) out[k] = v.default;
	return {...out, ...g.props};
};

// Đồ hoạ "layer": "video" trong catalog: biến đổi chính video người nói (vẽ trong lớp video, không phải lớp phủ)
export const isVideoFx = (type: string) => (catalog as Catalog)[type]?.layer === 'video';

// Chuyển cảnh: ở điểm cắt (giữa hiệu ứng; IrisWipe là cuối) video "cắt sang cận" — phóng thêm props.punch
// trong props.punchHold giây rồi trả về khung cũ ngay (như cắt về cảnh rộng). punch = 0 thì không phóng.
export const TRANSITIONS = ['WhipPan', 'GlitchCut', 'LightLeak', 'IrisWipe', 'PixelDissolve', 'FilmBurn',
	'PolyBurst', 'EyeBlink', 'FilmRoll', 'HandSlide', 'SwirlSpin', 'SlashWipe'];

export const cutPoint = (g: Graphic) => (g.type === 'IrisWipe' ? g.end : (g.start + g.end) / 2);
