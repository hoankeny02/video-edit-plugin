// Tab "Lời thoại": cắt video bằng cách bôi chữ. Chữ bị cắt hiện gạch ngang (bấm để giữ lại).
// Bôi: bấm 1 chữ rồi Shift+bấm chữ khác, hoặc nhấn giữ và kéo qua các chữ.
import React, {useMemo, useState} from 'react';
import type {RawTimeline} from './model';
import {fmt, r3} from './model';
import {Icon} from './icons';

export type Cut = {id: number; start: number; end: number; reason?: string; text?: string; apply?: boolean; by?: string};
export type SrcWord = {i: number; w: string; start: number; end: number};

const END = /[.!?…]$/;

// Cắt [a, b] (giây gốc) → thêm 1 mục cắt
export const addCut = (cuts: Cut[], a: number, b: number, text: string): Cut[] => [
	...cuts,
	{id: Math.max(0, ...cuts.map((c) => c.id)) + 1, start: r3(a), end: r3(b), reason: text.startsWith('(') ? 'cắt trong editor ' + text : 'cắt trong editor', text: text.startsWith('(') ? '' : text, apply: true, by: 'tay'},
];

// Giữ lại [a, b]: mọi mục cắt đè lên khoảng này bị thu hẹp / tách đôi
export const keepRange = (cuts: Cut[], a: number, b: number): Cut[] => {
	const out: Cut[] = [];
	let id = Math.max(0, ...cuts.map((c) => c.id));
	for (const c of cuts) {
		if (c.apply === false || c.end <= a || c.start >= b) {
			out.push(c);
			continue;
		}
		if (c.start < a - 0.04) out.push({...c, end: r3(a)});
		if (c.end > b + 0.04) out.push({...c, id: ++id, start: r3(b)});
	}
	return out.sort((x, y) => x.start - y.start);
};

type Props = {
	tl: RawTimeline;
	words: SrcWord[];
	cuts: Cut[];
	time: number;
	onSeek: (t: number) => void;
	onCuts: (cuts: Cut[]) => void;
	busy: boolean;
};

export const TranscriptPanel: React.FC<Props> = ({tl, words, cuts, time, onSeek, onCuts, busy}) => {
	const kept = useMemo(() => new Map(tl.words.map((w) => [w.i, w])), [tl.words]);
	const [sel, setSel] = useState<[number, number] | null>(null); // chỉ số trong words[]
	const [dragging, setDragging] = useState(false);
	const [q, setQ] = useState('');
	const cur = useMemo(() => {
		let best = -1;
		for (const w of tl.words) if (w.start <= time) best = w.i;
		return best;
	}, [tl.words, time]);

	const lo = sel ? Math.min(sel[0], sel[1]) : -1;
	const hi = sel ? Math.max(sel[0], sel[1]) : -1;
	const selWords = sel ? words.slice(lo, hi + 1) : [];
	const hasKept = selWords.some((w) => kept.has(w.i));
	const hasCut = selWords.some((w) => !kept.has(w.i));
	const selText = selWords.map((w) => w.w).join(' ');

	const doCut = () => {
		if (!selWords.length) return;
		const prev = words[lo - 1];
		const next = words[hi + 1];
		// cắt luôn khoảng lặng ngay sau đoạn (tới sát chữ kế), để không còn hơi thở lơ lửng
		const a = Math.max(prev ? prev.end : 0, selWords[0].start - 0.03);
		const b = next ? Math.min(next.start - 0.02, selWords[selWords.length - 1].end + 0.35) : selWords[selWords.length - 1].end + 0.2;
		onCuts(addCut(cuts, a, Math.max(b, selWords[selWords.length - 1].end), selText));
		setSel(null);
	};
	const doKeep = () => {
		if (!selWords.length) return;
		onCuts(keepRange(cuts, selWords[0].start - 0.03, selWords[selWords.length - 1].end + 0.03));
		setSel(null);
	};

	const nCut = words.filter((w) => !kept.has(w.i)).length;
	const qi = q.trim().toLowerCase();

	return (
		<div className="tr" onPointerUp={() => setDragging(false)} onPointerLeave={() => setDragging(false)}>
			<div className="tr-head">
				<div className="hint">
					Bôi chữ để cắt: bấm 1 chữ rồi <b>Shift+bấm</b> chữ cuối (hoặc nhấn giữ kéo qua). Chữ <s>gạch ngang</s> = đã cắt, bôi rồi bấm Giữ lại để khôi phục.
				</div>
				<input className="search" placeholder="Tìm trong lời thoại…" value={q} onChange={(e) => setQ(e.target.value)} />
				<div className="dim small">
					{words.length - nCut} chữ giữ · {nCut} chữ đã cắt · còn {fmt(tl.duration)}
				</div>
			</div>
			{sel ? (
				<div className="tr-bar">
					<span className="grow small">
						“{selText.length > 60 ? selText.slice(0, 60) + '…' : selText}”
					</span>
					{hasKept ? (
						<button className="btn small danger" disabled={busy} onClick={doCut}>
							<Icon n="scissors" size={13} /> Cắt
						</button>
					) : null}
					{hasCut ? (
						<button className="btn small" disabled={busy} onClick={doKeep}>
							<Icon n="reset" size={13} /> Giữ lại
						</button>
					) : null}
					<button className="link small" onClick={() => setSel(null)}>
						bỏ chọn
					</button>
				</div>
			) : null}
			<div className="tr-body">
				{words.map((w, k) => {
					const kw = kept.get(w.i);
					const inSel = sel && k >= lo && k <= hi;
					const hit = qi && w.w.toLowerCase().includes(qi);
					return (
						<React.Fragment key={w.i}>
							<span
								className={'tw' + (kw ? '' : ' cut') + (inSel ? ' sel' : '') + (w.i === cur ? ' now' : '') + (hit ? ' hit' : '')}
								title={kw ? fmt(kw.start) : 'đã cắt'}
								onPointerDown={(e) => {
									e.preventDefault();
									if (e.shiftKey && sel) setSel([sel[0], k]);
									else {
										setSel([k, k]);
										setDragging(true);
										if (kw) onSeek(kw.start + 0.01);
									}
								}}
								onPointerEnter={() => dragging && sel && setSel([sel[0], k])}
							>
								{w.w}
							</span>{' '}
							{END.test(w.w) ? <span className="tr-br" /> : null}
						</React.Fragment>
					);
				})}
				{!words.length ? <div className="hint">Dự án chưa có transcript.json — không cắt bằng chữ được.</div> : null}
			</div>
		</div>
	);
};
