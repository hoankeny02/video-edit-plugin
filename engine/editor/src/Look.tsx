// Bảng "Âm thanh" (giọng, nhạc nền, tiếng hiệu ứng) và "Màu & da" (kéo sáng, ấm/lạnh, làm mịn da, tối viền).
// Ghi vào timeline.audio / timeline.music / timeline.color — chỉ video này, brand giữ nguyên.
import React, {useRef, useState} from 'react';
import type {KhoItem, RawTimeline} from './model';
import {Icon} from './icons';

type Grade = {brightness?: number; contrast?: number; saturate?: number; warmth?: number; smooth?: number; smooth_face?: boolean; vignette?: number};
type Music = {file: string; volume?: number; duck?: number; fadeOut?: number} | null | undefined;
type T = RawTimeline & {color?: Grade; audio?: {voice?: number; music?: number; sfx?: number}; music?: Music};

const Row: React.FC<{label: string; value: number; min: number; max: number; step?: number; unit?: string; fmt?: (v: number) => string; onChange: (v: number) => void; reset?: number}> = ({label, value, min, max, step = 1, unit = '', fmt, onChange, reset}) => (
	<div className="slider">
		<div className="row between">
			<span className="f-label">{label}</span>
			<span className="row gap-s">
				<span className="num-chip wide">{fmt ? fmt(value) : Math.round(value) + unit}</span>
				{reset !== undefined && value !== reset ? (
					<button className="link small" onClick={() => onChange(reset)} title="Về mặc định">
						<Icon n="reset" size={12} />
					</button>
				) : null}
			</span>
		</div>
		<input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
	</div>
);

