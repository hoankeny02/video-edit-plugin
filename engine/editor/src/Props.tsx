// Bảng thuộc tính bên phải — 4 nhóm chung cho MỌI phần tử (Chữ · Vị trí và cỡ · Xoay, lật, lớp · Thời gian hiện),
// thông số riêng của từng loại đồ hoạ để trong "Nâng cao". Nhãn tiếng Việt ở labels.ts.
import React from 'react';
import {CONTENT_PROPS, FONTS, POS_PROPS, WEIGHTS, propVi, typeVi, valueVi} from './labels';
import type {BrandInfo, Catalog, Kind, PropSpec, RawItem, RawTimeline, Resolved} from './model';
import {fixWord, fmt, hidKey, r3, setSizePct, sizePct} from './model';
import {Icon} from './icons';

type Props = {
	kind: Kind;
	item: RawItem;
	resolvedItem?: {start: number; end: number};
	tl: RawTimeline;
	cat: Catalog;
	brand: BrandInfo;
	resolved: Resolved;
	edit: (fn: (it: RawItem, tl: RawTimeline) => void) => void;
	onDelete: () => void;
	onSeek: (t: number) => void;
	onSaveMau?: () => void;
};

const COLOR_HINT = /color|mau/i;

export const Field: React.FC<{name: string; spec: PropSpec; value: unknown; colors: Record<string, string>; onChange: (v: unknown) => void}> = ({name, spec, value, colors, onChange}) => {
	const v = value === undefined ? spec.default : value;
	const label = (
		<div className="f-label" title={spec.mo_ta}>
			{propVi(name)}
		</div>
	);
	if (spec.type === 'enum' && spec.values) {
		const isColor = COLOR_HINT.test(name) || spec.values.every((x) => x in colors);
		if (isColor)
			return (
				<div className="field">
					{label}
					<div className="swatches">
						{spec.values.map((c) => (
							<button key={c} className={'swatch' + (v === c ? ' on' : '')} title={valueVi(c)} style={{background: colors[c] ?? c}} onClick={() => onChange(c)} />
						))}
					</div>
				</div>
			);
		return (
			<div className="field">
				{label}
				<select value={String(v ?? '')} onChange={(e) => onChange(e.target.value)}>
					{spec.values.map((x) => (
						<option key={x} value={x}>
							{valueVi(x)}
						</option>
					))}
				</select>
			</div>
		);
	}
	if (spec.type === 'boolean')
		return (
			<label className="field check">
				<input type="checkbox" checked={Boolean(v)} onChange={(e) => onChange(e.target.checked)} /> {propVi(name)}
			</label>
		);
	if (spec.type === 'number')
		return (
			<div className="field inline">
				{label}
				<input className="num" type="number" step={Math.abs(Number(v ?? 0)) <= 1 ? 0.05 : 1} value={v === undefined || v === null ? '' : Number(v)} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
			</div>
		);
	if (spec.type === 'string[]')
		return (
			<div className="field">
				{label}
				<textarea rows={3} value={Array.isArray(v) ? (v as string[]).join('\n') : ''} placeholder="mỗi dòng một mục" onChange={(e) => onChange(e.target.value.split('\n'))} />
			</div>
		);
	if (spec.type === 'number[]')
		return (
			<div className="field">
				{label}
				<input value={Array.isArray(v) ? (v as number[]).join(', ') : ''} placeholder="0, 1.5, 3" onChange={(e) => onChange(e.target.value.split(',').map((x) => x.trim()).filter(Boolean).map(Number))} />
			</div>
		);
	if (spec.type === 'object[]')
		return (
			<div className="field">
				{label}
				<textarea
					rows={4}
					className="mono"
					defaultValue={JSON.stringify(v ?? [], null, 1)}
					onBlur={(e) => {
						try {
							onChange(JSON.parse(e.target.value));
						} catch {
							alert('Dữ liệu chưa đúng định dạng');
						}
					}}
				/>
			</div>
		);
	const s = String(v ?? '');
	return (
		<div className="field">
			{label}
			{s.length > 24 || s.includes('\n') || name === 'text' ? <textarea rows={Math.min(5, s.split('\n').length + 1)} value={s} onChange={(e) => onChange(e.target.value)} /> : <input value={s} onChange={(e) => onChange(e.target.value)} />}
		</div>
	);
};

