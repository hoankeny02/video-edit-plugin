// Lớp phủ trên khung xem trước: đo khung từng đồ hoạ (data-gid), bấm để chọn,
// kéo thân để dời, kéo 4 góc để phóng to/thu nhỏ, đường gióng hút (giữ Shift để tắt).
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Icon} from './icons';

export type Box = {id: number; x: number; y: number; w: number; h: number}; // tỉ lệ khung 0–1

type Drag = {mode: 'move' | 'scale'; id: number; px0: number; py0: number; box: Box; el: HTMLElement; orig: string; dx: number; dy: number; k: number; group: {el: HTMLElement; orig: string; id: number}[]};

type Props = {
	frameRef: React.RefObject<HTMLDivElement | null>;
	selected: number | null;
	measureKey: string; // đổi khi cần đo lại (khung hình, bản dựng)
	paused: boolean;
	safe: boolean;
	onSelect: (id: number | null, shift?: boolean) => void;
	multi?: number[];
	onMoveMany?: (ids: number[], dx: number, dy: number) => void;
	onMove: (id: number, dx: number, dy: number) => void; // tỉ lệ khung
	onScale: (id: number, k: number) => void;
	face?: {x: number; y: number; w: number; h: number} | null;
};

const SNAP_PX = 6;

const measure = (frame: HTMLDivElement): Box[] => {
	const fr = frame.getBoundingClientRect();
	if (!fr.width) return [];
	const out: Box[] = [];
	frame.querySelectorAll<HTMLElement>('[data-gid]').forEach((el) => {
		let l = Infinity;
		let t = Infinity;
		let r = -Infinity;
		let b = -Infinity;
		const nodes = el.querySelectorAll<HTMLElement>('*');
		for (let k = 0; k < nodes.length && k < 600; k++) {
			const n = nodes[k];
			if (n.tagName === 'STYLE') continue;
			const rc = n.getBoundingClientRect();
			if (rc.width < 1 || rc.height < 1) continue;
			if (rc.width >= fr.width * 0.97 && rc.height >= fr.height * 0.97) continue; // lớp phủ cả khung (nền mờ…)
			// lớp cả khung nhưng đã bị thu nhỏ/xoay bằng biến đổi → so kích thước bố cục (không tính transform)
			if (n.offsetWidth && el.offsetWidth && n.offsetWidth >= el.offsetWidth * 0.97 && n.offsetHeight >= el.offsetHeight * 0.97) continue;
			const cs = getComputedStyle(n);
			if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
			l = Math.min(l, rc.left);
			t = Math.min(t, rc.top);
			r = Math.max(r, rc.right);
			b = Math.max(b, rc.bottom);
		}
		if (r <= l || b <= t) return;
		l = Math.max(l, fr.left);
		t = Math.max(t, fr.top);
		r = Math.min(r, fr.right);
		b = Math.min(b, fr.bottom);
		if (r - l < 2 || b - t < 2) return;
		out.push({id: Number(el.dataset.gid), x: (l - fr.left) / fr.width, y: (t - fr.top) / fr.height, w: (r - l) / fr.width, h: (b - t) / fr.height});
	});
	return out;
};

