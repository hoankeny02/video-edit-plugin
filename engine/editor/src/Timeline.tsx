// Timeline phía dưới: các lớp Footage · B-roll · Graphic · Chữ · Phụ đề · Tiếng hiệu ứng.
// Kéo thân = dời phần tử; kéo mép phải = đổi điểm kết thúc. Bấm thước / chỗ trống = tua.
import React, {useRef, useState} from 'react';
import type {Kind, RawTimeline, Resolved, Sel} from './model';
import {fmt, hidKey} from './model';
import {typeVi} from './labels';
import {Icon} from './icons';

type Block = {key: string; kind: Kind | 'caption' | 'clip' | 'sfx' | 'scene'; id: number; start: number; end: number; label: string; cls: string; edited?: boolean; hidden?: boolean; locked?: boolean};

type Props = {
	tl: RawTimeline;
	resolved: Resolved;
	time: number;
	sel: Sel;
	pps: number;
	onSeek: (t: number) => void;
	onSelect: (s: Sel, shift?: boolean) => void;
	multi?: string[];
	onMove: (kind: Kind, id: number, newStart: number, cur: {start: number; end: number}) => void;
	onResize: (kind: Kind, id: number, newEnd: number, cur: {start: number; end: number}) => void;
	onResizeStart: (kind: Kind, id: number, newStart: number, cur: {start: number; end: number}) => void;
	setPps: (v: number) => void;
	onDropAt: (t: number, dt: DataTransfer) => void;
	sceneBlocks: {id: number; start: number; end: number; label: string; cls: string; edited?: boolean}[];
	onCutMarker: (t: number, x: number, y: number) => void;
	onClipTrim: (id: number, edge: 'start' | 'end', delta: number) => void;
	fxAt: (t: number) => string | null;
	onCtx: (b: {kind: string; id: number; start: number; end: number}, x: number, y: number) => void;
	onAdd: (row: string, t: number, x: number, y: number) => void;
	onCapTime: (page: number, start: number, end: number) => void;
};

const LABEL_W = 92;
// Hàng nào thêm được gì (nút + ở đầu hàng / nhấp đúp chỗ trống)
const ADDABLE: Record<string, string> = {
	Cảnh: 'Tách cảnh tại đầu phát',
	'Chữ thêm': 'Thêm chữ tại đầu phát',
	Graphic: 'Thêm đồ hoạ tại đầu phát',
	'B-roll': 'Thêm B-roll từ kho',
	Footage: 'Tách đoạn tại đầu phát',
	'Âm thanh': 'Thêm tiếng hiệu ứng từ kho',
};

