// Cửa sổ Storyboard: bấm một câu để xem cảnh đang dùng và các bố cục gợi ý dựng sẵn từ chữ của câu.
// Muốn bố cục riêng → ✨ Nhờ AI (ghi yêu cầu vào cảnh, nói với Claude "làm theo yêu cầu trong editor").
// Cửa sổ Màu chủ đạo: rê chuột lên một bộ màu để xem trước trên 6 cảnh, bấm Áp dụng mới đổi.
import React, {useMemo, useState} from 'react';
import {Thumbnail} from '@remotion/player';
import {Main} from '../src/Main';
import type {Brand, Timeline} from '../src/types';
import type {BrandInfo, Catalog, RawTimeline, Resolved} from './model';
import {fmt} from './model';
import type {Member, SceneR, SceneVariant} from './scenes';
import {layoutName, previewFrame, previewTimeline, suggestions} from './scenes';
import {Icon} from './icons';

const Thumb: React.FC<{timeline: Timeline; brand: Brand; frame: number; w: number}> = ({timeline, brand, frame, w}) => {
	const props = useMemo(() => ({timeline, brand}), [timeline, brand]);
	return (
		<Thumbnail
			component={Main as never}
			inputProps={props as never}
			compositionWidth={timeline.width}
			compositionHeight={timeline.height}
			durationInFrames={Math.max(1, Math.round(timeline.duration * timeline.fps))}
			fps={timeline.fps}
			frameToDisplay={Math.min(frame, Math.round(timeline.duration * timeline.fps) - 1)}
			style={{width: w, height: (w * timeline.height) / timeline.width, borderRadius: 10, overflow: 'hidden', background: '#000'}}
		/>
	);
};

type SbProps = {
	tl: RawTimeline;
	resolved: Resolved;
	cat: Catalog;
	scenes: SceneR[];
	members: (sc: SceneR) => Member[];
	start: number | null;
	onClose: () => void;
	onApply: (sc: SceneR, v: SceneVariant) => void;
	onAsk: (sc: SceneR, text: string) => void;
	onSeek: (t: number) => void;
};

