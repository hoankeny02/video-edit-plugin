// Kiểu dữ liệu + các phép đổi trên timeline thô (bản 2) — editor chỉ sửa timeline thô,
// server tính lại (neo theo từ → giây, theme, ẩn) qua /api/resolve.
import type {Brand, Timeline} from '../src/types';

export type Kind = 'graphics' | 'broll' | 'sounds';
export type RawItem = {
	id: number;
	type?: string;
	file?: string;
	word_from?: number;
	word_to?: number;
	at?: 'start' | 'end';
	offset?: number;
	duration?: number;
	max_duration?: number;
	start?: number;
	end?: number;
	props?: Record<string, unknown>;
	track?: string;
	by?: 'ai' | 'tay';
	edited?: boolean;
	locked?: boolean;
	variants?: {label: string; type: string; props: Record<string, unknown>}[];
	variant?: number;
	mo_ta?: string;
	hideCaptions?: boolean;
	sfx?: string | null;
	[k: string]: unknown;
};
export type RawTimeline = Timeline & {
	rev: number;
	graphics?: RawItem[];
	broll?: RawItem[];
	sounds?: RawItem[];
	theme?: {palette?: string | null; colors?: Record<string, string>};
	editor?: {speed?: number; speeds?: Range[]; zooms?: Range[]; cuts?: State['cuts']; tracks?: string[]; hidden?: string[]; renders?: {file: string; rev: number; at: string}[]; saved_at?: string};
	captions?: Timeline['captions'] & {fixes?: Record<string, string>; locked?: boolean; pages?: {start: number; end: number; lines: {i: number; w: string; start: number; end: number}[][]}[]};
};
export type Resolved = {timeline: Timeline; brand: Brand};
export type PropSpec = {type: string; default?: unknown; values?: string[]; mo_ta?: string; required?: boolean};
export type CatalogEntry = {mo_ta: string; duration: number; hideCaptions?: boolean; props: Record<string, PropSpec>; vi_du_props?: Record<string, unknown>};
export type Catalog = Record<string, CatalogEntry>;
export type BrandInfo = {name: string; colors: Record<string, string>; palettes: Record<string, {ten: string; colors: Record<string, string>}>};
export type State = {
	project: string;
	ten: string;
	timeline: RawTimeline;
	resolved: Resolved;
	catalog: Catalog;
	brand: BrandInfo;
	history: {rev: number; saved_at?: string; file: string}[];
	renders: {file: string; at: string; mb: number}[];
	cuts: {id: number; start: number; end: number; reason?: string; text?: string; apply?: boolean; by?: string}[];
	transcript: {i: number; w: string; start: number; end: number}[];
	captions_brand: Record<string, unknown>;
	mau: Mau[];
	plan_extra: {speed?: number; speeds?: Range[]; zooms?: Range[]};
};
export type Range = {start: number; end: number; rate?: number; scale?: number; x?: number; y?: number; mode?: string};
export type Mau = {id: number; ten: string; type: string; props: Record<string, unknown>; duration?: number; hideCaptions?: boolean; track?: string; at?: string};
export type Sel = {kind: Kind | 'caption' | 'scene' | 'clip'; id: number} | null;

export const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
export const r3 = (x: number) => Math.round(x * 1000) / 1000;
export const hidKey = (kind: string, id: number) => `${kind}:${id}`;

export const fmt = (t: number) => {
	const m = Math.floor(t / 60);
	const s = t - m * 60;
	return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
};

// Từ cuối cùng bắt đầu trước (hoặc đúng) giây t
const wordAt = (tl: RawTimeline, t: number) => {
	const ws = tl.words;
	let best = ws[0];
	for (const w of ws) {
		if (w.start <= t + 1e-3) best = w;
		else break;
	}
	return best;
};
// Từ có điểm kết thúc gần giây t nhất (sau mốc bắt đầu)
const wordEndNear = (tl: RawTimeline, t: number, after: number) => {
	let best = null as null | (typeof tl.words)[number];
	for (const w of tl.words) {
		if (w.end <= after) continue;
		if (!best || Math.abs(w.end - t) < Math.abs(best.end - t)) best = w;
	}
	return best;
};

export const items = (tl: RawTimeline, kind: Kind): RawItem[] => ((tl as unknown as Record<string, RawItem[]>)[kind] ??= []);
export const findItem = (tl: RawTimeline, kind: Kind, id: number) => items(tl, kind).find((x) => x.id === id);

export const touch = (it: RawItem) => {
	it.edited = true;
	it.by = 'tay';
	if (it.variants && it.variant !== undefined && it.variants[it.variant]) {
		it.variants[it.variant] = {...it.variants[it.variant], type: String(it.type), props: clone(it.props ?? {})};
	}
};

// Kéo cả phần tử sang giây mới — vẫn NEO THEO TỪ (word_from + offset), giữ nguyên độ dài
export const moveTo = (tl: RawTimeline, kind: Kind, it: RawItem, newStart: number, curStart: number, curEnd: number) => {
	newStart = Math.max(0, Math.min(newStart, tl.duration - 0.2));
	const d = curEnd - curStart;
	if (kind === 'sounds') {
		const w = wordAt(tl, newStart);
		it.word_from = w.i;
		it.offset = r3(newStart - w.start);
		touch(it);
		return;
	}
	if (it.at === 'start') {
		it.offset = r3(newStart);
	} else if (it.at === 'end') {
		delete it.at;
	}
	if (it.at !== 'start') {
		const w = wordAt(tl, newStart);
		it.word_from = w.i;
		it.offset = r3(newStart - w.start);
	}
	if (it.word_to !== undefined || kind === 'broll') {
		const pad = kind === 'graphics' ? 0.15 : 0;
		const z = wordEndNear(tl, newStart + d - pad, newStart);
		if (z) it.word_to = z.i;
	} else {
		it.duration = r3(d);
	}
	touch(it);
};