export const TimelineView: React.FC<Props> = ({tl, resolved, time, sel, pps, onSeek, onSelect, onMove, onResize, onResizeStart, setPps, onDropAt, sceneBlocks, onCutMarker, onClipTrim, fxAt, multi = [], onCtx, onAdd, onCapTime}) => {
	const r = resolved.timeline;
	const dur = r.duration;
	const width = Math.max(600, dur * pps);
	const scroller = useRef<HTMLDivElement>(null);
	const [dropT, setDropT] = useState<number | null>(null);
	const [drag, setDrag] = useState<null | {b: Block; mode: 'move' | 'end' | 'start'; x0: number; dx: number}>(null);
	const rawById = (kind: Kind) => new Map(((tl as unknown as Record<string, {id: number; track?: string; edited?: boolean; locked?: boolean}[]>)[kind] ?? []).map((x) => [x.id, x]));
	const graw = rawById('graphics');
	const braw = rawById('broll');
	const hidden = new Set(tl.editor?.hidden ?? []);

	const gfxRow = (track: 'graphic' | 'chu') =>
		(r.graphics ?? [])
			.filter((g) => (graw.get(g.id)?.track ?? 'graphic') === track)
			.map((g) => {
				const p = g.props as Record<string, unknown>;
				const txt = String(p.text ?? p.title ?? '').replace(/\n/g, ' ');
				return {key: 'g' + g.id, kind: 'graphics' as const, id: g.id, start: g.start, end: g.end, label: txt || typeVi(g.type), cls: track === 'chu' ? 'b-chu' : 'b-gfx', edited: graw.get(g.id)?.edited, locked: graw.get(g.id)?.locked};
			});
	const rows: {name: string; blocks: Block[]}[] = [
		{name: 'Cảnh', blocks: sceneBlocks.map((b) => ({key: 'sc' + b.id, kind: 'scene' as const, id: b.id, start: b.start, end: b.end, label: b.label, cls: 'b-scene ' + b.cls, edited: b.edited}))},
		{name: 'Chữ', blocks: (r.captions?.pages ?? []).map((pg, k) => ({key: 'p' + k, kind: 'caption', id: k, start: pg.start, end: pg.end, label: pg.lines.flat().map((w) => w.w).join(' '), cls: 'b-cap'}))},
		{name: 'Chữ thêm', blocks: gfxRow('chu')},
		{name: 'Graphic', blocks: gfxRow('graphic')},
		{
			name: 'B-roll',
			blocks: [
				...(r.broll ?? []).map((b) => ({key: 'b' + b.id, kind: 'broll' as const, id: b.id, start: b.start, end: b.end, label: String(b.file).split('/').pop() ?? '', cls: 'b-broll', edited: braw.get(b.id)?.edited, locked: braw.get(b.id)?.locked})),
				...(tl.broll ?? []).filter((b) => hidden.has(hidKey('broll', b.id))).map((b) => ({key: 'bh' + b.id, kind: 'broll' as const, id: b.id, start: Number(b.start ?? 0), end: Number(b.end ?? 1), label: 'đang ẩn', cls: 'b-broll', hidden: true})),
			],
		},
		{name: 'Footage', blocks: r.clips.map((c) => ({key: 'c' + c.id, kind: 'clip', id: c.id, start: c.at, end: c.at + (c.out - c.in) / (c.rate ?? 1), label: `Đoạn ${c.id}${c.rate && c.rate !== 1 ? ` · ${c.rate}×` : ''}${c.zoom ? ' · zoom' : ''} · gốc ${fmt(c.in)}`, cls: 'b-clip'}))},
		{
			name: 'Âm thanh',
			blocks: (r.sfx_events ?? []).map((e) =>
				e.id >= 100000
					? {key: 'so' + e.id, kind: 'sounds' as const, id: e.id - 100000, start: e.start, end: e.start + Math.max(0.3, e.dur), label: String(e.file).split('/').pop()?.replace(/\.\w+$/, '') ?? '', cls: 'b-snd', edited: true}
					: {key: 's' + e.id + e.start, kind: 'sfx' as const, id: e.id, start: e.start, end: e.start + Math.max(0.25, e.dur), label: `${String(e.file).split('/').pop()?.replace(/\.\w+$/, '')} · theo ${typeVi(e.type)}`, cls: 'b-sfx'},
			),
		},
		...(r.music ? [{name: 'Nhạc', blocks: [{key: 'music', kind: 'sfx' as const, id: -1, start: 0, end: dur, label: String(r.music.file).split('/').pop(), cls: 'b-music'}]}] : []),
	];
	const nItems = (r.graphics?.length ?? 0) + (r.broll?.length ?? 0) + (r.captions?.pages?.length ?? 0);

	const tAt = (clientX: number) => {
		const el = scroller.current!;
		const x = clientX - el.getBoundingClientRect().left + el.scrollLeft - LABEL_W;
		return Math.max(0, Math.min(dur, x / pps));
	};

	const down = (e: React.PointerEvent, b: Block) => {
		e.stopPropagation();
		if (e.button === 2) return; // chuột phải: để menu ngữ cảnh xử lý
		if (e.shiftKey && (b.kind === 'graphics' || b.kind === 'broll' || b.kind === 'sounds')) {
			onSelect({kind: b.kind, id: b.id}, true);
			return;
		}
		if (b.kind === 'graphics' || b.kind === 'broll' || b.kind === 'caption' || b.kind === 'sounds' || b.kind === 'scene' || b.kind === 'clip') onSelect({kind: b.kind, id: b.id});
		if (b.kind === 'clip' || b.kind === 'caption') {
			const rc = (e.currentTarget as HTMLElement).getBoundingClientRect();
			const edge = rc.right - e.clientX < 8 ? 'end' : e.clientX - rc.left < 8 ? 'start' : null;
			if (!edge) {
				onSeek(tAt(e.clientX));
				return;
			}
			try {
				(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
			} catch {
				/* bỏ qua */
			}
			setDrag({b, mode: edge, x0: e.clientX, dx: 0});
			return;
		}
		if (b.kind !== 'graphics' && b.kind !== 'broll' && b.kind !== 'sounds') {
			onSeek(b.start + 0.02);
			return;
		}
		if (b.locked || b.hidden) return;
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const mode = b.kind === 'sounds' ? 'move' : rect.right - e.clientX < 8 ? 'end' : e.clientX - rect.left < 8 ? 'start' : 'move';
		try {
				(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
			} catch {
				/* bỏ qua */
			}
		setDrag({b, mode, x0: e.clientX, dx: 0});
	};
	const move = (e: React.PointerEvent) => {
		if (drag) setDrag({...drag, dx: e.clientX - drag.x0});
	};
	const up = () => {
		if (!drag) return;
		const {b, mode, dx} = drag;
		setDrag(null);
		if (Math.abs(dx) < 3) {
			onSeek(b.start + 0.02);
			return;
		}
		if (b.kind === 'clip') {
			if (mode !== 'move') onClipTrim(b.id, mode, dx / pps);
			return;
		}
		if (b.kind === 'caption') {
			if (mode === 'end') onCapTime(b.id, b.start, Math.max(b.start + 0.2, b.end + dx / pps));
			else if (mode === 'start') onCapTime(b.id, Math.min(b.end - 0.2, b.start + dx / pps), b.end);
			return;
		}
		const k = b.kind as Kind;
		if (mode === 'move') onMove(k, b.id, b.start + dx / pps, {start: b.start, end: b.end});
		else if (mode === 'end') onResize(k, b.id, b.end + dx / pps, {start: b.start, end: b.end});
		else onResizeStart(k, b.id, Math.min(b.end - 0.3, b.start + dx / pps), {start: b.start, end: b.end});
	};

	const ticks: number[] = [];
	const step = pps > 120 ? 1 : pps > 50 ? 2 : pps > 20 ? 5 : 10;
	for (let t = 0; t <= dur; t += step) ticks.push(t);

	const wheel = (e: React.WheelEvent) => {
		if (!(e.metaKey || e.ctrlKey)) return;
		e.preventDefault();
		setPps(Math.max(8, Math.min(240, pps * (e.deltaY < 0 ? 1.15 : 0.87))));
	};

	return (
		<div className="tl-wrap">
		<div className="tl-head">
			<b>Timeline</b>
			<span className="dim">
				{fmt(dur)} · {sceneBlocks.length} cảnh · {nItems} thành phần · {r.sfx_events?.length ?? 0} âm
			</span>
			<span className="kbd-hint">Kéo thân khối để dời · kéo hai đầu để đổi lúc hiện/tắt · ⌘ + lăn chuột để phóng to</span>
			<div className="sp" />
			<span className="dim small">Thu phóng</span>
			<input type="range" min={8} max={240} value={pps} onChange={(e) => setPps(Number(e.target.value))} />
		</div>
		<div className="timeline" ref={scroller} onPointerMove={move} onPointerUp={up} onWheel={wheel}>
			<div className="tl-inner" style={{width: width + LABEL_W}}>
				<div className="ruler" onPointerDown={(e) => onSeek(tAt(e.clientX))}>
					<div className="tl-label" />
					{ticks.map((t) => (
						<div key={t} className="tick" style={{left: LABEL_W + t * pps}}>
							{fmt(t).slice(0, 5)}
						</div>
					))}
				</div>
				{rows.map((row) => (
					<div
						key={row.name}
						className="track"
						onPointerDown={(e) => onSeek(tAt(e.clientX))}
						onDoubleClick={(e) => {
							if (ADDABLE[row.name] && (e.target as HTMLElement).classList.contains('track')) onAdd(row.name, tAt(e.clientX), e.clientX, e.clientY);
						}}
						onDragOver={(e) => {
							if (e.dataTransfer.types.includes('application/x-rbl-kho') || e.dataTransfer.types.includes('Files')) {
								e.preventDefault();
								setDropT(tAt(e.clientX));
							}
						}}
						onDragLeave={() => setDropT(null)}
						onDrop={(e) => {
							e.preventDefault();
							setDropT(null);
							onDropAt(tAt(e.clientX), e.dataTransfer);
						}}
					>
						<div className="tl-label">
							<span className="grow">{row.name}</span>
							{ADDABLE[row.name] ? (
								<button
									className="tl-add"
									title={ADDABLE[row.name]}
									onPointerDown={(e) => {
										e.stopPropagation();
										onAdd(row.name, time, e.clientX, e.clientY);
									}}
								>
									<Icon n="plus" size={12} />
								</button>
							) : null}
						</div>
						{row.blocks.map((b) => {
							let s = b.start;
							let en = b.end;
							if (drag && drag.b.key === b.key) {
								const d = drag.dx / pps;
								if (drag.mode === 'move') {
									s += d;
									en += d;
								} else if (drag.mode === 'end') en = Math.max(s + 0.3, en + d);
								else s = Math.min(en - 0.3, s + d);
							}
							const on = (sel && sel.kind === b.kind && sel.id === b.id) || multi.includes(`${b.kind}:${b.id}`);
							return (
								<div
									key={b.key}
									className={`blk ${b.cls}${on ? ' on' : ''}${b.edited ? ' edited' : ''}${b.hidden ? ' hid' : ''}${b.locked ? ' locked' : ''}`}
									style={{left: LABEL_W + s * pps, width: Math.max(4, (en - s) * pps)}}
									title={`${b.label}\n${fmt(b.start)} → ${fmt(b.end)}`}
									onPointerDown={(e) => down(e, b)}
									onContextMenu={(e) => {
										e.preventDefault();
										e.stopPropagation();
										if (b.kind !== 'sfx') onCtx({kind: b.kind, id: b.id, start: b.start, end: b.end}, e.clientX, e.clientY);
									}}
								>
									<span>{b.label}</span>
									{b.kind === 'graphics' || b.kind === 'broll' || b.kind === 'clip' || b.kind === 'caption' ? (
										<>
											<i className="grip l" />
											<i className="grip" />
										</>
									) : null}
								</div>
							);
						})}
					</div>
				))}
				<div className="playhead" style={{left: LABEL_W + time * pps}} />
				{r.clips.slice(1).map((c) => {
					const fx = fxAt(c.at);
					return (
						<button
							key={'cut' + c.id}
							className={'cut-mk' + (fx ? ' on' : '')}
							style={{left: LABEL_W + c.at * pps, top: 24 + rows.findIndex((x) => x.name === 'Footage') * 30 + 7}}
							title={fx ? `Chuyển cảnh: ${fx} — bấm để đổi` : 'Chỗ cắt — bấm để thêm chuyển cảnh'}
							onPointerDown={(e) => {
								e.stopPropagation();
								onCutMarker(c.at, e.clientX, e.clientY);
							}}
						>
							<Icon n="diamond" size={9} fill={Boolean(fx)} />
						</button>
					);
				})}
				{dropT !== null ? <div className="drop-line" style={{left: LABEL_W + dropT * pps}} /> : null}
			</div>
		</div>
		</div>
	);
};