const Slider: React.FC<{label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void}> = ({label, value, min, max, step = 1, unit, onChange}) => (
	<div className="slider">
		<div className="row between">
			<span className="f-label">{label}</span>
			<span className="row">
				<input className="num" type="number" step={step} value={Math.round(value * 100) / 100} onChange={(e) => onChange(Number(e.target.value))} />
				{unit ? <span className="dim small">{unit}</span> : null}
			</span>
		</div>
		<input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
	</div>
);

export const PropsPanel: React.FC<Props> = ({kind, item, resolvedItem, tl, cat, brand, resolved, edit, onDelete, onSeek, onSaveMau}) => {
	const spec = kind === 'graphics' ? cat[String(item.type)] : undefined;
	const colors = resolved.brand.colors ?? brand.colors;
	const hidden = (tl.editor?.hidden ?? []).includes(hidKey(kind, item.id));
	const p = (item.props ?? {}) as Record<string, unknown>;
	const words = tl.words;
	const wf = words.find((w) => w.i === item.word_from);
	const wt = words.find((w) => w.i === item.word_to);
	const setP = (k: string, v: unknown) =>
		edit((it) => {
			it.props = {...(it.props ?? {})};
			if (v === undefined || v === '' || v === null) delete it.props[k];
			else it.props[k] = v;
		});
	const contentKeys = spec ? Object.keys(spec.props).filter((k) => CONTENT_PROPS.includes(k)) : [];
	const advKeys = spec ? Object.keys(spec.props).filter((k) => !CONTENT_PROPS.includes(k) && !POS_PROPS.includes(k)) : [];
	const hasXY = Boolean(spec && ('x' in spec.props || 'y' in spec.props));
	const x = hasXY ? Number(p.x ?? spec?.props.x?.default ?? 0.5) : Number(p._dx ?? 0);
	const y = hasXY ? Number(p.y ?? spec?.props.y?.default ?? 0.5) : Number(p._dy ?? 0);
	const kindTag = kind === 'broll' ? 'B-roll' : item.track === 'chu' ? 'Chữ thêm' : 'Graphic';
	const brandSw = Object.entries(colors).filter(([k]) => ['primary', 'highlight', 'pink', 'cyan', 'white', 'dark', 'secondary', 'light'].includes(k));
	const curColor = typeof p._color === 'string' ? (colors[p._color as string] ?? (p._color as string)) : '';

	return (
		<div className="props">
			<div className="p-title">{kind === 'broll' ? String(item.file ?? '').split('/').pop() : typeVi(item.type)}</div>
			<div className="row gap-s">
				<span className={'tag ' + (kind === 'broll' ? 'tag-broll' : item.track === 'chu' ? 'tag-chu' : 'tag-gfx')}>{kindTag}</span>
				{resolvedItem ? (
					<button className="link" onClick={() => onSeek(resolvedItem.start + 0.05)} title="Tua tới đây">
						{fmt(resolvedItem.start)} – {fmt(resolvedItem.end)}
					</button>
				) : (
					<span className="warn">không hiện trong video</span>
				)}
				{item.edited ? <span className="tag tag-edited">Đã chỉnh</span> : null}
			</div>
			{item.mo_ta ? <div className="p-desc">“{item.mo_ta}”</div> : null}

			{kind === 'graphics' ? (
				<section>
					<div className="p-sec">Chữ</div>
					{contentKeys.map((k) => (
						<Field key={item.id + k} name={k} spec={spec!.props[k]} value={p[k]} colors={colors} onChange={(v) => setP(k, v)} />
					))}
					<div className="row gap-s">
						<label className="field grow">
							<div className="f-label">Font</div>
							<select value={String(p._font ?? '')} onChange={(e) => setP('_font', e.target.value)}>
								{FONTS.map((f) => (
									<option key={f.value} value={f.value}>
										{f.label}
									</option>
								))}
							</select>
						</label>
						<label className="field grow">
							<div className="f-label">Độ đậm</div>
							<select value={String(p._weight ?? '')} onChange={(e) => setP('_weight', e.target.value ? Number(e.target.value) : undefined)}>
								{WEIGHTS.map((w) => (
									<option key={String(w.value)} value={String(w.value)}>
										{w.label}
									</option>
								))}
							</select>
						</label>
					</div>
					<div className="swatches">
						<button className={'pill' + (!p._color ? ' on' : '')} onClick={() => setP('_color', undefined)}>
							Màu gốc
						</button>
						{brandSw.map(([k, c]) => (
							<button key={k} className={'swatch' + (p._color === k ? ' on' : '')} title={valueVi(k)} style={{background: c}} onClick={() => setP('_color', k)} />
						))}
						<label className="swatch custom" title="Màu khác" style={{background: curColor && !(String(p._color) in colors) ? curColor : undefined}}>
							<input type="color" value={/^#/.test(curColor) ? curColor : '#ffffff'} onChange={(e) => setP('_color', e.target.value)} />
						</label>
					</div>
				</section>
			) : null}

			<section>
				<div className="p-sec">Vị trí và cỡ</div>
				{kind === 'graphics' ? (
					<>
						<div className="row gap-s">
							<label className="field grow">
								<div className="f-label">{hasXY ? 'X (%)' : 'Dời ngang (%)'}</div>
								<input type="number" step={0.5} value={r3(x * 100)} onChange={(e) => setP(hasXY ? 'x' : '_dx', r3(Number(e.target.value) / 100))} />
							</label>
							<label className="field grow">
								<div className="f-label">{hasXY ? 'Y (%)' : 'Dời dọc (%)'}</div>
								<input type="number" step={0.5} value={r3(y * 100)} onChange={(e) => setP(hasXY ? 'y' : '_dy', r3(Number(e.target.value) / 100))} />
							</label>
						</div>
						<Slider label="Cỡ" unit="%" min={20} max={300} value={Math.round(sizePct(item, cat))} onChange={(v) => edit((it) => setSizePct(it, cat, v))} />
					</>
				) : (
					<>
					<div className="broll-prev">
						{/\.(png|jpe?g|webp|gif)$/i.test(String(item.file)) ? <img src={'/kho/' + item.file} alt="" /> : <video src={'/kho/' + item.file + '#t=' + Number(item.clip_start ?? 0)} muted preload="metadata" />}
					</div>
					<div className="field">
						<div className="f-label">Kiểu hiện B-roll</div>
						<select value={String(item.mode ?? 'full')} onChange={(e) => edit((it) => void (it.mode = e.target.value))}>
							<option value="full">Cả khung</option>
							<option value="card">Thẻ giữa khung</option>
							<option value="sticker">Thẻ nhỏ nghiêng</option>
						</select>
					</div>
					<div className="row gap-s">
						<label className="field grow">
							<div className="f-label">Dài tối đa (s)</div>
							<input type="number" step={0.5} min={0.5} value={Number(item.max_duration ?? 3)} onChange={(e) => edit((it) => void (it.max_duration = Number(e.target.value)))} />
						</label>
						{!/\.(png|jpe?g|webp|gif)$/i.test(String(item.file)) ? (
							<label className="field grow">
								<div className="f-label">Lấy từ giây (của clip)</div>
								<input type="number" step={0.5} min={0} value={Number(item.clip_start ?? 0)} onChange={(e) => edit((it) => void (it.clip_start = Number(e.target.value)))} />
							</label>
						) : null}
					</div>
					</>
				)}
			</section>

			{kind === 'graphics' ? (
				<section>
					<div className="p-sec">Xoay, lật, lớp</div>
					<Slider label="Xoay" unit="độ" min={-180} max={180} value={Number(p._rot ?? 0)} onChange={(v) => setP('_rot', v || undefined)} />
					<div className="row between">
						<label className="check">
							<input type="checkbox" checked={Boolean(p._flip)} onChange={(e) => setP('_flip', e.target.checked || undefined)} /> Lật ngang
						</label>
						<span className="row gap-s">
							<span className="f-label">Lớp</span>
							<button className="icon sm" title="Xuống dưới" onClick={() => setP('_z', Number(p._z ?? 0) - 1 || undefined)}>
								↓
							</button>
							<span className="num-chip">{Number(p._z ?? 0)}</span>
							<button className="icon sm" title="Lên trên" onClick={() => setP('_z', Number(p._z ?? 0) + 1 || undefined)}>
								↑
							</button>
						</span>
					</div>
				</section>
			) : null}

			<section>
				<div className="p-sec">Thời gian hiện</div>
				{resolvedItem ? (
					<div className="timing">
						{fmt(resolvedItem.start)} – {fmt(resolvedItem.end)} · {(resolvedItem.end - resolvedItem.start).toFixed(2)}s
					</div>
				) : null}
				<div className="hint">Kéo thân khối trên timeline để dời, kéo hai đầu để đổi lúc hiện / lúc tắt.</div>
				{wf ? (
					<div className="hint">
						Bám theo lời: “{wf.w}
						{wt ? ` … ${wt.w}` : ''}” — cắt lại video vẫn đúng chỗ.
					</div>
				) : null}
				<div className="row gap-s">
					<label className="field grow">
						<div className="f-label">Lệch so với lời (s)</div>
						<input type="number" step={0.05} value={item.offset ?? 0} onChange={(e) => edit((it) => void (it.offset = Number(e.target.value)))} />
					</label>
					{item.word_to === undefined && kind === 'graphics' ? (
						<label className="field grow">
							<div className="f-label">Dài (s)</div>
							<input type="number" step={0.1} value={item.duration ?? spec?.duration ?? 2} onChange={(e) => edit((it) => void (it.duration = Number(e.target.value)))} />
						</label>
					) : null}
				</div>
			</section>

			{kind === 'graphics' ? (
				<section>
					<div className="p-sec">Phương án bố cục</div>
					{item.variants?.length ? (
						<div className="variants">
							{item.variants.map((v, k) => (
								<button
									key={k}
									className={'variant' + (k === (item.variant ?? 0) ? ' on' : '')}
									onClick={() =>
										edit((it) => {
											it.variant = k;
											it.type = v.type;
											it.props = JSON.parse(JSON.stringify(v.props));
										})
									}
								>
									<b>{k === (item.variant ?? 0) ? 'Đang dùng' : 'Gợi ý'}</b>
									<span>{v.label}</span>
									<span className="dim small">{typeVi(v.type)}</span>
								</button>
							))}
						</div>
					) : (
						<div className="hint">Chưa có phương án khác.</div>
					)}
					<button
						className="btn ghost small"
						onClick={() =>
							edit((it) => {
								const vs = (it.variants ??= []);
								if (!vs.length) {
									vs.push({label: 'Bản gốc', type: String(it.type), props: JSON.parse(JSON.stringify(it.props ?? {}))});
									it.variant = 0;
								} else {
									vs.push({label: `Phương án ${vs.length + 1}`, type: String(it.type), props: JSON.parse(JSON.stringify(it.props ?? {}))});
									it.variant = vs.length - 1;
								}
							})
						}
					>
						+ Lưu bố cục hiện tại thành phương án
					</button>
				</section>
			) : null}

			{advKeys.length ? (
				<details className="adv">
					<summary>Nâng cao · {typeVi(item.type)}</summary>
					{spec?.mo_ta ? <div className="hint">{spec.mo_ta}</div> : null}
					{advKeys.map((k) => (
						<Field key={item.id + k} name={k} spec={spec!.props[k]} value={p[k]} colors={colors} onChange={(v) => setP(k, v)} />
					))}
					<label className="field check">
						<input type="checkbox" checked={Boolean(item.hideCaptions ?? spec?.hideCaptions)} onChange={(e) => edit((it) => void (it.hideCaptions = e.target.checked))} /> Ẩn phụ đề khi hiện
					</label>
				</details>
			) : null}

			<section>
				<div className="p-sec">Khác</div>
				<label className="check">
					<input type="checkbox" checked={Boolean(item.locked)} onChange={(e) => edit((it) => void (it.locked = e.target.checked))} /> Khoá — AI không được sửa
				</label>
				<div className="row gap-s top-s">
					<button
						className="btn ghost small"
						onClick={() =>
							edit((_it, t) => {
								const h = new Set(t.editor?.hidden ?? []);
								const k = hidKey(kind, item.id);
								if (h.has(k)) h.delete(k);
								else h.add(k);
								t.editor = {...(t.editor ?? {}), hidden: [...h]};
							})
						}
					>
						{hidden ? 'Hiện lại' : 'Ẩn'}
					</button>
					<button className="btn danger small" onClick={onDelete}>
						Xoá
					</button>
					{kind === 'graphics' && onSaveMau ? (
						<button className="btn small" onClick={onSaveMau} title="Lưu kiểu chữ/đồ hoạ này để chèn lại ở video khác (tab Kho → Mẫu đã lưu)">
							<Icon n="star" size={13} /> Lưu thành mẫu
						</button>
					) : null}
				</div>
			</section>
		</div>
	);
};

type ClipT = {id: number; in: number; out: number; at: number; rate?: number; zoom?: {scale?: number; x?: number; y?: number; mode?: string}};
const SPEEDS = [0.75, 1, 1.1, 1.2, 1.3, 1.5, 2];
export const ClipPanel: React.FC<{
	clip: ClipT;
	idx: number;
	total: number;
	onSeek: (t: number) => void;
	onDelete: () => void;
	onRate: (r: number) => void;
	onZoom: (z: ClipT['zoom'] | null) => void;
	face?: {x: number; y: number} | null;
}> = ({clip, idx, total, onSeek, onDelete, onRate, onZoom, face}) => {
	const rate = clip.rate ?? 1;
	const z = clip.zoom;
	const zs = {scale: 1.3, x: 0.5, y: 0.35, mode: 'still', ...(z ?? {})};
	return (
		<div className="props">
			<div className="p-title">Đoạn footage {idx + 1}/{total}</div>
			<div className="row gap-s">
				<span className="tag tag-scene">Footage</span>
				<button className="link" onClick={() => onSeek(clip.at + 0.02)}>
					{fmt(clip.at)} – {fmt(clip.at + (clip.out - clip.in) / rate)}
				</button>
			</div>
			<div className="p-desc">
				Lấy từ video gốc {fmt(clip.in)} – {fmt(clip.out)} · dài {((clip.out - clip.in) / rate).toFixed(2)}s
			</div>
			<section>
				<div className="p-sec">Tốc độ đoạn này</div>
				<div className="presets">
					{SPEEDS.map((v) => (
						<button key={v} className={'pill' + (Math.abs(rate - v) < 0.001 ? ' on' : '')} onClick={() => onRate(v)}>
							{v}×
						</button>
					))}
				</div>
				<div className="hint">Giọng vẫn giữ cao độ. Talking head thường để 1,1–1,2× cho nhanh nhịp.</div>
			</section>
			<section>
				<div className="p-sec">Khung hình (zoom)</div>
				<div className="presets">
					{(
						[
							[null, 'Theo brand'],
							['still', 'Giữ cỡ'],
							['in', 'Đẩy dần vào'],
							['out', 'Lùi dần ra'],
						] as [string | null, string][]
					).map(([m, l]) => (
						<button key={String(m)} className={'pill' + ((z?.mode ?? null) === m ? ' on' : '')} onClick={() => onZoom(m ? {...zs, mode: m} : null)}>
							{l}
						</button>
					))}
				</div>
				{z ? (
					<>
						<Slider label="Cỡ" unit="%" min={100} max={220} value={Math.round((z.scale ?? 1.3) * 100)} onChange={(v) => onZoom({...zs, scale: v / 100})} />
						<Slider label="Tâm ngang" unit="%" min={0} max={100} value={Math.round((z.x ?? 0.5) * 100)} onChange={(v) => onZoom({...zs, x: v / 100})} />
						<Slider label="Tâm dọc" unit="%" min={0} max={100} value={Math.round((z.y ?? 0.35) * 100)} onChange={(v) => onZoom({...zs, y: v / 100})} />
						{face ? (
							<button className="btn small" onClick={() => onZoom({...zs, x: r3(face.x), y: r3(face.y)})}>
								<Icon n="target" size={13} /> Lấy tâm theo khuôn mặt
							</button>
						) : null}
					</>
				) : (
					<div className="hint">Đang theo brand (phóng xen kẽ các đoạn). Chọn kiểu khác để chỉnh riêng đoạn này.</div>
				)}
			</section>
			<section>
				<div className="p-sec">Cắt ghép</div>
				<div className="hint">Kéo hai mép khối trên hàng Footage để cắt bớt hoặc nới thêm. Bấm dấu thoi ở chỗ nối để thêm chuyển cảnh.</div>
				<button className="btn danger small top-s" onClick={onDelete}>
					Xoá cả đoạn này
				</button>
			</section>
		</div>
	);
};

export const CaptionPanel: React.FC<{tl: RawTimeline; page: number; edit: (fn: (tl: RawTimeline) => void) => void; onSeek: (t: number) => void}> = ({tl, page, edit, onSeek}) => {
	const pg = tl.captions?.pages?.[page];
	const keys = new Set(((tl.captions as {keys?: number[]} | undefined)?.keys) ?? []);
	const [whole, setWhole] = React.useState('');
	React.useEffect(() => setWhole(pg ? pg.lines.map((l) => l.map((w) => w.w).join(' ')).join(' ') : ''), [page, pg]);
	if (!pg) return <div className="props dim">Không tìm thấy trang phụ đề.</div>;
	const all = pg.lines.flat();
	const toggleKey = (i: number) =>
		edit((t) => {
			const c = t.captions as {keys?: number[]};
			const s2 = new Set(c.keys ?? []);
			if (s2.has(i)) s2.delete(i);
			else s2.add(i);
			c.keys = [...s2];
		});
	return (
		<div className="props">
			<div className="p-title">Phụ đề</div>
			<div className="row gap-s">
				<span className="tag tag-cap">Chữ · trang {page + 1}</span>
				<button className="link" onClick={() => onSeek(pg.start + 0.05)}>
					{fmt(pg.start)} – {fmt(pg.end)}
				</button>
			</div>
			<section>
				<div className="p-sec">Sửa cả câu</div>
				<textarea rows={3} value={whole} onChange={(e) => setWhole(e.target.value)} />
				<div className="row between">
					<span className="hint">Giữ nguyên số chữ ({all.length}) — mỗi chữ khớp đúng lúc nói.</span>
					<button
						className="btn small"
						onClick={() => {
							const toks = whole.trim().split(/\s+/);
							if (toks.length !== all.length) return alert(`Câu mới có ${toks.length} chữ, cần đúng ${all.length} chữ (mỗi chữ khớp một tiếng nói). Muốn bỏ hẳn chữ thừa thì cắt ở tab Lời thoại.`);
							edit((t) => all.forEach((w, k) => toks[k] !== w.w && fixWord(t, w.i, toks[k])));
						}}
					>
						Áp dụng
					</button>
				</div>
			</section>
			<section>
				<div className="p-sec">Từng chữ — bấm sao để tô từ khoá</div>
				{pg.lines.map((line, li) => (
					<div key={li} className="cap-line">
						{line.map((w) => (
							<span key={w.i} className={'cap-w' + (keys.has(w.i) ? ' key' : '')}>
								<input className="cap-word" value={w.w} size={Math.max(2, w.w.length)} onChange={(e) => edit((t) => fixWord(t, w.i, e.target.value))} />
								<button className="star" title={keys.has(w.i) ? 'Bỏ tô' : 'Tô nổi từ này'} onClick={() => toggleKey(w.i)}>
									<Icon n="star" size={12} fill={keys.has(w.i)} />
								</button>
							</span>
						))}
					</div>
				))}
			</section>
		</div>
	);
};

export const SoundPanel: React.FC<{
	item: RawItem;
	resolvedItem?: {start: number; end: number};
	tl: RawTimeline;
	edit: (fn: (it: RawItem, tl: RawTimeline) => void) => void;
	onSeek: (t: number) => void;
	onDelete: () => void;
}> = ({item, resolvedItem, tl, edit, onSeek, onDelete}) => {
	const w = tl.words.find((x) => x.i === item.word_from);
	const vol = Number(item.volume ?? 0.5);
	const play = () => {
		const a = new Audio('/kho/' + item.file);
		a.volume = Math.min(1, vol);
		a.play();
	};
	return (
		<div className="props">
			<div className="p-title">{String(item.file).split('/').pop()}</div>
			<div className="row gap-s">
				<span className="tag tag-snd">Tiếng hiệu ứng</span>
				{resolvedItem ? (
					<button className="link" onClick={() => onSeek(Math.max(0, resolvedItem.start - 0.3))}>
						{fmt(resolvedItem.start)}
					</button>
				) : (
					<span className="warn">không phát (từ neo đã bị cắt)</span>
				)}
			</div>
			<section>
				<div className="p-sec">Âm thanh</div>
				<button className="btn small" onClick={play}>
					<Icon n="play" size={12} fill /> Nghe thử
				</button>
				<Slider label="Âm lượng" unit="%" min={0} max={150} value={Math.round(vol * 100)} onChange={(v) => edit((it) => void (it.volume = r3(v / 100)))} />
				<label className="field">
					<div className="f-label">Phát tối đa (s)</div>
					<input type="number" step={0.5} min={0.2} value={Number(item.max ?? 6)} onChange={(e) => edit((it) => void (it.max = Number(e.target.value)))} />
				</label>
			</section>
			<section>
				<div className="p-sec">Thời điểm</div>
				<div className="hint">Kéo khối trên hàng Âm thanh để dời.{w ? ` Bám theo lời “${w.w}” — cắt lại video vẫn đúng chỗ.` : ''}</div>
				<label className="field">
					<div className="f-label">Lệch so với lời (s)</div>
					<input type="number" step={0.05} value={Number(item.offset ?? 0)} onChange={(e) => edit((it) => void (it.offset = Number(e.target.value)))} />
				</label>
			</section>
			<section>
				<div className="row gap-s top-s">
					<button className="btn danger small" onClick={onDelete}>
						Xoá tiếng này
					</button>
				</div>
			</section>
		</div>
	);
};

export const ScenePanel: React.FC<{
	sc: import('./scenes').SceneR;
	mem: import('./scenes').Member[];
	name: string;
	onSeek: (t: number) => void;
	onPick: (kind: Kind, id: number) => void;
	onNote: (v: string) => void;
	onStoryboard: () => void;
	onCancelAsk: () => void;
	onMerge?: () => void;
	onSplit?: () => void;
}> = ({sc, mem, name, onSeek, onPick, onNote, onStoryboard, onCancelAsk, onMerge, onSplit}) => {
	const [note, setNote] = React.useState(sc.note ?? '');
	return (
		<div className="props">
			<div className="p-title">{name}</div>
			<div className="row gap-s">
				<span className="tag tag-scene">Cảnh {sc.idx + 1}</span>
				<button className="link" onClick={() => onSeek(sc.start + 0.05)}>
					{fmt(sc.start)} – {fmt(sc.end)}
				</button>
			</div>
			<div className="p-desc">“{sc.text}”</div>
			<div className="hint">Bấm vào chữ hoặc graphic trên video (hoặc trong danh sách) để chỉnh. Kéo để di chuyển, kéo góc để phóng to / thu nhỏ.</div>
			<div className="row gap-s top-s">
				<button className="btn small add" onClick={onStoryboard}>
					<Icon n="layout" size={13} /> Đổi bố cục
				</button>
				{onSplit ? (
					<button className="btn small" onClick={onSplit} title="Tách cảnh ở chữ đang phát">
						<Icon n="split" size={13} /> Tách tại đầu phát
					</button>
				) : null}
				{onMerge ? (
					<button className="btn small" onClick={onMerge} title="Gộp cảnh này với cảnh ngay sau">
						<Icon n="merge" size={13} /> Gộp với cảnh sau
					</button>
				) : null}
			</div>

			<section>
				<div className="p-sec">Trong cảnh này · {mem.length}</div>
				{mem.length ? (
					mem.map((m) => (
						<button key={m.kind + m.it.id} className="mem" onClick={() => onPick(m.kind, m.it.id)}>
							<span className={'li-sq sm ' + (m.kind === 'broll' ? 'sq-broll' : m.kind === 'sounds' ? 'sq-snd' : m.it.track === 'chu' ? 'sq-chu' : 'sq-gfx')} />
							<span className="grow">{m.kind === 'broll' ? 'B-roll · ' + String(m.it.file).split('/').pop() : m.kind === 'sounds' ? 'Tiếng · ' + String(m.it.file).split('/').pop() : typeVi(m.it.type)}</span>
							<span className="dim small">{fmt(m.start).slice(3, 8)}</span>
						</button>
					))
				) : (
					<div className="hint">Cảnh này chỉ có phụ đề.</div>
				)}
			</section>

			<section>
				<div className="p-sec">Ghi chú cho Claude · cảnh này</div>
				<textarea rows={3} value={note} placeholder="Ví dụ: đổi cảnh này sang footage khác, chữ to hơn, thêm ảnh màn hình…" onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (sc.note ?? '') && onNote(note)} />
				<div className="hint">Lưu cùng bản dựng. Lần sau nói với Claude: “làm theo ghi chú trong editor”.</div>
				{sc.ai_request ? (
					<div className="wait-box">
						<b>Đang chờ Claude dựng bố cục:</b> {sc.ai_request}
						<button className="link small" onClick={onCancelAsk}>
							huỷ
						</button>
					</div>
				) : null}
			</section>
		</div>
	);
};