// ---------------- ÂM THANH ----------------
export const AudioPanel: React.FC<{tl: T; brandMusic: Music; music: KhoItem[]; mutate: (fn: (t: T) => void) => void; openKho: () => void}> = ({tl, brandMusic, music, mutate, openKho}) => {
	const a = tl.audio ?? {};
	const cur: Music = tl.music === undefined ? brandMusic : tl.music;
	const audio = useRef<HTMLAudioElement | null>(null);
	const [playing, setPlaying] = useState('');
	const play = (file: string) => {
		audio.current?.pause();
		if (playing === file) return setPlaying('');
		const el = new Audio('/kho/' + file);
		el.volume = 0.6;
		el.onended = () => setPlaying('');
		el.play();
		audio.current = el;
		setPlaying(file);
	};
	const setA = (k: 'voice' | 'music' | 'sfx', v: number) => mutate((t) => void (t.audio = {...(t.audio ?? {}), [k]: Math.round(v) / 100}));
	const setM = (patch: Partial<NonNullable<Music>>) => mutate((t) => void (t.music = {...((t.music ?? brandMusic ?? {}) as NonNullable<Music>), ...patch}));
	return (
		<div className="props">
			<div className="p-title">Âm thanh</div>
			<div className="hint">Chỉnh cho riêng video này. Nhạc nền tự nhỏ đi khi đang nói và khi có tiếng hiệu ứng.</div>
			<section>
				<div className="p-sec">Âm lượng tổng</div>
				<Row label="Giọng nói" value={(a.voice ?? 1) * 100} min={0} max={200} unit="%" reset={100} onChange={(v) => setA('voice', v)} />
				<Row label="Nhạc nền" value={(a.music ?? 1) * 100} min={0} max={200} unit="%" reset={100} onChange={(v) => setA('music', v)} />
				<Row label="Tiếng hiệu ứng" value={(a.sfx ?? 1) * 100} min={0} max={200} unit="%" reset={100} onChange={(v) => setA('sfx', v)} />
			</section>
			<section>
				<div className="p-sec">Nhạc nền</div>
				{cur ? (
					<div className="music-cur">
						<button className="icon sm" onClick={() => play(/^(brand|input)\//.test(cur.file) ? cur.file : 'brand/' + cur.file)} title="Nghe thử">
							<Icon n={playing === cur.file ? 'pause' : 'play'} size={12} fill={playing !== cur.file} />
						</button>
						<span className="grow">{cur.file.split('/').pop()}</span>
						<button className="link small" onClick={() => mutate((t) => void (t.music = null))}>
							bỏ nhạc
						</button>
					</div>
				) : (
					<div className="hint">Chưa có nhạc nền. Chọn một bài bên dưới hoặc kéo file nhạc từ máy vào tab Kho.</div>
				)}
				{cur ? (
					<>
						<Row label="Nhỏ lại khi đang nói" value={Math.round((1 - (cur.duck ?? 0.35)) * 100)} min={0} max={95} unit="%" onChange={(v) => setM({duck: 1 - v / 100})} />
						<Row label="Mờ dần cuối video" value={cur.fadeOut ?? 1.5} min={0} max={6} step={0.5} fmt={(v) => v.toFixed(1) + 's'} onChange={(v) => setM({fadeOut: v})} />
					</>
				) : null}
				<div className="music-list">
					{music.map((m) => (
						<div key={m.file} className={'kho-snd' + (cur?.file === m.file ? ' on' : '')}>
							<button className="icon sm" onClick={() => play(m.file)} title="Nghe thử">
								<Icon n={playing === m.file ? 'pause' : 'play'} size={12} fill={playing !== m.file} />
							</button>
							<span className="kho-name">{m.name}</span>
							<span className="dim small">{m.dur ? Math.round(m.dur) + 's' : ''}</span>
							<button className="btn small" disabled={cur?.file === m.file} onClick={() => mutate((t) => void (t.music = {file: m.file, volume: 0.12, duck: 0.35, fadeOut: 1.5}))}>
								{cur?.file === m.file ? 'Đang dùng' : 'Dùng'}
							</button>
						</div>
					))}
					{!music.length ? <div className="hint">Kho chưa có bài nhạc nào.</div> : null}
				</div>
				<button className="link small top-s" onClick={openKho}>
					+ Tải nhạc từ máy (tab Kho — file dài hơn 20 giây tự xếp vào Nhạc nền)
				</button>
			</section>
		</div>
	);
};

// ---------------- MÀU & DA ----------------
export const PRESETS: {key: string; label: string; g: Grade | null}[] = [
	{key: 'brand', label: 'Gốc brand', g: null},
	{key: 'tu-nhien', label: 'Tự nhiên', g: {brightness: 1, contrast: 1, saturate: 1, warmth: 0, smooth: 0, vignette: 0}},
	{key: 'sang-da', label: 'Sáng da', g: {brightness: 1.08, contrast: 1.02, saturate: 1.04, warmth: 0.04, smooth: 0.35, vignette: 0}},
	{key: 'trong-treo', label: 'Trong trẻo', g: {brightness: 1.06, contrast: 0.98, saturate: 1.12, warmth: -0.08, smooth: 0.2, vignette: 0}},
	{key: 'am-ap', label: 'Ấm áp', g: {brightness: 1.03, contrast: 1.05, saturate: 1.08, warmth: 0.12, smooth: 0.15, vignette: 0.1}},
	{key: 'mat', label: 'Mát', g: {brightness: 1.03, contrast: 1.04, saturate: 0.98, warmth: -0.35, smooth: 0.15, vignette: 0}},
	{key: 'dien-anh', label: 'Điện ảnh', g: {brightness: 0.98, contrast: 1.12, saturate: 0.9, warmth: 0.06, smooth: 0.1, vignette: 0.35}},
];

export const ColorPanel: React.FC<{tl: T; brandGrade: Grade | undefined; mutate: (fn: (t: T) => void) => void; setCompare: (on: boolean) => void; facesReady?: boolean}> = ({tl, brandGrade, mutate, setCompare, facesReady}) => {
	const g: Grade = {brightness: 1, contrast: 1, saturate: 1, warmth: 0, smooth: 0, vignette: 0, ...(brandGrade ?? {}), ...(tl.color ?? {})};
	const set = (k: keyof Grade, v: number) => mutate((t) => void (t.color = {...(t.color ?? {}), [k]: Math.round(v * 1000) / 1000}));
	const active = tl.color ? PRESETS.find((p) => p.g && Object.entries(p.g).every(([k, v]) => Math.abs(Number((tl.color as Grade)[k as keyof Grade] ?? 0) - v) < 0.001))?.key : 'brand';
	const warmUi = (g.warmth ?? 0) >= 0 ? (g.warmth ?? 0) / 0.35 * 100 : (g.warmth ?? 0) * 100;
	return (
		<div className="props">
			<div className="p-title">Màu & da</div>
			<div className="hint">Chỉnh video người nói của riêng video này (chữ, đồ hoạ không đổi màu).</div>
			<section>
				<div className="p-sec">Mẫu có sẵn</div>
				<div className="presets">
					{PRESETS.map((p) => (
						<button key={p.key} className={'pill' + (active === p.key ? ' on' : '')} onClick={() => mutate((t) => void (p.g ? (t.color = {...p.g}) : delete t.color))}>
							{p.label}
						</button>
					))}
				</div>
				<button className="btn small top-s" onPointerDown={() => setCompare(true)} onPointerUp={() => setCompare(false)} onPointerLeave={() => setCompare(false)} title="Giữ chuột để xem bản chưa chỉnh">
					<Icon n="eye" size={13} /> Giữ để so với bản gốc
				</button>
			</section>
			<section>
				<div className="p-sec">Ánh sáng & màu</div>
				<Row label="Độ sáng" value={((g.brightness ?? 1) - 1) * 100} min={-30} max={40} unit="" fmt={(v) => (v > 0 ? '+' : '') + Math.round(v)} reset={0} onChange={(v) => set('brightness', 1 + v / 100)} />
				<Row label="Tương phản" value={((g.contrast ?? 1) - 1) * 100} min={-30} max={40} fmt={(v) => (v > 0 ? '+' : '') + Math.round(v)} reset={0} onChange={(v) => set('contrast', 1 + v / 100)} />
				<Row label="Độ rực màu" value={((g.saturate ?? 1) - 1) * 100} min={-100} max={60} fmt={(v) => (v > 0 ? '+' : '') + Math.round(v)} reset={0} onChange={(v) => set('saturate', 1 + v / 100)} />
				<Row label="Nhiệt độ màu" value={warmUi} min={-100} max={100} fmt={(v) => (v > 0 ? 'ấm +' : v < 0 ? 'lạnh ' : '') + Math.round(Math.abs(v) || 0)} reset={0} onChange={(v) => set('warmth', v >= 0 ? (v / 100) * 0.35 : v / 100)} />
			</section>
			<section>
				<div className="p-sec">Da & khung</div>
				<Row label="Làm mịn da" value={(g.smooth ?? 0) * 100} min={0} max={100} fmt={(v) => (v ? Math.round(v) : 'tắt') + ''} reset={0} onChange={(v) => set('smooth', v / 100)} />
				<label className="check" title={facesReady ? '' : 'Đang quét khuôn mặt…'}>
					<input type="checkbox" disabled={!facesReady} checked={Boolean(g.smooth_face)} onChange={(e) => mutate((t) => void (t.color = {...(t.color ?? {}), smooth_face: e.target.checked}))} /> Chỉ làm mịn vùng mặt (phông nền giữ nét)
				</label>
				<div className="hint">Làm mờ nhẹ vết tối nhỏ (mụn, lỗ chân lông, quầng thâm), giữ đường nét. 20–40 là tự nhiên; cao quá sẽ thấy mờ.</div>
				<Row label="Tối viền" value={((g.vignette ?? 0) / 0.7) * 100} min={0} max={100} fmt={(v) => (v ? Math.round(v) : 'tắt') + ''} reset={0} onChange={(v) => set('vignette', (v / 100) * 0.7)} />
			</section>
		</div>
	);
};

// ---------------- PHỤ ĐỀ (cả video) ----------------
type CapBrand = {enabled?: boolean; style?: string; y?: number; fontSize?: number; uppercase?: boolean; highlightColor?: string; animation?: string; maxCharsPerLine?: number};
type Caps = {override?: CapBrand; keys?: number[]; locked?: boolean};

export const STYLES: [string, string][] = [
	['highlight-box', 'Tô khối từ đang nói'],
	['highlight-color', 'Đổi màu từ đang nói'],
	['karaoke', 'Karaoke (tô dần)'],
	['plain', 'Chữ thường'],
];

export const CaptionStylePanel: React.FC<{tl: T; base: CapBrand; colors: Record<string, string>; mutate: (fn: (t: T) => void) => void; onRebuild: () => void}> = ({tl, base, colors, mutate, onRebuild}) => {
	const caps = ((tl as unknown as {captions?: Caps}).captions ?? {}) as Caps;
	const ov = caps.override ?? {};
	const c = {...base, ...ov};
	const set = (k: keyof CapBrand, v: unknown) =>
		mutate((t) => {
			const cp = ((t as unknown as {captions: Caps}).captions ??= {} as Caps);
			cp.override = {...(cp.override ?? {}), [k]: v};
		});
	const hl = Object.entries(colors).filter(([k]) => ['highlight', 'pink', 'primary', 'cyan', 'secondary', 'dark'].includes(k));
	return (
		<div className="props">
			<div className="p-title">Phụ đề</div>
			<div className="hint">Áp cho cả video này. Sửa chữ từng câu: bấm một khối trên hàng “Chữ” của timeline.</div>
			<section>
				<label className="check">
					<input type="checkbox" checked={c.enabled !== false} onChange={(e) => set('enabled', e.target.checked)} /> Hiện phụ đề
				</label>
				<div className="field top-s">
					<div className="f-label">Kiểu nhấn</div>
					<select value={c.style ?? 'highlight-box'} onChange={(e) => set('style', e.target.value)}>
						{STYLES.map(([v, l]) => (
							<option key={v} value={v}>
								{l}
							</option>
						))}
					</select>
				</div>
				<div className="f-label">Màu nhấn</div>
				<div className="swatches">
					{hl.map(([k, v]) => (
						<button key={k} className={'swatch' + (ov.highlightColor === k || (!ov.highlightColor && c.highlightColor === v) ? ' on' : '')} style={{background: v}} title={k} onClick={() => set('highlightColor', k)} />
					))}
				</div>
				<Row label="Vị trí dọc" value={Math.round((c.y ?? 0.7) * 100)} min={35} max={90} unit="%" reset={Math.round((base.y ?? 0.7) * 100)} onChange={(v) => set('y', v / 100)} />
				<Row label="Cỡ chữ" value={c.fontSize ?? 76} min={40} max={120} reset={base.fontSize} onChange={(v) => set('fontSize', Math.round(v))} />
				<div className="row between">
					<label className="check">
						<input type="checkbox" checked={Boolean(c.uppercase)} onChange={(e) => set('uppercase', e.target.checked)} /> VIẾT HOA
					</label>
					<select style={{width: 130}} value={c.animation ?? 'pop'} onChange={(e) => set('animation', e.target.value)}>
						<option value="pop">Hiện: bật ra</option>
						<option value="fade">Hiện: mờ dần</option>
						<option value="none">Hiện: đứng yên</option>
					</select>
				</div>
			</section>
			<section>
				<div className="p-sec">Ngắt dòng</div>
				<Row label="Số chữ tối đa mỗi dòng" value={c.maxCharsPerLine ?? 16} min={8} max={32} reset={base.maxCharsPerLine} onChange={(v) => set('maxCharsPerLine', Math.round(v))} />
				<button className="btn small" onClick={onRebuild}>
					<Icon n="reset" size={13} /> Chia lại phụ đề
				</button>
				<div className="hint">Chia lại theo số chữ mới; giữ các chữ đã sửa chính tả và từ khoá đã tô.</div>
			</section>
			<section>
				<div className="p-sec">Từ khoá đã tô · {caps.keys?.length ?? 0}</div>
				<div className="hint">Bấm biểu tượng sao cạnh một chữ (chọn khối trên hàng “Chữ”) để tô nổi cố định từ đó.</div>
				{caps.keys?.length ? (
					<button className="link small" onClick={() => mutate((t) => void ((t as unknown as {captions: Caps}).captions.keys = []))}>
						bỏ tô tất cả
					</button>
				) : null}
			</section>
		</div>
	);
};
