// Cảnh = một câu nói (timeline.scenes[], neo word_from–word_to). Phần tử thuộc cảnh theo thời điểm bắt đầu.
// Gợi ý bố cục dựng sẵn từ chữ của câu (không cần AI, không tốn token).
import {TYPE_VI, typeVi} from './labels';
import type {Catalog, Kind, RawItem, RawTimeline} from './model';
import {clone, items, nextId, r3} from './model';
import type {Graphic, Timeline} from '../src/types';

export type SceneVariant = {label: string; layout: string; ai?: boolean; graphics: RawItem[]; broll: RawItem[]};
export type Scene = {
	id: number;
	word_from: number;
	word_to: number;
	layout?: string | null;
	note?: string;
	ai_request?: string;
	ai_layout?: boolean;
	variants?: SceneVariant[];
};
export type SceneR = Scene & {start: number; end: number; text: string; idx: number};

export const scenesOf = (tl: RawTimeline): Scene[] => ((tl as unknown as {scenes?: Scene[]}).scenes ??= []);

// Mốc giây của từng cảnh trên video đã cắt (từ neo bị cắt → lấy từ gần nhất còn lại)
export const sceneRanges = (tl: RawTimeline): SceneR[] => {
	const ws = tl.words;
	const at = (i: number) => ws.find((w) => w.i >= i) ?? ws[ws.length - 1];
	const list = scenesOf(tl)
		.map((s) => {
			const a = at(s.word_from);
			return {s, a};
		})
		.filter((x) => x.a && ws.some((w) => w.i >= x.s.word_from && w.i <= x.s.word_to)) // cảnh bị cắt hết lời → ẩn
		.sort((p, q) => p.a.start - q.a.start);
	return list.map(({s, a}, k) => {
		const next = list[k + 1];
		const start = k === 0 ? 0 : a.start;
		const end = next ? next.a.start : tl.duration;
		const text = ws.filter((w) => w.i >= s.word_from && w.i <= s.word_to).map((w) => w.w).join(' ');
		return {...s, start: r3(start), end: r3(end), text, idx: k};
	});
};

export const sceneAt = (sr: SceneR[], t: number) => sr.find((s) => t >= s.start && t < s.end) ?? sr[sr.length - 1];

export type Member = {kind: Kind; it: RawItem; start: number; end: number};
export const membersOf = (tl: RawTimeline, sc: SceneR, rStart: Map<string, {start: number; end: number}>): Member[] =>
	(['graphics', 'broll', 'sounds'] as Kind[]).flatMap((kind) =>
		items(tl, kind)
			.map((it) => ({kind, it, r: rStart.get(`${kind}:${it.id}`)}))
			.filter((x) => x.r && x.r.start >= sc.start - 0.01 && x.r.start < sc.end)
			.map((x) => ({kind: x.kind, it: x.it, start: x.r!.start, end: x.r!.end})),
	);

const VIDEO_FX = new Set(['WhipPan', 'GlitchCut', 'LightLeak', 'IrisWipe', 'PixelDissolve', 'FilmBurn', 'PolyBurst', 'EyeBlink', 'FilmRoll', 'HandSlide', 'SwirlSpin', 'SlashWipe', 'Flash']);

// Tên bố cục: người/AI đặt thì dùng; không thì tự đặt theo phần tử trong cảnh
export const layoutName = (sc: Scene, mem: Member[]) => {
	if (sc.layout) return sc.layout;
	const g = mem.filter((m) => m.kind === 'graphics');
	const b = mem.filter((m) => m.kind === 'broll');
	const parts: string[] = [];
	if (g.some((m) => m.it.type === 'BrandBoard')) parts.push('Bảng thương hiệu');
	if (b.length) parts.push(b.some((m) => (m.it.mode ?? 'full') === 'full') ? 'B-roll cả khung' : 'B-roll thẻ');
	const main = g.find((m) => m.it.type !== 'BrandBoard' && !VIDEO_FX.has(String(m.it.type)) && m.it.type !== 'ZoomPunch');
	if (main) parts.push(typeVi(main.it.type));
	if (g.some((m) => VIDEO_FX.has(String(m.it.type)))) parts.push('Chuyển cảnh');
	if (!parts.length && g.some((m) => m.it.type === 'ZoomPunch')) parts.push('Zoom nhấn');
	return parts.length ? parts.slice(0, 2).join(' + ') : 'Chỉ phụ đề';
};

