import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player, type PlayerRef} from '@remotion/player';
import {Main} from '../src/Main';
import {typeVi} from './labels';
import type {Kind, RawItem, RawTimeline, Resolved, Sel, State} from './model';
import {addBroll, addSound, addText, clone, findItem, fmt, items, moveTo, r3, resizeTo, setSizePct, sizePct, touch} from './model';
import type {Kho, KhoItem} from './model';
import {KHO_MIME, KhoPanel, uploadFiles} from './Kho';
import {Overlay} from './Overlay';
import {CaptionPanel, PropsPanel, ScenePanel, SoundPanel} from './Props';
import {applyLayout, layoutColor, layoutName, membersOf, sceneAt, sceneRanges, scenesOf} from './scenes';
import type {SceneR, SceneVariant} from './scenes';
import {ColorModal, Storyboard} from './Storyboard';
import {AudioPanel, CaptionStylePanel, ColorPanel} from './Look';
import {TranscriptPanel, addCut, keepRange} from './Transcript';
import type {Mau} from './model';
import {ClipPanel} from './Props';
import type {Cut} from './Transcript';
import {TimelineView} from './Timeline';
import {Icon} from './icons';
import './styles.css';

const api = async (path: string, body?: unknown) => {
	const r = await fetch(path, body === undefined ? undefined : {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
	const j = await r.json();
	if (!r.ok) throw Object.assign(new Error(j.error ?? r.statusText), {data: j, status: r.status});
	return j;
};

type Filter = 'tai-day' | 'tat-ca' | 'da-chinh';
const DRAFT = (p: string) => `editor-rbl-nhap:${p}`;

const label = (it: RawItem, kind: Kind) => {
	if (kind === 'broll' || kind === 'sounds') return String(it.file ?? '').split('/').pop() ?? '';
	const p = it.props ?? {};
	const txt = (p.text ?? p.title ?? p.headline ?? p.quote ?? (Array.isArray(p.items) ? (p.items as string[]).join(' · ') : '')) as string;
	return txt ? String(txt).replace(/\n/g, ' ') : typeVi(it.type);
};

const App: React.FC<{init: State}> = ({init}) => {
	const [tl, setTlRaw] = useState<RawTimeline>(() => ({...init.timeline, editor: {...(init.timeline.editor ?? {}), cuts: init.timeline.editor?.cuts ?? init.cuts, speed: init.timeline.editor?.speed ?? init.plan_extra?.speed ?? 1, speeds: init.timeline.editor?.speeds ?? init.plan_extra?.speeds ?? [], zooms: init.timeline.editor?.zooms ?? init.plan_extra?.zooms ?? []}}));
	const [resolved, setResolved] = useState<Resolved>(init.resolved);
	const [history, setHistory] = useState(init.history);
	const [renders, setRenders] = useState(init.renders);
	const [dirty, setDirty] = useState(false);
	const [sel, setSelRaw] = useState<Sel>(null);
	const [time, setTime] = useState(0);
	const [playing, setPlaying] = useState(false);
	const [pps, setPps] = useState(40);
	const [filter, setFilter] = useState<Filter>('tat-ca');
	const [q, setQ] = useState('');
	const [safe, setSafe] = useState(false);
	const [colorOpen, setColorOpen] = useState(false);
	const [sbOpen, setSbOpen] = useState<null | {start: number | null}>(null);
	const [openScenes, setOpenScenes] = useState<Set<number>>(new Set());
	const [banner, setBanner] = useState<string>(String((init.timeline.editor as Record<string, unknown> | undefined)?.banner ?? ''));
	const [job, setJob] = useState<null | {status: string; file: string; log: string; sec?: number; kind?: string; buoc?: string; drive?: boolean}>(null);
	const [bgOpen, setBgOpen] = useState(false);
	const [bgNguoi, setBgNguoi] = useState('');
	const [bgGopY, setBgGopY] = useState('');
	const [proxy, setProxy] = useState<{status: string; pct?: number; moi?: boolean}>({status: 'chua'});
	const [busy, setBusy] = useState('');
	const [split, setSplit] = useState(270);
	const [leftTab, setLeftTab] = useState<'thanh-phan' | 'kho' | 'loi-thoai'>('thanh-phan');
	const [kho, setKho] = useState<Kho>({'broll-du-an': [], 'broll-brand': [], 'sfx-brand': [], 'sfx-du-an': [], 'nhac-brand': [], 'nhac-du-an': []});
	const [rightTab, setRightTab] = useState<'chinh' | 'am-thanh' | 'mau' | 'phu-de'>('chinh');
	const [multi, setMulti] = useState<string[]>([]);
	const setSel = (v: Sel) => {
		setSelRaw(v);
		setMulti([]);
		if (v) setRightTab('chinh');
	};
	// Shift+bấm: thêm/bớt phần tử vào nhóm chọn (chữ, đồ hoạ, B-roll, tiếng)
	const pick = (v: Sel, shift?: boolean) => {
		if (!shift || !v || !['graphics', 'broll', 'sounds'].includes(v.kind)) return setSel(v);
		const k = `${v.kind}:${v.id}`;
		const base = multi.length ? multi : sel && ['graphics', 'broll', 'sounds'].includes(sel.kind) ? [`${sel.kind}:${sel.id}`] : [];
		const next = base.includes(k) ? base.filter((x) => x !== k) : [...base, k];
		setMulti(next);
		setSelRaw(next.length === 1 ? {kind: next[0].split(':')[0] as Kind, id: Number(next[0].split(':')[1])} : null);
		setRightTab('chinh');
	};
	const [compare, setCompare] = useState(false);
	const [scope, setScope] = useState<'du-an' | 'brand'>('du-an');
	const loadKho = useCallback(async () => setKho(await api('/api/kho')), []);
	useEffect(() => {
		loadKho();
		// thả file ra ngoài vùng nhận → không để trình duyệt mở file đó (mất trang)
		const stop = (e: DragEvent) => {
			if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
		};
		window.addEventListener('dragover', stop);
		window.addEventListener('drop', stop);
		return () => {
			window.removeEventListener('dragover', stop);
			window.removeEventListener('drop', stop);
		};
	}, [loadKho]);
	const undo = useRef<string[]>([]);
	const redo = useRef<string[]>([]);
	const player = useRef<PlayerRef>(null);
	const stage = useRef<HTMLDivElement>(null);
	const frame = useRef<HTMLDivElement>(null);
	const fps = init.timeline.fps;
	const cat = init.catalog;

	// ---- bản nháp chưa lưu (trong trình duyệt) ----
	useEffect(() => {
		try {
			const d = JSON.parse(localStorage.getItem(DRAFT(init.project)) ?? 'null');
			if (d && d.rev === init.timeline.rev && d.at) {
				setBanner(`Có bản nháp chưa lưu (${new Date(d.at).toLocaleString('vi-VN')}). `);
				(window as unknown as {__draft: RawTimeline}).__draft = d.timeline;
			}
		} catch {
			/* không có localStorage */
		}
	}, [init.project, init.timeline.rev]);

	// ---- tính lại bản xem trước (server đổi neo theo từ → giây, áp màu) ----
	const resolveTimer = useRef<number>();
	const scheduleResolve = useCallback((t: RawTimeline) => {
		window.clearTimeout(resolveTimer.current);
		resolveTimer.current = window.setTimeout(async () => {
			try {
				setResolved(await api('/api/resolve', {timeline: t}));
			} catch (e) {
				setBusy('Lỗi tính bản xem trước: ' + (e as Error).message);
			}
		}, 100);
	}, []);

	const setTl = useCallback(
		(next: RawTimeline, pushUndo = true) => {
			if (pushUndo) {
				undo.current.push(JSON.stringify(tl));
				if (undo.current.length > 200) undo.current.shift();
				redo.current = [];
			}
			setTlRaw(next);
			setDirty(true);
			scheduleResolve(next);
			try {
				localStorage.setItem(DRAFT(init.project), JSON.stringify({rev: next.rev, at: Date.now(), timeline: next}));
			} catch {
				/* bỏ qua */
			}
		},
		[tl, scheduleResolve, init.project],
	);

	const mutate = useCallback(
		(fn: (t: RawTimeline) => void) => {
			const n = clone(tl);
			fn(n);
			setTl(n);
		},
		[tl, setTl],
	);

	const editItem = (kind: Kind, id: number) => (fn: (it: RawItem, t: RawTimeline) => void) =>
		mutate((t) => {
			const it = findItem(t, kind, id);
			if (!it) return;
			fn(it, t);
			touch(it);
		});

	const doUndo = () => {
		const s = undo.current.pop();
		if (!s) return;
		redo.current.push(JSON.stringify(tl));
		setTl({...JSON.parse(s), rev: tl.rev}, false);
	};
	const doRedo = () => {
		const s = redo.current.pop();
		if (!s) return;
		undo.current.push(JSON.stringify(tl));
		setTl({...JSON.parse(s), rev: tl.rev}, false);
	};

	const save = async () => {
		try {
			setBusy('Đang lưu…');
			const j = await api('/api/save', {base_rev: tl.rev, timeline: tl, cuts: tl.editor?.cuts ?? null});
			setTlRaw({...tl, rev: j.rev});
			setHistory(j.history);
			setDirty(false);
			setBusy('');
			try {
				localStorage.removeItem(DRAFT(init.project));
			} catch {
				/* bỏ qua */
			}
			return true;
		} catch (e) {
			const err = e as Error & {status?: number};
			setBusy('');
			alert(err.status === 409 ? 'Bản dựng vừa được sửa ở nơi khác (AI hoặc tab khác). Tải lại trang để lấy bản mới — thay đổi của bạn vẫn nằm trong bản nháp.' : 'Lưu lỗi: ' + err.message);
			return false;
		}
	};

	const doRender = async (preview: boolean) => {
		if (dirty && !(await save())) return;
		try {
			const j = await api('/api/render', {preview});
			if (j.error) return alert(j.error);
			setJob(j);
		} catch (e) {
			alert('Xuất video lỗi: ' + (e as Error).message);
		}
	};
	useEffect(() => {
		if (!job || job.status !== 'dang') return;
		const h = window.setInterval(async () => {
			const j = await api('/api/render');
			setJob(j.job);
			setRenders(j.renders);
		}, 1500);
		return () => window.clearInterval(h);
	}, [job]);

	const loadHistory = async (file: string) => {
		if (!file) return;
		if (dirty && !confirm('Có thay đổi chưa lưu. Mở bản cũ sẽ thay bản đang sửa (vẫn hoàn tác được). Tiếp tục?')) return;
		const old = await api('/api/history/' + file);
		setTl({...old, rev: tl.rev});
	};

	// ---- player ----
	useEffect(() => {
		const p = player.current;
		if (!p) return;
		const onFrame = (e: {detail: {frame: number}}) => setTime(e.detail.frame / fps);
		const onPlay = () => setPlaying(true);
		const onPause = () => setPlaying(false);
		p.addEventListener('frameupdate', onFrame as never);
		p.addEventListener('seeked', onFrame as never);
		p.addEventListener('play', onPlay);
		p.addEventListener('pause', onPause);
		return () => {
			p.removeEventListener('frameupdate', onFrame as never);
			p.removeEventListener('seeked', onFrame as never);
			p.removeEventListener('play', onPlay);
			p.removeEventListener('pause', onPause);
		};
	}, [fps]);
	const seek = useCallback(
		(t: number) => {
			player.current?.seekTo(Math.max(0, Math.round(t * fps)));
			setTime(t);
		},
		[fps],
	);

	// ---- phím tắt ----
	useEffect(() => {
		const h = (e: KeyboardEvent) => {
			const tag = (e.target as HTMLElement).tagName;
			const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
			const mod = e.metaKey || e.ctrlKey;
			if (mod && e.key.toLowerCase() === 's') {
				e.preventDefault();
				save();
				return;
			}
			if (typing) return;
			if (mod && e.key.toLowerCase() === 'z') {
				e.preventDefault();
				if (e.shiftKey) doRedo();
				else doUndo();
				return;
			}
			if (e.key === ' ') {
				e.preventDefault();
				player.current?.toggle();
			} else if (e.key === 'Escape') setSel(null);
			else if (mod && e.key.toLowerCase() === 'd' && sel && ['graphics', 'broll', 'sounds'].includes(sel.kind)) {
				e.preventDefault();
				dupItem(sel.kind as Kind, sel.id);
			} else if (!mod && e.key.toLowerCase() === 's' && !e.altKey) {
				e.preventDefault();
				if (sel?.kind === 'scene') splitSceneAt(time);
				else splitClipAt(time);
			} else if ((e.key === 'Delete' || e.key === 'Backspace') && multi.length <= 1 && sel && ['graphics', 'broll', 'sounds'].includes(sel.kind)) {
				e.preventDefault();
				delItem(sel.kind as Kind, sel.id);
			} else if ((e.key === 'Delete' || e.key === 'Backspace') && multi.length > 1) {
				e.preventDefault();
				if (confirm(`Xoá ${multi.length} phần tử? (hoàn tác được)`)) {
					mutate((t) => multi.forEach((k) => { const arr = items(t, k.split(':')[0] as Kind); const i = arr.findIndex((x) => x.id === Number(k.split(':')[1])); if (i >= 0) arr.splice(i, 1); }));
					setSel(null);
				}
			}
			else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey) {
				e.preventDefault();
				const f = Math.round(time * fps) + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 10 : 1);
				seek(f / fps);
			} else if (e.altKey && e.key.startsWith('Arrow') && sel && sel.kind === 'graphics') {
				e.preventDefault();
				const d = (e.shiftKey ? 10 : 1) / rt.height;
				nudge(sel.id, e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0);
			}
		};
		window.addEventListener('keydown', h);
		return () => window.removeEventListener('keydown', h);
	});

	useEffect(() => {
		const h = (e: BeforeUnloadEvent) => {
			if (dirty) e.preventDefault();
		};
		window.addEventListener('beforeunload', h);
		return () => window.removeEventListener('beforeunload', h);
	}, [dirty]);

	// ---- dời / đổi cỡ đồ hoạ (từ khung xem trước hoặc phím) ----
	const nudge = (id: number, dx: number, dy: number) =>
		editItem('graphics', id)((it) => {
			const spec = cat[String(it.type)];
			const p = {...(it.props ?? {})};
			const hasXY = spec && ('x' in spec.props || 'y' in spec.props);
			if (hasXY) {
				if (spec && 'x' in spec.props) p.x = r3(Number(p.x ?? spec.props.x.default ?? 0.5) + dx);
				else p._dx = r3(Number(p._dx ?? 0) + dx);
				if (spec && 'y' in spec.props) p.y = r3(Number(p.y ?? spec.props.y.default ?? 0.5) + dy);
				else p._dy = r3(Number(p._dy ?? 0) + dy);
			} else {
				p._dx = r3(Number(p._dx ?? 0) + dx);
				p._dy = r3(Number(p._dy ?? 0) + dy);
			}
			it.props = p;
		});
	const nudgeMany = (ids: number[], dx: number, dy: number) =>
		mutate((t) => {
			for (const id of ids) {
				const it = findItem(t, 'graphics', id);
				if (!it || it.locked) continue;
				const spec = cat[String(it.type)];
				const p = {...(it.props ?? {})};
				if (spec && 'x' in spec.props) p.x = r3(Number(p.x ?? spec.props.x.default ?? 0.5) + dx);
				else p._dx = r3(Number(p._dx ?? 0) + dx);
				if (spec && 'y' in spec.props) p.y = r3(Number(p.y ?? spec.props.y.default ?? 0.5) + dy);
				else p._dy = r3(Number(p._dy ?? 0) + dy);
				it.props = p;
				touch(it);
			}
		});
	const shiftMany = (keys: string[], dt: number) =>
		mutate((t) => {
			for (const key of keys) {
				const [kind, id] = [key.split(':')[0] as Kind, Number(key.split(':')[1])];
				const it = findItem(t, kind, id);
				const r = rStart.get(key);
				if (it && r && !it.locked) moveTo(t, kind, it, r.start + dt, r.start, r.end);
			}
		});
	const scaleBy = (id: number, k: number) => editItem('graphics', id)((it) => setSizePct(it, cat, sizePct(it, cat) * k));

	// ---- chèn từ kho / từ máy ----
	const insertKho = (k: KhoItem, t: number) => {
		if (k.cam) return alert('Tiếng này brand đã bỏ, không dùng trong video.');
		if (/\/music\/[^/]+$/.test(k.file)) return setMusic(k);
		const n = clone(tl);
		const it = k.kind === 'audio' ? addSound(n, k, t) : addBroll(n, k, t);
		setTl(n);
		setSel({kind: k.kind === 'audio' ? 'sounds' : 'broll', id: it.id});
	};
	const dropAt = async (t: number, dt: DataTransfer) => {
		const raw = dt.getData(KHO_MIME);
		if (raw) return insertKho(JSON.parse(raw), t);
		if (dt.files.length) {
			const up = await uploadFiles(dt.files, scope, setBusy);
			await loadKho();
			if (up.length) {
				const n = clone(tl);
				let last: {kind: Kind; id: number} | null = null;
				up.forEach((k, i) => {
					const it = k.kind === 'audio' ? addSound(n, k, t + i * 0.5) : addBroll(n, k, t + i * 3);
					last = {kind: k.kind === 'audio' ? 'sounds' : 'broll', id: it.id};
				});
				setTl(n);
				if (last) setSel(last);
			}
		}
	};
	const stageDrop = (e: React.DragEvent) => {
		if (!e.dataTransfer.types.includes(KHO_MIME) && !e.dataTransfer.types.includes('Files')) return;
		e.preventDefault();
		dropAt(time, e.dataTransfer);
	};

	// ---- cắt bằng chữ / chia lại phụ đề (server tính lại đoạn giữ, lời thoại, phụ đề) ----
	const [cutting, setCutting] = useState(false);
	const [mau, setMau] = useState<Mau[]>(init.mau ?? []);
	const [cutMenu, setCutMenu] = useState<null | {t: number; x: number; y: number}>(null);
	const [ctx, setCtx] = useState<null | {x: number; y: number; kind: string; id: number; start: number; end: number}>(null);
	const [addMenu, setAddMenu] = useState<null | {x: number; y: number; t: number; row: string}>(null);
	const applyCuts = async (cuts: Cut[], patch: Record<string, unknown> = {}) => {
		setCutting(true);
		setBusy('Đang cắt lại video…');
		try {
			const base = {...tl, editor: {...(tl.editor ?? {}), cuts, ...patch}};
			const j = await api('/api/recut', {timeline: base, cuts});
			setTl({...j.timeline, rev: tl.rev});
			setResolved(j.resolved);
		} catch (e) {
			alert('Cắt lỗi: ' + (e as Error).message);
		}
		setBusy('');
		setCutting(false);
	};
	const rebuildCaptions = async () => {
		const j = await api('/api/captions', {timeline: tl});
		setTl({...j.timeline, rev: tl.rev});
	};

	// ---- chuyển cảnh ở chỗ cắt ----
	const FX = ['WhipPan', 'GlitchCut', 'LightLeak', 'IrisWipe', 'PixelDissolve', 'FilmBurn', 'PolyBurst', 'EyeBlink', 'FilmRoll', 'HandSlide', 'SwirlSpin', 'SlashWipe', 'Flash'].filter((k) => cat[k]);
	const fxNear = (t: number) => (resolved.timeline.graphics ?? []).find((g) => FX.includes(g.type) && Math.abs((g.type === 'IrisWipe' ? g.end : (g.start + g.end) / 2) - t) < 0.35);
	const fxAt = (t: number) => {
		const g = fxNear(t);
		return g ? typeVi(g.type) : null;
	};
	const setTransition = (t: number, type: string | null) =>
		mutate((n) => {
			const old = fxNear(t);
			if (old) items(n, 'graphics').splice(items(n, 'graphics').findIndex((x) => x.id === old.id), 1);
			if (!type) return;
			const w = n.words.find((x) => x.start >= t - 0.02) ?? n.words[n.words.length - 1];
			const dur = cat[type].duration;
			items(n, 'graphics').push({id: Math.max(0, ...items(n, 'graphics').map((x) => x.id)) + 1, type, word_from: w.i, offset: r3((t - w.start) - (type === 'IrisWipe' ? dur : dur / 2)), duration: dur, props: {...(cat[type].vi_du_props ?? {})}, track: 'graphic', by: 'tay', edited: true, locked: false, mo_ta: 'chuyển cảnh thêm trong editor'});
		});

	// ---- footage: kéo mép / xoá đoạn (đổi danh sách cắt) ----
	const curCuts = () => (tl.editor?.cuts ?? []) as Cut[];
	const clipTrim = (id: number, edge: 'start' | 'end', d: number) => {
		const c = resolved.timeline.clips.find((x) => x.id === id);
		if (!c || Math.abs(d) < 0.05) return;
		d = d * (c.rate ?? 1); // giây trên video cuối → giây gốc
		const cuts = curCuts();
		if (edge === 'end') applyCuts(d < 0 ? addCut(cuts, c.out + d, c.out, '(kéo mép)') : keepRange(cuts, c.out - 0.01, c.out + d));
		else applyCuts(d > 0 ? addCut(cuts, c.in, c.in + d, '(kéo mép)') : keepRange(cuts, c.in + d, c.in + 0.01));
	};

	// ---- tốc độ + khung hình từng đoạn (theo khoảng giây gốc → còn đúng khi cắt lại) ----
	type Rg = import('./model').Range;
	const setRange = (list: Rg[], c: {in: number; out: number}, v: Partial<Rg> | null) => {
		const mid = (c.in + c.out) / 2;
		const rest = list.filter((r) => !(r.start - 0.001 <= mid && mid <= r.end + 0.001));
		return v ? [...rest, {start: c.in, end: c.out, ...v}] : rest;
	};
	const setClipRate = (c: {in: number; out: number}, rate: number) => {
		const g = tl.editor?.speed ?? 1;
		applyCuts(curCuts(), {speeds: setRange(tl.editor?.speeds ?? [], c, Math.abs(rate - g) < 0.001 ? null : {rate})});
	};
	const setClipZoom = (c: {in: number; out: number}, z: Record<string, unknown> | null) => applyCuts(curCuts(), {zooms: setRange(tl.editor?.zooms ?? [], c, z)});
	const setGlobalSpeed = (v: number) => applyCuts(curCuts(), {speed: v});

	// ---- bản xem nhẹ (proxy) ----
	useEffect(() => {
		let stop = false;
		const tick = async () => {
			const f = await api('/api/proxy');
			if (stop) return;
			// "đã sẵn sàng" chỉ báo khi trang này đã thấy lúc đang tạo (mở trang sau khi xong thì đã dùng bản nhẹ rồi)
			setProxy((prev) => ({...f, moi: f.status === 'xong' && (prev.status === 'dang' || prev.moi === true)}));
			if (f.status === 'dang' || f.status === 'chua') window.setTimeout(tick, 2000);
		};
		tick();
		return () => {
			stop = true;
		};
	}, []);

	// ---- bàn giao ----
	const doHandover = async () => {
		if (!bgNguoi.trim()) return alert('Nhập tên người duyệt.');
		if (dirty && !(await save())) return;
		const j = await api('/api/ban-giao', {nguoi: bgNguoi.trim(), gop_y: bgGopY.trim()});
		if (j.error) return alert(j.error);
		setJob(j);
		setBgOpen(false);
	};

	// ---- vùng mặt ----
	const [faces, setFaces] = useState<{status: string; step?: number; w?: number; h?: number; items?: {t: number; x: number; y: number; w: number; h: number}[]; error?: string}>({status: 'chua'});
	const [showFace, setShowFace] = useState(false);
	useEffect(() => {
		let stop = false;
		const tick = async () => {
			const f = await api('/api/faces');
			if (stop) return;
			setFaces(f);
			if (f.status === 'dang' || f.status === 'chua') window.setTimeout(tick, 1500);
		};
		tick();
		return () => {
			stop = true;
		};
	}, []);
	const faceAt = (t: number) => {
		if (faces.status !== 'xong' || !faces.items?.length) return null;
		const c = resolved.timeline.clips.find((x) => t >= x.at && t < x.at + (x.out - x.in) / (x.rate ?? 1));
		if (!c) return null;
		const src = c.in + (t - c.at) * (c.rate ?? 1);
		let best = null as null | (typeof faces.items)[number];
		for (const f of faces.items) if (Math.abs(f.t - src) <= (faces.step ?? 0.5) * 0.8 && (!best || Math.abs(f.t - src) < Math.abs(best.t - src))) best = f;
		if (!best) return null;
		// video gốc phủ kín khung 9:16 (cover) → đổi toạ độ
		const W = resolved.timeline.width;
		const H = resolved.timeline.height;
		const w = faces.w ?? W;
		const h = faces.h ?? H;
		const s = Math.max(W / w, H / h);
		const ox = (w * s - W) / 2;
		const oy = (h * s - H) / 2;
		return {x: (best.x * w * s - ox) / W, y: (best.y * h * s - oy) / H, w: (best.w * w * s) / W, h: (best.h * h * s) / H};
	};
	const faceNow = faceAt(time);

	// ---- thao tác nhanh trên timeline (menu chuột phải, nút +, phím tắt) ----
	const TEXT_TYPES = ['TitlePop', 'KeywordBadge', 'BigStat', 'SectionTitle', 'PillStack', 'LowerThird', 'QuoteCard', 'CTA', 'BulletList', 'CounterNumber', 'Compare'].filter((k) => cat[k]);
	const GFX_TYPES = ['Arrow', 'Sticker', 'BrandIcon', 'MarkBox', 'LineCallout', 'ZoomPunch', 'Spotlight', 'SplitScreen', 'Flash', 'BrandBoard', 'ProgressBar'].filter((k) => cat[k]);
	const delItem = (kind: Kind, id: number) => {
		mutate((t) => {
			const arr = items(t, kind);
			const i = arr.findIndex((x) => x.id === id);
			if (i >= 0) arr.splice(i, 1);
		});
		setSel(null);
	};
	const dupItem = (kind: Kind, id: number) => {
		const n = clone(tl);
		const it = findItem(n, kind, id);
		const r = rStart.get(`${kind}:${id}`);
		if (!it || !r) return;
		const copy = {...clone(it), id: Math.max(0, ...items(n, kind).map((x) => x.id)) + 1, edited: true, by: 'tay' as const, variants: undefined, variant: undefined};
		items(n, kind).push(copy);
		moveTo(n, kind, copy, Math.min(r.end + 0.1, n.duration - (r.end - r.start)), r.start, r.end);
		setTl(n);
		setSel({kind, id: copy.id});
	};
	const toggleLock = (kind: Kind, id: number) => editItem(kind, id)((it) => void (it.locked = !it.locked));
	const addGraphic = (type: string, t: number) => {
		const n = clone(tl);
		const it = addText(n, cat, t, type);
		it.props = {...(cat[type]?.vi_du_props ?? {})};
		it.track = TEXT_TYPES.includes(type) ? 'chu' : 'graphic';
		it.mo_ta = 'thêm tay trong editor';
		setTl(n);
		setSel({kind: 'graphics', id: it.id});
	};
	const splitClipAt = (t: number) => {
		const c = resolved.timeline.clips.find((x) => t > x.at + 0.1 && t < x.at + (x.out - x.in) / (x.rate ?? 1) - 0.1);
		if (!c) return setBusy('Đặt đầu phát vào giữa một đoạn footage để tách'), window.setTimeout(() => setBusy(''), 1800);
		const src = r3(c.in + (t - c.at) * (c.rate ?? 1));
		applyCuts([...curCuts(), {id: Math.max(0, ...curCuts().map((x) => x.id)) + 1, start: src, end: src, reason: 'tách đoạn trong editor', text: '', apply: true, by: 'tay'}]);
	};
	const splitSceneAt = (t: number) =>
		mutate((n) => {
			const sc = sceneRanges(n).find((x) => t > x.start + 0.3 && t < x.end - 0.3);
			if (!sc) return;
			const w = n.words.find((x) => x.start >= t - 0.01);
			const all = scenesOf(n);
			const a = all.find((x) => x.id === sc.id)!;
			if (!w || w.i <= a.word_from || w.i > a.word_to) return;
			const prev = n.words.filter((x) => x.i < w.i).pop()!;
			all.push({id: Math.max(...all.map((x) => x.id)) + 1, word_from: w.i, word_to: a.word_to, layout: null, note: '', ai_request: ''});
			a.word_to = prev.i;
			a.layout = null;
		});
	const mergeSceneNext = (id: number) =>
		mutate((n) => {
			const rs = sceneRanges(n);
			const k = rs.findIndex((x) => x.id === id);
			if (k < 0 || !rs[k + 1]) return;
			const all = scenesOf(n);
			const a = all.find((x) => x.id === id)!;
			const b = all.find((x) => x.id === rs[k + 1].id)!;
			a.word_to = b.word_to;
			a.note = [a.note, b.note].filter(Boolean).join(' · ');
			a.layout = null;
			all.splice(all.indexOf(b), 1);
		});
	const capTime = (page: number, start: number, end: number) =>
		mutate((n) => {
			const pg = n.captions?.pages?.[page];
			if (!pg) return;
			pg.start = r3(Math.max(0, start));
			pg.end = r3(Math.min(n.duration, end));
			(n.captions as {locked?: boolean}).locked = true; // chỉnh tay → không cho máy chia lại đè
		});
	const delCaptionPage = (page: number) => {
		mutate((n) => {
			n.captions?.pages?.splice(page, 1);
			(n.captions as {locked?: boolean}).locked = true;
		});
		setSel(null);
	};
	const onAddRow = (row: string, t: number, x: number, y: number) => {
		if (row === 'Chữ thêm' || row === 'Graphic') return setAddMenu({x, y, t, row});
		if (row === 'B-roll' || row === 'Âm thanh') {
			seek(t);
			setLeftTab('kho');
			return;
		}
		if (row === 'Cảnh') return splitSceneAt(t);
		if (row === 'Footage') return splitClipAt(t);
	};

	// ---- tự động: gợi ý đồ hoạ, QA, template ----
	const [mucDo, setMucDo] = useState('vua');
	const [autoBusy, setAutoBusy] = useState(false);
	const [qaRes, setQaRes] = useState<null | {score: number; before?: number; done?: string[]; issues: {muc: string; msg: string; t: number | null}[]}>(null);
	const [tpls, setTpls] = useState<{id: string; ten: string; nhom: string; aspect: string; n: number; base: number}[]>([]);
	const loadTpls = useCallback(async () => setTpls(await api('/api/template', {act: 'list'})), []);
	useEffect(() => {
		loadTpls();
	}, [loadTpls]);
	const runSuggest = async () => {
		setAutoBusy(true);
		setBusy('Đang đọc lời nói để gợi ý đồ hoạ…');
		try {
			const j = await api('/api/goi-y', {timeline: tl, muc_do: mucDo});
			setTl({...j.timeline, rev: tl.rev});
			setBanner(j.n ? `Đã gợi ý ${j.n} đồ hoạ theo lời nói — mỗi cái có 1 phương án khác (Storyboard). Không ưng thì ⌘Z.` : 'Không còn chỗ trống hợp để thêm đồ hoạ (đã kín, hoặc lời nói không có số liệu / công cụ / liệt kê). Thử mức “Nhiều” hoặc thêm tay.');
		} catch (e) {
			alert('Gợi ý lỗi: ' + (e as Error).message);
		}
		setBusy('');
		setAutoBusy(false);
	};
	const runQa = async (doFix: boolean) => {
		setAutoBusy(true);
		setBusy(doFix ? 'Đang kiểm tra và tự sửa…' : 'Đang kiểm tra…');
		try {
			const j = await api('/api/qa', {timeline: tl, fix: doFix});
			if (j.timeline) setTl({...j.timeline, rev: tl.rev});
			setQaRes(j);
		} catch (e) {
			alert('Kiểm tra lỗi: ' + (e as Error).message);
		}
		setBusy('');
		setAutoBusy(false);
	};
	const applyTpl = async (id: string, ten: string) => {
		if (!confirm(`Áp template “${ten}”? Đồ hoạ do AI/template cũ thêm sẽ được thay; phần bạn tự thêm giữ nguyên.`)) return;
		if (dirty && !(await save())) return;
		setAutoBusy(true);
		setBusy('Đang áp template…');
		try {
			const j = await api('/api/template', {act: 'apply', id});
			setTl(j.timeline);
			setBanner(`Đã áp template “${ten}”: ${j.n} đồ hoạ. ${j.slots} ô chữ — nói với Claude “viết lại chữ template theo lời” để khớp nội dung.`);
		} catch (e) {
			alert('Áp template lỗi: ' + (e as Error).message);
		}
		setBusy('');
		setAutoBusy(false);
	};
	const saveTpl = async () => {
		const ten = prompt('Tên template (ví dụ: Chia sẻ kinh nghiệm 60–90s):');
		if (!ten) return;
		if (dirty && !(await save())) return;
		const id = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
		await api('/api/template', {act: 'save', id, ten});
		loadTpls();
		setBanner(`Đã lưu template “${ten}” vào thư viện brand — dùng lại cho video sau (Tự lái, editor).`);
	};

	// ---- mẫu dùng lại ----
	const saveMau = () => {
		if (!selItem || sel?.kind !== 'graphics') return;
		const ten = prompt('Tên mẫu (ví dụ: Số to hồng góc trái):', typeVi(selItem.type));
		if (!ten) return;
		const r = rStart.get(`graphics:${selItem.id}`);
		api('/api/mau', {item: {ten, type: selItem.type, props: selItem.props ?? {}, duration: r ? r3(r.end - r.start) : undefined, hideCaptions: selItem.hideCaptions, track: selItem.track}}).then(setMau);
	};
	const insertMau = (m: Mau) => {
		const n = clone(tl);
		const it = addText(n, cat, time, m.type);
		Object.assign(it, {props: clone(m.props), duration: m.duration ?? cat[m.type]?.duration ?? 2.5, hideCaptions: m.hideCaptions, track: m.track ?? it.track, mo_ta: `mẫu: ${m.ten}`});
		setTl(n);
		setSel({kind: 'graphics', id: it.id});
	};

	// ---- ảnh bìa ----
	const takeCover = async () => {
		setBusy('Đang chụp ảnh bìa…');
		try {
			const j = await api('/api/cover', {timeline: tl, frame: Math.round(time * fps)});
			setRenders(j.renders);
			window.open('/' + j.file, '_blank');
		} catch (e) {
			alert('Chụp lỗi: ' + (e as Error).message);
		}
		setBusy('');
	};

	// ---- danh sách ----
	const rt = resolved.timeline;
	const rStart = useMemo(() => {
		const m = new Map<string, {start: number; end: number}>();
		for (const g of rt.graphics ?? []) m.set('graphics:' + g.id, {start: g.start, end: g.end});
		for (const b of rt.broll ?? []) m.set('broll:' + b.id, {start: b.start, end: b.end});
		for (const e of rt.sfx_events ?? []) if (e.id >= 100000) m.set('sounds:' + (e.id - 100000), {start: e.start, end: e.start + e.dur});
		return m;
	}, [rt]);
	const hidden = new Set(tl.editor?.hidden ?? []);
	const all = (['graphics', 'broll', 'sounds'] as Kind[]).flatMap((kind) => items(tl, kind).map((it) => ({kind, it, r: rStart.get(`${kind}:${it.id}`)})));
	const toggleHide = (kind: Kind, id: number) =>
		mutate((t) => {
			const h = new Set(t.editor?.hidden ?? []);
			const k = `${kind}:${id}`;
			if (h.has(k)) h.delete(k);
			else h.add(k);
			t.editor = {...(t.editor ?? {}), hidden: [...h]};
		});

	// ---- cảnh ----
	const sr = useMemo(() => sceneRanges(tl), [tl]);
	const members = (sc: SceneR) => membersOf(tl, sc, rStart);
	const hereScene = sceneAt(sr, time);
	const selScene = sel?.kind === 'scene' ? sr.find((s) => s.id === sel.id) : undefined;
	const sceneRows = sr
		.map((sc) => ({sc, mem: members(sc)}))
		.filter(({sc, mem}) => {
			if (filter === 'tai-day' && sc.id !== hereScene?.id) return false;
			if (filter === 'da-chinh' && !mem.some((m) => m.it.edited) && !sc.note && !sc.ai_request) return false;
			if (q) {
				const s = q.toLowerCase();
				if (![sc.text, layoutName(sc, mem), ...mem.map((m) => label(m.it, m.kind))].some((x) => x.toLowerCase().includes(s))) return false;
			}
			return true;
		});
	const nEditedSc = sr.filter((sc) => members(sc).some((m) => m.it.edited)).length;
	const applySceneLayout = (sc: SceneR, v: SceneVariant) =>
		mutate((t) => {
			const sc2 = sceneRanges(t).find((x) => x.id === sc.id)!;
			applyLayout(t, sc2, membersOf(t, sc2, rStart), v);
		});

	// ---- kích thước khung xem trước (9:16 vừa khung) ----
	const [box, setBox] = useState({w: 300, h: 533});
	useEffect(() => {
		const el = stage.current;
		if (!el) return;
		const ro = new ResizeObserver(() => {
			const W = el.clientWidth - 32;
			const H = el.clientHeight - 32;
			const ar = rt.width / rt.height;
			const w = Math.max(120, Math.min(W, H * ar));
			setBox({w: Math.floor(w), h: Math.floor(w / ar)});
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [rt.width, rt.height]);

	// kéo thanh chia giữa khung xem trước và timeline
	const splitDrag = (e: React.PointerEvent) => {
		const y0 = e.clientY;
		const s0 = split;
		const mv = (ev: PointerEvent) => setSplit(Math.max(150, Math.min(window.innerHeight - 300, s0 - (ev.clientY - y0))));
		const upf = () => {
			window.removeEventListener('pointermove', mv);
			window.removeEventListener('pointerup', upf);
		};
		window.addEventListener('pointermove', mv);
		window.addEventListener('pointerup', upf);
	};

	const durFrames = Math.max(1, Math.round(rt.duration * fps));
	const inputProps = useMemo(() => ({timeline: compare ? {...rt, color: {brightness: 1, contrast: 1, saturate: 1, warmth: 0, smooth: 0, vignette: 0}} : rt, brand: resolved.brand}), [rt, resolved.brand, compare]);
	const T = tl as RawTimeline & {music?: {file: string} | null};
	const setMusic = (k: KhoItem) => mutate((t) => void ((t as typeof T).music = {file: k.file, volume: 0.12, duck: 0.35, fadeOut: 1.5} as never));
	const selItem = sel && sel.kind !== 'caption' ? findItem(tl, sel.kind, sel.id) : undefined;
	const measureKey = `${Math.round(time * fps)}|${JSON.stringify(rt.graphics?.map((g) => [g.id, g.start, g.props]))}|${box.w}`;

	return (
		<div className="app" style={{gridTemplateRows: `56px auto minmax(0, 1fr) 6px ${split}px`}}>
			<header className="top">
				<span className="logo">
					RBL Editor
				</span>
				<span className="proj-tag" title={init.project}>
					{init.ten}
				</span>
				<span className={'save-state' + (dirty ? ' dirty' : '')}>{dirty ? 'Chưa lưu' : 'Đã lưu'}</span>
				<span className="tb-sep" />
				<button className="icon" title="Hoàn tác (⌘Z)" onClick={doUndo} disabled={!undo.current.length}>
					<Icon n="undo" />
				</button>
				<button className="icon" title="Làm lại (⇧⌘Z)" onClick={doRedo} disabled={!redo.current.length}>
					<Icon n="redo" />
				</button>
				<div className="sp" />
				<select className="aspect" title="Tỉ lệ khung — xem trước và xuất theo tỉ lệ này" value={(tl.editor as {aspect?: string} | undefined)?.aspect ?? '9:16'} onChange={(e) => mutate((t) => void ((t.editor as Record<string, unknown>).aspect = e.target.value))}>
					<option value="9:16">9:16 · TikTok, Reels</option>
					<option value="4:5">4:5 · Feed</option>
					<option value="1:1">1:1 · Vuông</option>
					<option value="16:9">16:9 · YouTube</option>
				</select>
				<button className="btn ghost" onClick={() => setSbOpen({start: selScene?.id ?? hereScene?.id ?? null})} title="Xem và đổi bố cục từng cảnh">
					<Icon n="layout" /> Storyboard
				</button>
				<button className="btn ghost" onClick={() => setColorOpen(true)} title="Đổi màu chủ đạo của cả video">
					<Icon n="palette" /> Màu chủ đạo
				</button>
				<select className="hist" value="" onChange={(e) => loadHistory(e.target.value)} title="Mở lại bản đã lưu trước đó">
					<option value="">Lịch sử</option>
					{history.map((h) => (
						<option key={h.file} value={h.file}>
							Bản {h.rev}
							{h.saved_at ? ' · ' + h.saved_at.replace('T', ' ').slice(5, 16) : ''}
						</option>
					))}
				</select>
				<span className="tb-sep" />
				<button className="btn" onClick={save} disabled={!dirty} title="Lưu (⌘S)">
					Lưu
				</button>
				<button className="btn" onClick={() => setBgOpen(true)} disabled={job?.status === 'dang'} title="Duyệt → xuất bản cuối → gom bộ bàn giao">
					Bàn giao
				</button>
				<button className="btn export" onClick={() => doRender(false)} disabled={job?.status === 'dang'} title="Xuất bản đầy đủ chất lượng cao">
					{job?.status === 'dang' ? 'Đang xuất…' : 'Xuất video'}
				</button>
			</header>

			{proxy.status === 'dang' || proxy.moi ? (
				<div className="banner info">
					<span>{proxy.status === 'dang' ? `Video gốc nặng (4K / HEVC / HDR) — đang tạo bản xem nhẹ cho editor… ${proxy.pct ?? 0}% (bản xuất vẫn dùng video gốc)` : 'Bản xem nhẹ đã sẵn sàng — tải lại trang (⌘R) để xem mượt hơn.'}</span>
					{proxy.moi ? (
						<button className="btn small" onClick={() => (dirty ? save() : Promise.resolve(true)).then(() => location.reload())}>
							Tải lại
						</button>
					) : null}
				</div>
			) : banner ? (
				<div className="banner">
					<span>{banner}</span>
					{(window as unknown as {__draft?: RawTimeline}).__draft ? (
						<button
							className="btn small"
							onClick={() => {
								setTl((window as unknown as {__draft: RawTimeline}).__draft);
								(window as unknown as {__draft?: RawTimeline}).__draft = undefined;
								setBanner('');
							}}
						>
							Khôi phục bản nháp
						</button>
					) : null}
					<button className="btn ghost small" onClick={() => setBanner('')}>
						Đóng
					</button>
				</div>
			) : (
				<div />
			)}

			<aside className="left">
				<div className="ltabs">
					<button className={leftTab === 'thanh-phan' ? 'on' : ''} onClick={() => setLeftTab('thanh-phan')}>
						Cảnh · {sr.length}
					</button>
					<button className={leftTab === 'loi-thoai' ? 'on' : ''} onClick={() => setLeftTab('loi-thoai')}>
						Lời thoại
					</button>
					<button className={leftTab === 'kho' ? 'on' : ''} onClick={() => setLeftTab('kho')}>
						Kho
					</button>
				</div>
				{leftTab === 'loi-thoai' ? (
					<TranscriptPanel tl={tl} words={init.transcript} cuts={(tl.editor?.cuts ?? []) as Cut[]} time={time} onSeek={seek} onCuts={applyCuts} busy={cutting} />
				) : leftTab === 'kho' ? (
					<KhoPanel kho={kho} scope={scope} setScope={setScope} onInsert={(k) => insertKho(k, time)} onMusic={setMusic} mau={mau} onMau={insertMau} onMauDelete={(id) => api('/api/mau', {xoa: id}).then(setMau)} musicFile={T.music?.file} onUploaded={() => loadKho()} setBusy={setBusy} />
				) : (
				<>
				<div className="filters">
					{(
						[
							['tai-day', 'Tại đây'],
							['tat-ca', 'Tất cả'],
							['da-chinh', `Đã chỉnh${nEditedSc ? ' ' + nEditedSc : ''}`],
						] as [Filter, string][]
					).map(([k, v]) => (
						<button key={k} className={'chip' + (filter === k ? ' on' : '')} onClick={() => setFilter(k)}>
							{v}
						</button>
					))}
				</div>
				<input className="search" placeholder="Tìm chữ…" value={q} onChange={(e) => setQ(e.target.value)} />
				<div className="list">
					{sceneRows.map(({sc, mem}) => {
						const name = layoutName(sc, mem);
						const on = sel?.kind === 'scene' && sel.id === sc.id;
						const open = openScenes.has(sc.id) || filter === 'tai-day' || mem.some((m) => sel && sel.kind === m.kind && sel.id === m.it.id) || Boolean(q);
						const here = hereScene?.id === sc.id;
						return (
							<div key={sc.id} className="sc-group">
								<div
									className={'li sc' + (on ? ' on' : '') + (here ? ' here' : '')}
									onClick={() => {
										setSel({kind: 'scene', id: sc.id});
										if (!here) seek(sc.start + 0.05);
									}}
								>
									<span className={'li-sq ' + layoutColor(name)} />
									<div className="li-body">
										<div className="li-t">{name}</div>
										<div className="li-s">
											{fmt(sc.start).slice(0, 8)} · {sc.text}
										</div>
										{sc.ai_request || sc.ai_layout || sc.note || (sc.variants ?? []).some((v) => v.ai) ? (
											<div className="row gap-s tags">
												{sc.ai_layout || (sc.variants ?? []).some((v) => v.ai) ? <span className="tag tag-ai">Bố cục AI</span> : null}
												{sc.ai_request ? <span className="tag tag-wait">chờ Claude</span> : null}
												{sc.note ? <span className="tag tag-note">ghi chú</span> : null}
											</div>
										) : null}
									</div>
									{mem.some((m) => m.it.edited) ? <span className="dot" title="Đã chỉnh" /> : null}
									{mem.length ? (
										<button
											className="eye"
											title={open ? 'Thu gọn' : 'Xem phần tử trong cảnh'}
											onClick={(e) => {
												e.stopPropagation();
												const n = new Set(openScenes);
												if (n.has(sc.id)) n.delete(sc.id);
												else n.add(sc.id);
												setOpenScenes(n);
											}}
										>
											{open ? <Icon n="chevDown" size={13} /> : <span className="cnt">{mem.length}</span>}
										</button>
									) : null}
								</div>
								{open
									? mem.map(({kind, it, start}) => {
											const onI = (sel && sel.kind === kind && sel.id === it.id) || multi.includes(`${kind}:${it.id}`);
											const hid = hidden.has(`${kind}:${it.id}`);
											return (
												<div
													key={kind + it.id}
													className={'li child' + (onI ? ' on' : '') + (hid ? ' hid' : '')}
													onClick={(e) => {
														if (e.shiftKey) return pick({kind, id: it.id}, true);
														setSel({kind, id: it.id});
														seek(start + 0.05);
													}}
												>
													<span className={'li-sq sm ' + (kind === 'broll' ? 'sq-broll' : kind === 'sounds' ? 'sq-snd' : it.track === 'chu' ? 'sq-chu' : 'sq-gfx')} />
													<div className="li-body">
														<div className="li-t">{label(it, kind)}</div>
														<div className="li-s">
															{kind === 'broll' ? 'B-roll' : kind === 'sounds' ? 'Tiếng' : typeVi(it.type)} · {fmt(start).slice(0, 8)}
															{it.locked ? ' · đã khoá' : ''}
														</div>
													</div>
													{it.edited ? <span className="dot" title="Đã chỉnh" /> : null}
													<button
														className={'eye' + (hid ? ' off' : '')}
														title={hid ? 'Hiện lại' : 'Ẩn'}
														onClick={(e) => {
															e.stopPropagation();
															toggleHide(kind, it.id);
														}}
													>
														<Icon n={hid ? 'eyeOff' : 'eye'} size={13} />
													</button>
												</div>
											);
										})
									: null}
							</div>
						);
					})}
					{!sceneRows.length ? <div className="hint pad">Không có cảnh nào khớp.</div> : null}
				</div>
				</>
				)}
			</aside>

			<main className="center">
				<div className="stage" ref={stage} onDragOver={(e) => (e.dataTransfer.types.includes(KHO_MIME) || e.dataTransfer.types.includes('Files')) && e.preventDefault()} onDrop={stageDrop}>
					<div className="frame" ref={frame} style={{width: box.w, height: box.h}}>
						<Player
							ref={player}
							component={Main as never}
							inputProps={inputProps as never}
							durationInFrames={durFrames}
							compositionWidth={rt.width}
							compositionHeight={rt.height}
							fps={fps}
							style={{width: box.w, height: box.h}}
							clickToPlay={false}
							doubleClickToFullscreen={false}
							acknowledgeRemotionLicense
						/>
						<Overlay
							frameRef={frame}
							selected={sel?.kind === 'graphics' ? sel.id : null}
							measureKey={measureKey}
							paused={!playing}
							safe={safe}
							onSelect={(id, shift) => pick(id === null ? null : {kind: 'graphics', id}, shift)}
							multi={multi.filter((k) => k.startsWith('graphics:')).map((k) => Number(k.split(':')[1]))}
							onMoveMany={nudgeMany}
							onMove={nudge}
							onScale={scaleBy}
							face={showFace ? faceNow : null}
						/>
					</div>
				</div>
				<div className="transport">
					<button className="icon play" onClick={() => player.current?.toggle()} title="Phát / dừng (Space)">
						<Icon n={playing ? 'pause' : 'play'} size={14} fill={!playing} />
					</button>
					<span className="tc">
						{fmt(time)} <span className="dim">/ {fmt(rt.duration)}</span>
					</span>
					<span className="tb-sep" />
					<button
						className="btn ghost"
						onClick={() => {
							const t = clone(tl);
							const it = addText(t, cat, time);
							setTl(t);
							setSel({kind: 'graphics', id: it.id});
						}}
					>
						<Icon n="type" /> Thêm chữ
					</button>
					<button className="btn ghost" onClick={() => setLeftTab('kho')} title="Mở kho tiếng hiệu ứng — bấm + hoặc kéo xuống timeline">
						<Icon n="volume" /> Tiếng
					</button>
					<button className="btn ghost" onClick={() => setLeftTab('kho')} title="Mở kho B-roll — kéo file từ máy vào để thêm">
						<Icon n="image" /> B-roll
					</button>
					<div className="sp" />
					<label className="check">
						<input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} /> Vùng an toàn
					</label>
					<label className="check" title={faces.status === 'dang' ? 'Đang quét khuôn mặt…' : faces.status === 'loi' ? faces.error : 'Hiện vùng mặt, cảnh báo khi chữ che mặt'}>
						<input type="checkbox" checked={showFace} disabled={faces.status !== 'xong'} onChange={(e) => setShowFace(e.target.checked)} /> Vùng mặt{faces.status === 'dang' ? '…' : ''}
					</label>
				</div>
			</main>

			<aside className="right">
				<div className="ltabs rtabs">
					<button className={rightTab === 'chinh' ? 'on' : ''} onClick={() => setRightTab('chinh')}>
						Chỉnh
					</button>
					<button className={rightTab === 'am-thanh' ? 'on' : ''} onClick={() => setRightTab('am-thanh')}>
						Âm thanh
					</button>
					<button className={rightTab === 'mau' ? 'on' : ''} onClick={() => setRightTab('mau')}>
						Màu
					</button>
					<button className={rightTab === 'phu-de' ? 'on' : ''} onClick={() => setRightTab('phu-de')}>
						Phụ đề
					</button>
				</div>
				{rightTab === 'phu-de' ? (
					<CaptionStylePanel tl={tl as never} base={init.captions_brand as never} colors={resolved.brand.colors} mutate={mutate as never} onRebuild={rebuildCaptions} />
				) : rightTab === 'am-thanh' ? (
					<AudioPanel tl={tl as never} brandMusic={(resolved.brand as unknown as {music?: never}).music ?? null} music={[...(kho['nhac-du-an'] ?? []), ...(kho['nhac-brand'] ?? [])]} mutate={mutate as never} openKho={() => setLeftTab('kho')} />
				) : rightTab === 'mau' ? (
					<ColorPanel tl={tl as never} brandGrade={(resolved.brand as unknown as {color_grade?: never}).color_grade} mutate={mutate as never} setCompare={setCompare} facesReady={faces.status === 'xong'} />
				) : multi.length > 1 ? (
					<div className="props">
						<div className="p-title">Đã chọn {multi.length} phần tử</div>
						<div className="hint">Shift+bấm để thêm/bớt. Kéo một phần tử trên video hoặc timeline là cả nhóm đi theo.</div>
						<section>
							{multi.map((k) => {
								const [kind, id] = [k.split(':')[0] as Kind, Number(k.split(':')[1])];
								const it = findItem(tl, kind, id);
								return it ? (
									<div key={k} className="mem">
										<span className={'li-sq sm ' + (kind === 'broll' ? 'sq-broll' : kind === 'sounds' ? 'sq-snd' : it.track === 'chu' ? 'sq-chu' : 'sq-gfx')} />
										<span className="grow">{label(it, kind)}</span>
									</div>
								) : null;
							})}
						</section>
						<section>
							<div className="p-sec">Dời thời gian cả nhóm</div>
							<div className="presets">
								{[-1, -0.5, -0.1, 0.1, 0.5, 1].map((d) => (
									<button key={d} className="pill" onClick={() => shiftMany(multi, d)}>
										{d > 0 ? '+' : ''}
										{d}s
									</button>
								))}
							</div>
							<div className="p-sec">Căn chữ / đồ hoạ</div>
							<div className="presets">
								<button className="pill" onClick={() => mutate((t) => multi.filter((k) => k.startsWith('graphics:')).forEach((k) => { const it = findItem(t, 'graphics', Number(k.split(':')[1])); const sp = it && cat[String(it.type)]; if (it && sp && 'x' in sp.props) { it.props = {...(it.props ?? {}), x: 0.5, ...(sp.props.align ? {align: 'center'} : {})}; touch(it); } }))}>
									Giữa ngang
								</button>
								<button className="pill" onClick={() => mutate((t) => { const its = multi.filter((k) => k.startsWith('graphics:')).map((k) => findItem(t, 'graphics', Number(k.split(':')[1]))).filter(Boolean) as RawItem[]; const xs = its.map((i) => Number(i.props?.x ?? 0.5)); const m = Math.min(...xs); its.forEach((i) => { if (cat[String(i.type)]?.props.x) { i.props = {...(i.props ?? {}), x: m}; touch(i); } }); })}>
									Thẳng mép trái
								</button>
							</div>
						</section>
						<section>
							<div className="row gap-s">
								<button className="btn ghost small" onClick={() => mutate((t) => { const h = new Set(t.editor?.hidden ?? []); const allHidden = multi.every((k) => h.has(k)); multi.forEach((k) => (allHidden ? h.delete(k) : h.add(k))); t.editor = {...(t.editor ?? {}), hidden: [...h]}; })}>
									Ẩn / hiện cả nhóm
								</button>
								<button className="btn danger small" onClick={() => { if (!confirm(`Xoá ${multi.length} phần tử? (hoàn tác được)`)) return; mutate((t) => multi.forEach((k) => { const arr = items(t, k.split(':')[0] as Kind); const i = arr.findIndex((x) => x.id === Number(k.split(':')[1])); if (i >= 0) arr.splice(i, 1); })); setSel(null); }}>
									Xoá cả nhóm
								</button>
							</div>
						</section>
					</div>
				) : selScene ? (
					<ScenePanel
						key={'sc' + selScene.id}
						sc={selScene}
						mem={members(selScene)}
						name={layoutName(selScene, members(selScene))}
						onSeek={seek}
						onPick={(kind, id) => setSel({kind, id})}
						onNote={(v) => mutate((t) => void (scenesOf(t).find((x) => x.id === selScene.id)!.note = v))}
						onStoryboard={() => setSbOpen({start: selScene.id})}
						onCancelAsk={() => mutate((t) => void (scenesOf(t).find((x) => x.id === selScene.id)!.ai_request = ''))}
						onMerge={
							sr[selScene.idx + 1]
								? () =>
										mutate((t) => {
											const all = scenesOf(t);
											const a = all.find((x) => x.id === selScene.id)!;
											const b = all.find((x) => x.id === sr[selScene.idx + 1].id)!;
											a.word_to = b.word_to;
											a.note = [a.note, b.note].filter(Boolean).join(' · ');
											a.layout = null;
											all.splice(all.indexOf(b), 1);
										})
								: undefined
						}
						onSplit={
							time > selScene.start + 0.3 && time < selScene.end - 0.3
								? () =>
										mutate((t) => {
											const w = t.words.find((x) => x.start >= time - 0.01);
											const all = scenesOf(t);
											const a = all.find((x) => x.id === selScene.id)!;
											if (!w || w.i <= a.word_from || w.i > a.word_to) return;
											const prev = t.words.filter((x) => x.i < w.i).pop()!;
											all.push({id: Math.max(...all.map((x) => x.id)) + 1, word_from: w.i, word_to: a.word_to, layout: null, note: '', ai_request: ''});
											a.word_to = prev.i;
											a.layout = null;
										})
								: undefined
						}
					/>
				) : sel && sel.kind === 'clip' && rt.clips.find((c) => c.id === sel.id) ? (
					<ClipPanel
						clip={rt.clips.find((c) => c.id === sel.id)!}
						idx={rt.clips.findIndex((c) => c.id === sel.id)}
						total={rt.clips.length}
						onSeek={seek}
						onRate={(r) => setClipRate(rt.clips.find((x) => x.id === sel.id)!, r)}
						onZoom={(z) => setClipZoom(rt.clips.find((x) => x.id === sel.id)!, z)}
						face={faceNow ? {x: faceNow.x + faceNow.w / 2, y: faceNow.y + faceNow.h / 2} : null}
						onDelete={() => {
							const c = rt.clips.find((x) => x.id === sel.id)!;
							if (!confirm('Xoá cả đoạn footage này? (hoàn tác được, khôi phục ở tab Lời thoại)')) return;
							applyCuts(addCut(curCuts(), c.in, c.out, '(xoá đoạn)'));
							setSel(null);
						}}
					/>
				) : sel && sel.kind === 'sounds' && selItem ? (
					<SoundPanel
						key={'s' + sel.id}
						item={selItem}
						resolvedItem={rStart.get(`sounds:${sel.id}`)}
						tl={tl}
						edit={editItem('sounds', sel.id)}
						onSeek={seek}
						onDelete={() => {
							mutate((t) => {
								const arr = items(t, 'sounds');
								arr.splice(
									arr.findIndex((x) => x.id === sel.id),
									1,
								);
							});
							setSel(null);
						}}
					/>
				) : sel && sel.kind === 'caption' ? (
					<CaptionPanel tl={tl} page={sel.id} edit={mutate} onSeek={seek} />
				) : sel && selItem ? (
					<PropsPanel
						key={sel.kind + sel.id}
						kind={sel.kind as Kind}
						item={selItem}
						resolvedItem={rStart.get(`${sel.kind}:${sel.id}`)}
						tl={tl}
						cat={cat}
						brand={init.brand}
						resolved={resolved}
						edit={editItem(sel.kind as Kind, sel.id)}
						onSeek={seek}
						onSaveMau={saveMau}
						onDelete={() => {
							if (!confirm('Xoá phần tử này? (vẫn hoàn tác được)')) return;
							mutate((t) => {
								const arr = items(t, sel.kind as Kind);
								arr.splice(
									arr.findIndex((x) => x.id === sel.id),
									1,
								);
							});
							setSel(null);
						}}
					/>
				) : (
					<div className="props empty">
						<div className="p-title">Chọn một chữ hoặc đồ hoạ</div>
						<p className="hint">Bấm thẳng vào chữ / graphic trên video (hoặc trong danh sách, trên timeline) để chỉnh.</p>
						<p className="hint">Kéo để di chuyển, kéo góc để phóng to / thu nhỏ. Giữ Shift để bỏ hút vào đường gióng.</p>
						<p className="hint">Mọi chỉnh sửa ở đây không tốn token. Bấm Lưu rồi Xuất video để ra bản mới.</p>
						<section>
							<div className="p-sec">Tốc độ cả video</div>
							<div className="presets">
								{[1, 1.1, 1.15, 1.2, 1.25, 1.3].map((v) => (
									<button key={v} className={'pill' + (Math.abs((tl.editor?.speed ?? 1) - v) < 0.001 ? ' on' : '')} disabled={cutting} onClick={() => setGlobalSpeed(v)}>
										{v}×
									</button>
								))}
							</div>
							<div className="hint">Giọng giữ cao độ; chữ, đồ hoạ, phụ đề tự khớp lại. Đoạn nào đã chỉnh tốc độ riêng thì giữ tốc độ riêng.</div>
						</section>
						<section>
							<div className="p-sec">Gợi ý đồ hoạ theo lời nói</div>
							<div className="hint">Số liệu → số to, nhắc công cụ → logo, liệt kê → nhãn cộng dồn, câu mở đầu → tiêu đề. Không đè phần bạn đã chỉnh.</div>
							<div className="row gap-s">
								<select style={{width: 110}} value={mucDo} onChange={(e) => setMucDo(e.target.value)}>
									<option value="it">Ít</option>
									<option value="vua">Vừa</option>
									<option value="nhieu">Nhiều</option>
								</select>
								<button className="btn small" disabled={autoBusy} onClick={runSuggest}>
									<Icon n="sparkle" size={13} /> Gợi ý
								</button>
							</div>
						</section>
						<section>
							<div className="p-sec">Kiểm tra chất lượng</div>
							<div className="row gap-s">
								<button className="btn small" disabled={autoBusy} onClick={() => runQa(false)}>
									Kiểm tra
								</button>
								<button className="btn small" disabled={autoBusy} onClick={() => runQa(true)}>
									Kiểm tra & tự sửa
								</button>
							</div>
							{qaRes ? (
								<div className="qa-box">
									<div className="qa-score">
										<b>{qaRes.score}</b>/100{qaRes.before !== undefined ? <span className="dim"> · trước khi sửa {qaRes.before}</span> : null}
									</div>
									{qaRes.done?.length ? <div className="hint">Đã sửa: {qaRes.done.join(' · ')}</div> : null}
									{qaRes.issues.map((i, k) => (
										<button key={k} className={'qa-item ' + i.muc} onClick={() => i.t !== null && seek(i.t)}>
											<span className="qa-dot" />
											<span className="grow">{i.msg}</span>
											{i.t !== null ? <span className="dim small">{fmt(i.t).slice(0, 5)}</span> : null}
										</button>
									))}
									{!qaRes.issues.length ? <div className="hint">Không còn lỗi kỹ thuật.</div> : null}
								</div>
							) : null}
						</section>
						<section>
							<div className="p-sec">Template cả video</div>
							<div className="hint">Áp bộ khung dựng sẵn: tự co giãn theo độ dài video, bám vào câu nói. Phần bạn tự thêm giữ nguyên.</div>
							{tpls.map((t) => (
								<div key={t.id} className="tpl-row">
									<span className="grow">
										{t.ten} <span className="dim small">· {t.n} đồ hoạ · {t.aspect}</span>
									</span>
									<button className="btn small" disabled={autoBusy} onClick={() => applyTpl(t.id, t.ten)}>
										Áp
									</button>
								</div>
							))}
							{!tpls.length ? <div className="hint">Chưa có template nào.</div> : null}
							<button className="link small top-s" onClick={saveTpl}>
								<Icon n="plus" size={12} /> Lưu dự án này thành template
							</button>
						</section>
					</div>
				)}
				<div className="renders">
					<div className="row between">
						<div className="p-sec">Bản đã xuất</div>
						<span className="row gap-s">
							<button className="link" onClick={takeCover} title="Chụp khung đang xem (đủ chữ, đồ hoạ) làm ảnh bìa PNG 1080×1920">
								<Icon n="camera" size={13} /> Ảnh bìa
							</button>
							<button className="link" onClick={() => doRender(true)} disabled={job?.status === 'dang'} title="Bản nhỏ 540×960, nhanh hơn">
								Xem thử
							</button>
						</span>
					</div>
					{job ? (
						<div className={'job ' + job.status}>
							{job.kind === 'ban-giao'
								? job.status === 'dang'
									? `Bàn giao: ${job.buoc}…`
									: job.status === 'xong'
										? `Đã duyệt + xuất output/final.mp4 (${job.sec}s).${job.drive ? ' Đã gom bộ bàn giao — nói với Claude “đẩy clip này lên Drive” để hoàn tất.' : ' Studio chưa nối Drive — gửi file final.mp4 thủ công.'}`
										: `Bàn giao lỗi ở bước: ${job.buoc}`
								: job.status === 'dang'
									? `Đang xuất ${job.file.split('/').pop()}…`
									: job.status === 'xong'
										? `Xong ${job.file.split('/').pop()} (${job.sec}s)`
										: 'Xuất lỗi'}
							{job.status === 'loi' ? <pre>{job.log.slice(-800)}</pre> : null}
						</div>
					) : null}
					{renders.map((r) => (
						<a key={r.file} className="rnd" href={'/' + r.file} target="_blank" rel="noreferrer">
							{r.file.split('/').pop()} <span className="dim">· {r.at} · {r.mb} MB</span>
						</a>
					))}
					{!renders.length && !job ? <div className="hint">Chưa có bản nào.</div> : null}
				</div>
			</aside>

			<div className="splitter" onPointerDown={splitDrag} title="Kéo để đổi chiều cao timeline" />

			<footer className="bottom">
				<TimelineView
					tl={tl}
					resolved={resolved}
					time={time}
					sel={sel}
					pps={pps}
					setPps={setPps}
					onSeek={seek}
					onSelect={pick}
					multi={multi}
					onDropAt={dropAt}
					onCutMarker={(t, x, y) => setCutMenu({t, x, y})}
					onCtx={(b, x, y) => {
						if (['graphics', 'broll', 'sounds', 'caption', 'scene', 'clip'].includes(b.kind)) setSel({kind: b.kind as Kind, id: b.id});
						setCtx({x, y, ...b});
					}}
					onAdd={onAddRow}
					onCapTime={capTime}
					onClipTrim={clipTrim}
					fxAt={fxAt}
					sceneBlocks={sr.map((sc) => {
						const m = members(sc);
						const n = layoutName(sc, m);
						return {id: sc.id, start: sc.start, end: sc.end, label: n, cls: layoutColor(n), edited: m.some((x) => x.it.edited)};
					})}
					onMove={(kind, id, ns, cur) =>
						multi.length > 1 && multi.includes(`${kind}:${id}`)
							? shiftMany(multi, ns - cur.start)
							: mutate((t) => {
							const it = findItem(t, kind, id);
							if (it) moveTo(t, kind, it, ns, cur.start, cur.end);
						})
					}
					onResize={(kind, id, ne, cur) =>
						mutate((t) => {
							const it = findItem(t, kind, id);
							if (it) resizeTo(t, kind, it, cur.start, ne);
						})
					}
					onResizeStart={(kind, id, ns, cur) =>
						mutate((t) => {
							const it = findItem(t, kind, id);
							if (!it) return;
							moveTo(t, kind, it, ns, cur.start, cur.end);
							const it2 = findItem(t, kind, id)!;
							resizeTo(t, kind, it2, ns, cur.end);
						})
					}
				/>
			</footer>
			{sbOpen ? (
				<Storyboard
					tl={tl}
					resolved={resolved}
					cat={cat}
					scenes={sr}
					members={members}
					start={sbOpen.start}
					onClose={() => setSbOpen(null)}
					onApply={(sc, v) => applySceneLayout(sc, v)}
					onAsk={(sc, text) => mutate((t) => void (scenesOf(t).find((x) => x.id === sc.id)!.ai_request = text))}
					onSeek={seek}
				/>
			) : null}
			{colorOpen ? (
				<ColorModal
					tl={tl}
					resolved={resolved}
					brand={init.brand}
					scenes={sr}
					members={members}
					onClose={() => setColorOpen(false)}
					onApply={(palette, colors) => mutate((t) => void (t.theme = {palette, colors}))}
				/>
			) : null}
			{bgOpen ? (
				<div className="modal-bg" onPointerDown={(e) => e.target === e.currentTarget && setBgOpen(false)}>
					<div className="modal handover-m">
						<div className="m-head">
							<div>
								<div className="m-title">Bàn giao video</div>
								<div className="hint">Lưu bản đang sửa → ghi nhận duyệt (Sheet) → xuất bản cuối 1080×1920 (output/final.mp4) → gom bộ bàn giao cho Drive nếu studio đã nối Drive.</div>
							</div>
							<button className="icon" onClick={() => setBgOpen(false)}>
								<Icon n="x" />
							</button>
						</div>
						<div className="props">
							<label className="field">
								<div className="f-label">Người duyệt</div>
								<input value={bgNguoi} placeholder="Tên người duyệt" onChange={(e) => setBgNguoi(e.target.value)} />
							</label>
							<label className="field">
								<div className="f-label">Góp ý kèm (không bắt buộc)</div>
								<textarea rows={2} value={bgGopY} onChange={(e) => setBgGopY(e.target.value)} />
							</label>
							<div className="hint">Chỉ bấm khi người có quyền đã xem và đồng ý bản này. Xuất bản cuối mất vài phút.</div>
						</div>
						<div className="row between m-foot">
							<span />
							<span className="row gap-s">
								<button className="btn ghost" onClick={() => setBgOpen(false)}>
									Huỷ
								</button>
								<button className="btn export" onClick={doHandover}>
									Duyệt & xuất bản cuối
								</button>
							</span>
						</div>
					</div>
				</div>
			) : null}
			{ctx ? (
				<div className="modal-bg clear" onPointerDown={(e) => e.target === e.currentTarget && setCtx(null)} onContextMenu={(e) => (e.preventDefault(), setCtx(null))}>
					<div className="ctx-menu" style={{left: Math.min(ctx.x, window.innerWidth - 230), top: Math.min(ctx.y, window.innerHeight - 260)}} onClick={() => setCtx(null)}>
						{['graphics', 'broll', 'sounds'].includes(ctx.kind) ? (
							<>
								<button onClick={() => setRightTab('chinh')}>Sửa thuộc tính</button>
								<button onClick={() => dupItem(ctx.kind as Kind, ctx.id)}>
									Nhân bản <kbd>⌘D</kbd>
								</button>
								<button onClick={() => toggleHide(ctx.kind as Kind, ctx.id)}>{hidden.has(`${ctx.kind}:${ctx.id}`) ? 'Hiện lại' : 'Ẩn'}</button>
								<button onClick={() => toggleLock(ctx.kind as Kind, ctx.id)}>{findItem(tl, ctx.kind as Kind, ctx.id)?.locked ? 'Mở khoá' : 'Khoá (AI không sửa)'}</button>
								{ctx.kind === 'graphics' ? <button onClick={saveMau}>Lưu thành mẫu</button> : null}
								<hr />
								<button className="danger" onClick={() => delItem(ctx.kind as Kind, ctx.id)}>
									Xoá <kbd>Del</kbd>
								</button>
							</>
						) : ctx.kind === 'clip' ? (
							<>
								<button onClick={() => setRightTab('chinh')}>Tốc độ, khung hình…</button>
								<button onClick={() => splitClipAt(time)} disabled={!(time > ctx.start + 0.1 && time < ctx.end - 0.1)}>
									Tách tại đầu phát <kbd>S</kbd>
								</button>
								<hr />
								<button
									className="danger"
									onClick={() => {
										const c = rt.clips.find((x) => x.id === ctx.id);
										if (c && confirm('Xoá cả đoạn footage này? (hoàn tác được)')) applyCuts(addCut(curCuts(), c.in, c.out, '(xoá đoạn)'));
									}}
								>
									Xoá đoạn
								</button>
							</>
						) : ctx.kind === 'caption' ? (
							<>
								<button onClick={() => setRightTab('chinh')}>Sửa chữ</button>
								<button onClick={() => setRightTab('phu-de')}>Kiểu phụ đề…</button>
								<hr />
								<button className="danger" onClick={() => delCaptionPage(ctx.id)}>
									Xoá trang phụ đề này
								</button>
							</>
						) : ctx.kind === 'scene' ? (
							<>
								<button onClick={() => setSbOpen({start: ctx.id})}>Đổi bố cục…</button>
								<button onClick={() => setRightTab('chinh')}>Ghi chú cho Claude…</button>
								<button onClick={() => splitSceneAt(time)} disabled={!(time > ctx.start + 0.3 && time < ctx.end - 0.3)}>
									Tách tại đầu phát <kbd>S</kbd>
								</button>
								<button onClick={() => mergeSceneNext(ctx.id)}>Gộp với cảnh sau</button>
							</>
						) : null}
					</div>
				</div>
			) : null}
			{addMenu ? (
				<div className="modal-bg clear" onPointerDown={(e) => e.target === e.currentTarget && setAddMenu(null)}>
					<div className="ctx-menu add" style={{left: Math.min(addMenu.x, window.innerWidth - 250), top: Math.max(10, Math.min(addMenu.y - 120, window.innerHeight - 380))}} onClick={() => setAddMenu(null)}>
						<div className="ctx-h">
							{addMenu.row === 'Chữ thêm' ? 'Thêm chữ' : 'Thêm đồ hoạ'} tại {fmt(addMenu.t).slice(0, 8)}
						</div>
						{(addMenu.row === 'Chữ thêm' ? TEXT_TYPES : GFX_TYPES).map((k) => (
							<button key={k} onClick={() => addGraphic(k, addMenu.t)} title={cat[k].mo_ta}>
								{typeVi(k)}
							</button>
						))}
						{mau.length ? (
							<>
								<hr />
								<div className="ctx-h">Mẫu đã lưu</div>
								{mau.map((m) => (
									<button key={'m' + m.id} onClick={() => (seek(addMenu.t), insertMau(m))}>
										{m.ten}
									</button>
								))}
							</>
						) : null}
					</div>
				</div>
			) : null}
			{cutMenu ? (
				<div className="modal-bg clear" onPointerDown={(e) => e.target === e.currentTarget && setCutMenu(null)}>
					<div className="fx-menu" style={{left: Math.min(cutMenu.x, window.innerWidth - 250), top: Math.max(10, cutMenu.y - 330)}}>
						<div className="p-sec">Chuyển cảnh ở {fmt(cutMenu.t)}</div>
						{FX.map((k) => (
							<button key={k} className={'fx-item' + (fxAt(cutMenu.t) === typeVi(k) ? ' on' : '')} onClick={() => (setTransition(cutMenu.t, k), setCutMenu(null))}>
								{typeVi(k).replace('Chuyển cảnh ', '')}
							</button>
						))}
						<button className="fx-item none" onClick={() => (setTransition(cutMenu.t, null), setCutMenu(null))}>
							Không chuyển cảnh (cắt thẳng)
						</button>
					</div>
				</div>
			) : null}
			{busy ? <div className="toast">{busy}</div> : null}
		</div>
	);
};

api('/api/state')
	.then((s: State) => createRoot(document.getElementById('root')!).render(<App init={s} />))
	.catch((e) => {
		document.getElementById('root')!.innerHTML = `<pre style="color:#c00;padding:24px">Không tải được dự án: ${e.message}</pre>`;
	});