export const Storyboard: React.FC<SbProps> = ({tl, resolved, cat, scenes, members, start, onClose, onApply, onAsk, onSeek}) => {
	const [cur, setCur] = useState<number>(start ?? scenes[0]?.id ?? 0);
	const sc = scenes.find((s) => s.id === cur) ?? scenes[0];
	const mem = sc ? members(sc) : [];
	const [ask, setAsk] = useState(sc?.ai_request ?? '');
	if (!sc) return null;
	const fps = tl.fps;
	const curName = layoutName(sc, mem);
	const stored = sc.variants ?? [];
	const sugg = suggestions(sc, cat).filter((v) => v.layout !== curName);
	const options = [...stored, ...sugg].slice(0, 5);

	return (
		<div className="modal-bg" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal sb">
				<div className="m-head">
					<div>
						<div className="m-title">Storyboard</div>
						<div className="hint">Bấm vào một câu để xem cảnh đang dùng và các gợi ý khác, dựng sẵn từ chữ của câu (không tốn token). Muốn bố cục riêng thì dùng mục Nhờ AI bên dưới.</div>
					</div>
					<button className="icon" onClick={onClose} title="Đóng">
						<Icon n="x" />
					</button>
				</div>
				<div className="sb-body">
					<div className="sb-list">
						{scenes.map((s) => {
							const m = members(s);
							return (
								<button
									key={s.id}
									className={'sb-item' + (s.id === sc.id ? ' on' : '')}
									onClick={() => {
										setCur(s.id);
										setAsk(s.ai_request ?? '');
									}}
								>
									<span className="sb-t">{fmt(s.start).slice(0, 8)}</span>
									<span className="sb-main">
										<b>{layoutName(s, m)}</b>
										<span className="sb-q">{s.text}</span>
										<span className="row gap-s">
											{s.ai_layout || (s.variants ?? []).some((v) => v.ai) ? <span className="tag tag-ai">Có bố cục AI</span> : null}
											{s.ai_request ? <span className="tag tag-wait">chờ Claude: {s.ai_request.slice(0, 24)}</span> : null}
											{s.note ? <span className="tag tag-note">có ghi chú</span> : null}
										</span>
									</span>
								</button>
							);
						})}
					</div>
					<div className="sb-detail">
						<div className="sb-range">
							<button className="link" onClick={() => onSeek(sc.start + 0.05)}>
								{fmt(sc.start)} – {fmt(sc.end)}
							</button>
						</div>
						<div className="sb-quote">“{sc.text}”</div>
						<div className="sb-cards">
							<div className="sb-card on">
								<Thumb timeline={resolved.timeline} brand={resolved.brand} frame={previewFrame(sc, fps, null, tl, mem)} w={150} />
								<b>Đang dùng</b>
								<span>{curName}</span>
								<span className="dim small">cảnh hiện tại</span>
							</div>
							{options.map((v, k) => (
								<div key={k} className="sb-card">
									<Thumb timeline={previewTimeline(tl, resolved.timeline, sc, mem, v, cat)} brand={resolved.brand} frame={previewFrame(sc, fps, v, tl)} w={150} />
									<b className="sugg">{v.ai ? 'AI dựng' : v.label === 'Bản trước' ? 'Bản trước' : 'Gợi ý'}</b>
									<span>{v.layout}</span>
									<button className="btn small add" onClick={() => onApply(sc, v)}>
										Dùng bố cục này
									</button>
								</div>
							))}
						</div>
						<div className="sb-ai">
							<div className="f-label">Nhờ AI dựng bố cục riêng cho cảnh này</div>
							<textarea rows={2} value={ask} placeholder="Ví dụ: bảng LED chữ chạy “Opus 5.5”, hoặc chèn ảnh màn hình Claude, chữ to hơn…" onChange={(e) => setAsk(e.target.value)} />
							<div className="row between">
								<span className="hint">Lưu lại rồi nói với Claude: “làm theo yêu cầu trong editor” — Claude dựng xong sẽ hiện ở đây với nhãn “AI dựng”.</span>
								<button className="btn small" disabled={!ask.trim() || ask === (sc.ai_request ?? '')} onClick={() => onAsk(sc, ask.trim())}>
									Gửi vào hàng chờ
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

type ColorProps = {
	tl: RawTimeline;
	resolved: Resolved;
	brand: BrandInfo;
	scenes: SceneR[];
	members: (sc: SceneR) => Member[];
	onClose: () => void;
	onApply: (palette: string | null, colors: Record<string, string>) => void;
};

export const ColorModal: React.FC<ColorProps> = ({tl, resolved, brand, scenes, members, onClose, onApply}) => {
	const [pal, setPal] = useState<string>(tl.theme?.palette ?? '');
	const [hover, setHover] = useState<string | null>(null);
	const [custom, setCustom] = useState<string>(tl.theme?.colors?.highlight ?? '');
	const shown = hover ?? pal;
	const colorsFor = (p: string, c: string) => ({...brand.colors, ...(brand.palettes[p]?.colors ?? {}), ...(c ? {highlight: c, pink: c} : {})});
	const pbrand = useMemo(() => ({...resolved.brand, colors: colorsFor(shown, custom)}), [shown, custom, resolved.brand]);
	// 6 cảnh có nhiều đồ hoạ nhất, theo thứ tự thời gian
	const six = useMemo(
		() =>
			scenes
				.map((s) => ({s, n: members(s).filter((m) => m.kind === 'graphics').length}))
				.sort((a, b) => b.n - a.n)
				.slice(0, 6)
				.map((x) => x.s)
				.sort((a, b) => a.start - b.start),
		[scenes],
	);
	const entries: [string, {ten: string; colors: Record<string, string>}][] = [['', {ten: 'Màu gốc', colors: brand.colors}], ...Object.entries(brand.palettes)];
	return (
		<div className="modal-bg" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="modal color">
				<div className="m-head">
					<div>
						<div className="m-title">Màu chủ đạo của cả video</div>
						<div className="hint">Rê chuột lên một bộ màu để xem trước trên {six.length} cảnh của video này. Chữ nhấn, viền, thẻ… đổi theo; màu bạn đã chỉnh riêng cho từng chữ vẫn giữ.</div>
					</div>
					<button className="icon" onClick={onClose} title="Đóng">
						<Icon n="x" />
					</button>
				</div>
				<div className="pal-choices">
					{entries.map(([k, v]) => {
						const c = {...brand.colors, ...v.colors};
						return (
							<button key={k} className={'pal-chip' + (pal === k ? ' on' : '')} onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onClick={() => setPal(k)} title={v.ten}>
								<span className="pal-sw">
									{['primary', 'highlight', 'cyan', 'dark'].map((n) => (
										<i key={n} style={{background: c[n]}} />
									))}
								</span>
								{v.ten}
							</button>
						);
					})}
					<label className="pal-chip custom-c" title="Màu nhấn khác (đè lên chữ nhấn)">
						<input type="color" value={custom || '#ff24a0'} onChange={(e) => setCustom(e.target.value)} />
						Màu nhấn khác
						{custom ? (
							<button
								className="link small"
								onClick={(e) => {
									e.preventDefault();
									setCustom('');
								}}
							>
								bỏ
							</button>
						) : null}
					</label>
				</div>
				<div className="color-thumbs">
					{six.map((s) => (
						<div key={s.id} className="ct">
							<Thumb timeline={resolved.timeline} brand={pbrand} frame={previewFrame(s, tl.fps, null, tl, members(s))} w={128} />
							<span className="small">
								{layoutName(s, members(s))} · {fmt(s.start).slice(0, 5)}
							</span>
						</div>
					))}
				</div>
				<div className="row between m-foot">
					<span className="hint">Xem trước đổi ngay; bản xuất video dùng đúng màu đã áp dụng.</span>
					<span className="row gap-s">
						<button className="btn ghost" onClick={onClose}>
							Huỷ
						</button>
						<button
							className="btn export"
							onClick={() => {
								onApply(pal || null, custom ? {highlight: custom, pink: custom} : {});
								onClose();
							}}
						>
							Áp dụng cho cả video
						</button>
					</span>
				</div>
			</div>
		</div>
	);
};