export const layoutColor = (name: string) =>
	name === 'Chỉ phụ đề' ? 'sc-plain' : /B-roll/.test(name) ? 'sc-broll' : /Bảng|Chuyển/.test(name) ? 'sc-gfx' : 'sc-chu';

// ---- gợi ý bố cục từ chữ của câu ----
const FILLER = new Set(
	'thì là mà cái nó những các một này kia đó đấy ạ à ừ ờ nhé nha nhỉ thế vậy rồi cũng đã sẽ đang được bị cho với của và hay hoặc nhưng nên mình mọi người chúng ta tôi bạn em anh chị có không phải rất lắm thật luôn ra vào lên xuống đi tức nghĩa bây giờ gì để nào sao khi trong thì vẫn cứ lại chỉ từ tới đến bao nhiêu đâu ấy'.split(
		' ',
	),
);
const clean = (w: string) => w.replace(/[.,!?…:;"“”()]/g, '');
const NUM_RE = /\d[\d.,]*\s*(%|triệu|tỷ|nghìn|ngàn|k|đơn|người|năm|tháng|ngày|lần|x|học viên|khách)?/i;

// Cụm từ khoá của câu: có số → cụm quanh con số (vd "mục tiêu 500 triệu"); không → các từ nội dung CUỐI câu
// (câu tiếng Việt thường đặt ý chính ở cuối).
export const keyPhrase = (text: string, max = 4) => {
	const ws = text.split(/\s+/).map(clean).filter(Boolean);
	const m = text.match(NUM_RE);
	const number = m ? m[0].trim() : '';
	const content = ws.filter((w) => !FILLER.has(w.toLowerCase()));
	if (number) {
		const k = ws.findIndex((w) => /\d/.test(w));
		const before = ws.slice(0, k).filter((w) => !FILLER.has(w.toLowerCase())).slice(-2);
		return {phrase: [...before, number].join(' '), number, words: content};
	}
	const pick = (content.length >= 2 ? content : ws).slice(-max);
	return {phrase: pick.join(' '), number, words: content};
};

const twoLines = (s: string) => {
	const w = s.split(' ');
	if (w.length < 4) return s;
	const h = Math.ceil(w.length / 2);
	return w.slice(0, h).join(' ') + '\n' + w.slice(h).join(' ');
};

const mk = (cat: Catalog, type: string, props: Record<string, unknown>, sc: Scene, duration?: number): RawItem => ({
	id: 0,
	type,
	word_from: sc.word_from,
	offset: 0.1,
	...(duration ? {duration} : {word_to: sc.word_to}),
	props: {...(cat[type]?.vi_du_props ?? {}), ...props},
	track: ['TitlePop', 'KeywordBadge', 'BigStat', 'SectionTitle', 'PillStack', 'LowerThird'].includes(type) ? 'chu' : 'graphic',
	by: 'tay',
	edited: true,
	locked: false,
	mo_ta: `bố cục gợi ý: ${TYPE_VI[type] ?? type}`,
});

export const suggestions = (sc: SceneR, cat: Catalog): SceneVariant[] => {
	const {phrase, number, words} = keyPhrase(sc.text);
	const out: SceneVariant[] = [];
	const v = (label: string, graphics: RawItem[]) => out.push({label, layout: label, graphics, broll: []});
	if (number && cat.BigStat) v('Số to', [mk(cat, 'BigStat', {text: number, sub: phrase.replace(number, '').trim(), x: 0.06, y: 0.22, align: 'left'}, sc)]);
	if (cat.TitlePop) v('Tiêu đề bật', [mk(cat, 'TitlePop', {text: twoLines(phrase), highlight: words.slice(-2), y: 0.3}, sc, 2.5)]);
	if (cat.KeywordBadge) v('Nhãn nhấn', [mk(cat, 'KeywordBadge', {text: keyPhrase(sc.text, 3).phrase.toUpperCase(), y: 0.24}, sc)]);
	if (cat.PillStack && words.length >= 6) {
		const chunks = [words.slice(0, 2), words.slice(2, 4), words.slice(4, 6)].map((c) => c.join(' '));
		v('Nhãn cộng dồn', [mk(cat, 'PillStack', {items: chunks, at: [], x: 0.06, y: 0.14}, sc)]);
	}
	if (cat.SectionTitle && !number) v('Tiêu đề cảnh', [mk(cat, 'SectionTitle', {big: keyPhrase(sc.text, 3).phrase.toUpperCase(), sub: ''}, sc, 2.5)]);
	v('Chỉ phụ đề', []);
	return out;
};

// Áp một bố cục cho cảnh: cất bố cục đang dùng vào scene.variants ("Bản trước") rồi thay bằng bố cục mới
export const applyLayout = (tl: RawTimeline, sc: SceneR, mem: Member[], v: SceneVariant) => {
	const scene = scenesOf(tl).find((s) => s.id === sc.id)!;
	const cur = mem.filter((m) => m.kind !== 'sounds' && !m.it.locked);
	const curName = layoutName(scene, mem);
	const vs = (scene.variants ??= []);
	if (cur.length && !vs.some((x) => x.label === 'Bản trước' && JSON.stringify(x.graphics) === JSON.stringify(cur.filter((m) => m.kind === 'graphics').map((m) => m.it)))) {
		const prev = vs.findIndex((x) => x.label === 'Bản trước');
		const snap: SceneVariant = {label: 'Bản trước', layout: curName, graphics: clone(cur.filter((m) => m.kind === 'graphics').map((m) => m.it)), broll: clone(cur.filter((m) => m.kind === 'broll').map((m) => m.it))};
		if (prev >= 0) vs[prev] = snap;
		else vs.unshift(snap);
	}
	for (const m of cur) {
		const arr = items(tl, m.kind);
		arr.splice(arr.indexOf(arr.find((x) => x.id === m.it.id)!), 1);
	}
	for (const g of v.graphics) items(tl, 'graphics').push({...clone(g), id: nextId(tl, 'graphics'), edited: true, by: v.ai ? 'ai' : 'tay'});
	for (const b of v.broll) items(tl, 'broll').push({...clone(b), id: nextId(tl, 'broll'), edited: true});
	scene.layout = v.layout === 'Chỉ phụ đề' && !v.graphics.length ? 'Chỉ phụ đề' : v.layout;
};

// ---- dựng bản xem trước (Thumbnail) cho một phương án mà không cần hỏi server ----
const localGraphic = (tl: RawTimeline, it: RawItem, cat: Catalog, id: number, sc: SceneR): Graphic => {
	const w = tl.words.find((x) => x.i >= (it.word_from ?? sc.word_from));
	const start = Math.max(0, (w?.start ?? sc.start) + Number(it.offset ?? 0));
	const z = it.word_to !== undefined ? tl.words.filter((x) => x.i <= it.word_to!).pop() : undefined;
	const end = Math.min(tl.duration, z ? z.end + 0.15 : start + Number(it.duration ?? cat[String(it.type)]?.duration ?? 2.5));
	return {id, type: String(it.type), start, end: Math.max(end, start + 0.3), props: (it.props ?? {}) as Record<string, unknown>, hideCaptions: Boolean(it.hideCaptions ?? cat[String(it.type)]?.hideCaptions)};
};

export const previewTimeline = (tl: RawTimeline, rt: Timeline, sc: SceneR, mem: Member[], v: SceneVariant | null, cat: Catalog): Timeline => {
	if (!v) return rt;
	const gone = new Set(mem.filter((m) => !m.it.locked).map((m) => `${m.kind}:${m.it.id}`));
	const graphics = (rt.graphics ?? []).filter((g) => !gone.has(`graphics:${g.id}`)).concat(v.graphics.map((g, k) => localGraphic(tl, g, cat, 900000 + k, sc)));
	const broll = (rt.broll ?? []).filter((b) => !gone.has(`broll:${b.id}`));
	return {...rt, graphics, broll};
};

export const previewFrame = (sc: SceneR, fps: number, v: SceneVariant | null, tl: RawTimeline, mem?: Member[]) => {
	const span = sc.end - sc.start;
	let t = sc.start + Math.min(1.4, span * 0.5);
	const g = mem?.filter((m) => m.kind !== 'sounds').sort((a, b) => a.start - b.start)[0];
	if (!v && g) t = Math.min(g.end - 0.1, g.start + 1.0);
	if (v?.graphics[0]) {
		const w = tl.words.find((x) => x.i >= (v.graphics[0].word_from ?? sc.word_from));
		if (w) t = Math.min(sc.end - 0.05, w.start + Number(v.graphics[0].offset ?? 0) + 1.0);
	}
	return Math.max(0, Math.round(t * fps));
};