export const Overlay: React.FC<Props> = ({frameRef, selected, measureKey, paused, safe, onSelect, onMove, onScale, face, multi = [], onMoveMany}) => {
	const [boxes, setBoxes] = useState<Box[]>([]);
	const [drag, setDrag] = useState<Drag | null>(null);
	const [guides, setGuides] = useState<{v: number[]; h: number[]}>({v: [], h: []});
	const layer = useRef<HTMLDivElement>(null);

	const remeasure = useCallback(() => {
		const f = frameRef.current;
		if (f) setBoxes(measure(f));
	}, [frameRef]);

	useEffect(() => {
		if (!paused) {
			setBoxes([]);
			return;
		}
		let a = 0;
		let b = 0;
		a = requestAnimationFrame(() => (b = requestAnimationFrame(remeasure)));
		const late = window.setTimeout(remeasure, 350); // ảnh / font tải xong
		return () => {
			cancelAnimationFrame(a);
			cancelAnimationFrame(b);
			window.clearTimeout(late);
		};
	}, [measureKey, paused, remeasure]);

	const frameSize = () => {
		const r = frameRef.current!.getBoundingClientRect();
		return {W: r.width, H: r.height, L: r.left, T: r.top};
	};

	const hit = (nx: number, ny: number) =>
		boxes
			.filter((b) => nx >= b.x && nx <= b.x + b.w && ny >= b.y && ny <= b.y + b.h)
			.sort((p, q) => p.w * p.h - q.w * q.h)[0];

	const down = (e: React.PointerEvent, mode?: 'scale') => {
		const {W, H, L, T} = frameSize();
		const nx = (e.clientX - L) / W;
		const ny = (e.clientY - T) / H;
		let box = mode === 'scale' ? boxes.find((b) => b.id === selected) : hit(nx, ny);
		if (!box) {
			onSelect(null);
			return;
		}
		e.stopPropagation();
		if (e.shiftKey && !mode) {
			onSelect(box.id, true); // Shift+bấm: thêm/bớt khỏi nhóm chọn
			return;
		}
		const inGroup = multi.length > 1 && multi.includes(box.id);
		if (box.id !== selected && !inGroup) onSelect(box.id);
		const el = frameRef.current!.querySelector<HTMLElement>(`[data-gid="${box.id}"]`);
		if (!el) return;
		try {
			(layer.current as HTMLElement).setPointerCapture(e.pointerId);
		} catch {
			/* con trỏ giả lập */
		}
		const group = inGroup && !mode
			? multi
					.filter((id) => id !== box.id)
					.map((id) => ({id, el: frameRef.current!.querySelector<HTMLElement>(`[data-gid="${id}"]`)}))
					.filter((g): g is {id: number; el: HTMLElement} => Boolean(g.el))
					.map((g) => ({...g, orig: g.el.style.transform}))
			: [];
		setDrag({mode: mode ?? 'move', id: box.id, px0: e.clientX, py0: e.clientY, box, el, orig: el.style.transform, dx: 0, dy: 0, k: 1, group});
	};

	const move = (e: React.PointerEvent) => {
		if (!drag) return;
		const {W, H} = frameSize();
		const b = drag.box;
		if (drag.mode === 'move') {
			let dx = (e.clientX - drag.px0) / W;
			let dy = (e.clientY - drag.py0) / H;
			const v: number[] = [];
			const h: number[] = [];
			if (!e.shiftKey) {
				// đường gióng: giữa khung, mép vùng an toàn, tâm các phần tử khác
				const others = boxes.filter((o) => o.id !== b.id);
				const tx = [0.5, 0.06, 0.94, ...others.map((o) => o.x + o.w / 2)];
				const ty = [0.5, 0.08, 0.8, ...others.map((o) => o.y + o.h / 2)];
				const cx = b.x + dx;
				const cy = b.y + dy;
				const xs = [cx, cx + b.w / 2, cx + b.w];
				const ys = [cy, cy + b.h / 2, cy + b.h];
				let best = SNAP_PX / W;
				let sx = 0;
				for (const t of tx)
					for (const xv of xs)
						if (Math.abs(t - xv) < best) {
							best = Math.abs(t - xv);
							sx = t - xv;
							v.splice(0, v.length, t);
						}
				dx += sx;
				best = SNAP_PX / H;
				let sy = 0;
				for (const t of ty)
					for (const yv of ys)
						if (Math.abs(t - yv) < best) {
							best = Math.abs(t - yv);
							sy = t - yv;
							h.splice(0, h.length, t);
						}
				dy += sy;
			}
			setGuides({v, h});
			drag.el.style.transform = `translate(${dx * W}px, ${dy * H}px) ${drag.orig}`;
			for (const g of drag.group) g.el.style.transform = `translate(${dx * W}px, ${dy * H}px) ${g.orig}`;
			setDrag({...drag, dx, dy});
		} else {
			const cx = (b.x + b.w / 2) * W;
			const cy = (b.y + b.h / 2) * H;
			const {L, T} = frameSize();
			const d0 = Math.hypot(drag.px0 - L - cx, drag.py0 - T - cy) || 1;
			const d1 = Math.hypot(e.clientX - L - cx, e.clientY - T - cy);
			const k = Math.max(0.2, Math.min(5, d1 / d0));
			drag.el.style.transformOrigin = `${(b.x + b.w / 2) * 100}% ${(b.y + b.h / 2) * 100}%`;
			drag.el.style.transform = `${drag.orig} scale(${k})`;
			setDrag({...drag, k});
		}
	};

	const up = () => {
		if (!drag) return;
		const d = drag;
		setDrag(null);
		setGuides({v: [], h: []});
		d.el.style.transform = d.orig;
		d.el.style.transformOrigin = '';
		for (const g of d.group) g.el.style.transform = g.orig;
		const moved = Math.abs(d.dx) > 0.001 || Math.abs(d.dy) > 0.001;
		if (d.mode === 'move' && moved && d.group.length && onMoveMany) onMoveMany([d.id, ...d.group.map((g) => g.id)], d.dx, d.dy);
		else if (d.mode === 'move' && moved) onMove(d.id, d.dx, d.dy);
		if (d.mode === 'scale' && Math.abs(d.k - 1) > 0.01) onScale(d.id, d.k);
	};

	const shown = boxes.map((b) => {
		if (drag && drag.mode === 'move' && drag.group.some((g) => g.id === b.id)) return {...b, x: b.x + drag.dx, y: b.y + drag.dy};
		if (!drag || drag.id !== b.id) return b;
		if (drag.mode === 'move') return {...b, x: b.x + drag.dx, y: b.y + drag.dy};
		const cx = b.x + b.w / 2;
		const cy = b.y + b.h / 2;
		return {...b, x: cx - (b.w * drag.k) / 2, y: cy - (b.h * drag.k) / 2, w: b.w * drag.k, h: b.h * drag.k};
	});
	const selBox = shown.find((b) => b.id === selected);
	// chữ/đồ hoạ che mặt: phần giao ≥ 20% diện tích mặt
	const covers = (b: Box) => {
		if (!face) return false;
		const ix = Math.max(0, Math.min(b.x + b.w, face.x + face.w) - Math.max(b.x, face.x));
		const iy = Math.max(0, Math.min(b.y + b.h, face.y + face.h) - Math.max(b.y, face.y));
		return ix * iy >= face.w * face.h * 0.2;
	};
	const anyCover = paused && shown.some(covers);

	return (
		<div ref={layer} className={'overlay' + (paused ? '' : ' playing')} onPointerDown={(e) => down(e)} onPointerMove={move} onPointerUp={up}>
			{safe ? (
				<div className="safe">
					<div className="s-top" />
					<div className="s-bottom" />
					<div className="s-right" />
				</div>
			) : null}
			{shown.map((b) => (
				<div key={b.id} className={'ov-box' + (b.id === selected || (multi.length > 1 && multi.includes(b.id)) ? ' on' : '') + (covers(b) ? ' warn' : '')} style={{left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`}} />
			))}
			{selBox
				? (['nw', 'ne', 'sw', 'se'] as const).map((c) => (
						<div
							key={c}
							className={'ov-corner ' + c}
							style={{left: `${(selBox.x + (c.endsWith('e') ? selBox.w : 0)) * 100}%`, top: `${(selBox.y + (c.startsWith('s') ? selBox.h : 0)) * 100}%`}}
							onPointerDown={(e) => down(e, 'scale')}
						/>
					))
				: null}
			{face && paused ? <div className="ov-face" style={{left: `${face.x * 100}%`, top: `${face.y * 100}%`, width: `${face.w * 100}%`, height: `${face.h * 100}%`}} /> : null}
			{anyCover ? <div className="ov-note warn">Chữ / đồ hoạ đang che mặt</div> : null}
			{guides.v.map((x) => (
				<div key={'v' + x} className="guide v" style={{left: `${x * 100}%`}} />
			))}
			{guides.h.map((y) => (
				<div key={'h' + y} className="guide h" style={{top: `${y * 100}%`}} />
			))}
			{selected !== null && paused && !selBox && boxes.length >= 0 ? <div className="ov-note">Phần tử đang chọn không hiện ở thời điểm này</div> : null}
		</div>
	);
};