// Kéo mép phải: đổi điểm kết thúc
export const resizeTo = (tl: RawTimeline, kind: Kind, it: RawItem, start: number, newEnd: number) => {
	newEnd = Math.max(start + 0.3, Math.min(newEnd, tl.duration));
	if (kind === 'broll') {
		const z = wordEndNear(tl, newEnd, start);
		if (z) it.word_to = z.i;
		it.max_duration = r3(newEnd - start + 0.05);
		if (typeof it.start === 'number') it.end = r3((it.start as number) + newEnd - start + 0.05);
	} else if (it.word_to !== undefined) {
		const z = wordEndNear(tl, newEnd - 0.15, start);
		if (z) it.word_to = z.i;
	} else {
		it.duration = r3(newEnd - start);
	}
	touch(it);
};

export const nextId = (tl: RawTimeline, kind: Kind) => Math.max(0, ...items(tl, kind).map((x) => x.id)) + 1;

export const addText = (tl: RawTimeline, cat: Catalog, t: number, type = 'KeywordBadge') => {
	const spec = cat[type];
	const w = wordAt(tl, t);
	const it: RawItem = {
		id: nextId(tl, 'graphics'),
		type,
		word_from: w.i,
		offset: r3(t - w.start),
		duration: spec?.duration ?? 2,
		props: {...(spec?.vi_du_props ?? {}), text: 'Chữ mới'},
		track: 'chu',
		by: 'tay',
		edited: true,
		locked: false,
		mo_ta: 'thêm tay trong editor',
	};
	items(tl, 'graphics').push(it);
	return it;
};

export const fixWord = (tl: RawTimeline, i: number, text: string) => {
	const caps = (tl.captions ??= {} as never);
	caps.fixes = {...(caps.fixes ?? {}), [String(i)]: text};
	for (const pg of caps.pages ?? []) for (const line of pg.lines) for (const w of line) if (w.i === i) w.w = text;
};

export const itemLabel = (it: RawItem, kind: Kind) => {
	if (kind === 'broll') return `B-roll · ${String(it.file ?? '').split('/').pop()}`;
	const p = it.props ?? {};
	const txt = (p.text ?? p.title ?? (Array.isArray(p.items) ? (p.items as string[]).join(' · ') : '') ?? '') as string;
	return `${it.type}${txt ? ' · ' + String(txt).replace(/\n/g, ' ') : ''}`;
};

// Cỡ: loại có thông số "size" (cỡ chữ) → đổi chính size (sắc nét, nền cả khung không bị co theo);
// loại khác → props._scale (lớp bọc phóng to/thu nhỏ). Trả về % so với cỡ gốc.
export const sizePct = (it: RawItem, cat: Catalog) => {
	const spec = cat[String(it.type)];
	const p = it.props ?? {};
	const base = spec?.props.size ? Number(spec.props.size.default ?? 100) : 0;
	const viaSize = base ? (Number(p.size ?? base) / base) : 1;
	return viaSize * Number(p._scale ?? 1) * 100;
};
export const setSizePct = (it: RawItem, cat: Catalog, pct: number) => {
	const spec = cat[String(it.type)];
	const p = {...(it.props ?? {})};
	const base = spec?.props.size ? Number(spec.props.size.default ?? 100) : 0;
	if (base) {
		p.size = Math.max(8, Math.round((base * pct) / 100));
		delete p._scale;
	} else {
		const s = r3(pct / 100);
		if (Math.abs(s - 1) < 0.01) delete p._scale;
		else p._scale = s;
	}
	it.props = p;
};

export type KhoItem = {file: string; name: string; kind: 'video' | 'image' | 'audio'; dur: number; cam: boolean};
export type Kho = Record<'broll-du-an' | 'broll-brand' | 'sfx-brand' | 'sfx-du-an' | 'nhac-brand' | 'nhac-du-an', KhoItem[]>;

// Chèn B-roll ở giây t — neo theo từ đang nói, dài tối đa 3s (ảnh) hoặc độ dài clip
export const addBroll = (tl: RawTimeline, k: KhoItem, t: number) => {
	const w = wordAt(tl, t);
	const len = Math.min(k.kind === 'image' || !k.dur ? 3 : k.dur, 4);
	const z = wordEndNear(tl, t + len, t) ?? w;
	const it: RawItem = {
		id: nextId(tl, 'broll'),
		file: k.file,
		type: k.kind === 'image' ? 'image' : 'video',
		mode: 'full',
		sentence: 0,
		word_from: w.i,
		word_to: z.i,
		offset: r3(t - w.start),
		max_duration: r3(len),
		clip_start: 0,
		start: 0,
		end: r3(k.kind === 'image' || !k.dur ? 99 : k.dur),
		track: 'broll',
		by: 'tay',
		edited: true,
		locked: false,
		mo_ta: 'thêm tay trong editor',
	};
	items(tl, 'broll').push(it);
	return it;
};

// Chèn tiếng hiệu ứng đứng riêng ở giây t
export const addSound = (tl: RawTimeline, k: KhoItem, t: number) => {
	const w = wordAt(tl, t);
	const it: RawItem = {id: nextId(tl, 'sounds'), file: k.file, word_from: w.i, offset: r3(t - w.start), volume: 0.5, max: 6, by: 'tay', edited: true, locked: false};
	items(tl, 'sounds').push(it);
	return it;
};
