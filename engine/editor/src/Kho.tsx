// Tab "Kho" bên trái: B-roll + tiếng hiệu ứng của dự án và thư viện brand.
// Kéo file từ máy (Finder) vào để tải lên; bấm + để chèn ở giây đang đứng; kéo thả xuống timeline để chèn đúng chỗ.
import React, {useRef, useState} from 'react';
import type {Kho, KhoItem, Mau} from './model';
import {typeVi} from './labels';
import {Icon} from './icons';

export const KHO_MIME = 'application/x-rbl-kho';

export const uploadFiles = async (files: FileList | File[], scope: 'du-an' | 'brand', onProgress?: (msg: string) => void) => {
	const out: KhoItem[] = [];
	const errs: string[] = [];
	for (const f of Array.from(files)) {
		const isAudio = /^audio\//.test(f.type) || /\.(mp3|wav|m4a|aac|ogg)$/i.test(f.name);
		const dich = isAudio ? `am-thanh-${scope}` : `broll-${scope}`;
		onProgress?.(`Đang tải ${f.name}…`);
		const r = await fetch(`/api/upload?dich=${dich}&ten=${encodeURIComponent(f.name)}`, {method: 'POST', body: f});
		const j = await r.json();
		if (!r.ok) errs.push(`${f.name}: ${j.error}`);
		else out.push(j);
	}
	onProgress?.('');
	if (errs.length) alert('Không tải được:\n' + errs.join('\n'));
	return out;
};

const Thumb: React.FC<{k: KhoItem}> = ({k}) =>
	k.kind === 'image' ? <img src={'/kho/' + k.file} alt="" loading="lazy" /> : <video src={'/kho/' + k.file + '#t=0.5'} muted preload="metadata" />;

type Props = {
	kho: Kho;
	scope: 'du-an' | 'brand';
	setScope: (s: 'du-an' | 'brand') => void;
	onInsert: (k: KhoItem) => void;
	onMusic: (k: KhoItem) => void;
	mau: Mau[];
	onMau: (m: Mau) => void;
	onMauDelete: (id: number) => void;
	musicFile?: string;
	onUploaded: (items: KhoItem[]) => void;
	setBusy: (s: string) => void;
};

export const KhoPanel: React.FC<Props> = ({kho, scope, setScope, onInsert, onMusic, mau, onMau, onMauDelete, musicFile, onUploaded, setBusy}) => {
	const [over, setOver] = useState(false);
	const [showCam, setShowCam] = useState(false);
	const [q, setQ] = useState('');
	const input = useRef<HTMLInputElement>(null);
	const audio = useRef<HTMLAudioElement | null>(null);
	const [playing, setPlaying] = useState('');

	const play = (k: KhoItem) => {
		audio.current?.pause();
		if (playing === k.file) {
			setPlaying('');
			return;
		}
		const a = new Audio('/kho/' + k.file);
		a.onended = () => setPlaying('');
		a.play();
		audio.current = a;
		setPlaying(k.file);
	};
	const drag = (e: React.DragEvent, k: KhoItem) => {
		e.dataTransfer.setData(KHO_MIME, JSON.stringify(k));
		e.dataTransfer.effectAllowed = 'copy';
	};
	const doUpload = async (files: FileList | File[]) => onUploaded(await uploadFiles(files, scope, setBusy));
	const match = (k: KhoItem) => !q || k.name.toLowerCase().includes(q.toLowerCase());

	const grid = (title: string, list: KhoItem[]) => (
		<div className="kho-sec">
			<div className="kho-h">
				{title} <span className="dim">{list.length}</span>
			</div>
			{list.filter(match).length ? (
				<div className="kho-grid">
					{list.filter(match).map((k) => (
						<div key={k.file} className="kho-card" draggable onDragStart={(e) => drag(e, k)} title={`${k.name} — kéo xuống timeline hoặc bấm + để chèn ở giây đang đứng`}>
							<Thumb k={k} />
							<span className="kho-name">{k.name}</span>
							{k.dur ? <span className="kho-dur">{k.dur.toFixed(1)}s</span> : null}
							<button className="kho-add" onClick={() => onInsert(k)} title="Chèn ở giây đang đứng">
								+
							</button>
						</div>
					))}
				</div>
			) : (
				<div className="hint">Chưa có — kéo file vào ô trên.</div>
			)}
		</div>
	);
	const sounds = (title: string, list: KhoItem[]) => {
		const vis = list.filter(match).filter((k) => showCam || !k.cam);
		const nCam = list.filter((k) => k.cam).length;
		return (
			<div className="kho-sec">
				<div className="kho-h">
					{title} <span className="dim">{list.length}</span>
				</div>
				{vis.map((k) => (
					<div key={k.file} className={'kho-snd' + (k.cam ? ' cam' : '')} draggable={!k.cam} onDragStart={(e) => drag(e, k)}>
						<button className="icon sm" onClick={() => play(k)} title="Nghe thử">
							<Icon n={playing === k.file ? 'pause' : 'play'} size={12} fill={playing !== k.file} />
						</button>
						<span className="kho-name">{k.name}</span>
						{k.cam ? <span className="tag tag-edited">brand đã bỏ</span> : <span className="dim small">{k.dur ? k.dur.toFixed(1) + 's' : ''}</span>}
						<button className="kho-add" disabled={k.cam} onClick={() => onInsert(k)} title="Chèn ở giây đang đứng">
							+
						</button>
					</div>
				))}
				{!vis.length ? <div className="hint">Chưa có — kéo file .mp3 / .wav vào ô trên.</div> : null}
				{nCam ? (
					<button className="link small" onClick={() => setShowCam(!showCam)}>
						{showCam ? 'Ẩn' : 'Hiện'} {nCam} tiếng brand đã bỏ
					</button>
				) : null}
			</div>
		);
	};

	return (
		<div className="kho">
			<div
				className={'drop' + (over ? ' over' : '')}
				onDragOver={(e) => {
					if (e.dataTransfer.types.includes('Files')) {
						e.preventDefault();
						setOver(true);
					}
				}}
				onDragLeave={() => setOver(false)}
				onDrop={(e) => {
					e.preventDefault();
					setOver(false);
					if (e.dataTransfer.files.length) doUpload(e.dataTransfer.files);
				}}
				onClick={() => input.current?.click()}
			>
				<Icon n="upload" size={18} />
				<b>Kéo file từ máy vào đây</b>
				<span>hoặc bấm để chọn · video, ảnh, mp3/wav</span>
				<input ref={input} type="file" multiple hidden accept="video/*,image/*,audio/*" onChange={(e) => e.target.files && doUpload(e.target.files)} />
			</div>
			<div className="row gap-s scope">
				<span className="dim small">Lưu vào:</span>
				<button className={'chip' + (scope === 'du-an' ? ' on' : '')} onClick={() => setScope('du-an')} title="Chỉ dùng cho video này (input/ của dự án)">
					Video này
				</button>
				<button className={'chip' + (scope === 'brand' ? ' on' : '')} onClick={() => setScope('brand')} title="Thư viện brand — mọi video dùng được">
					Thư viện brand
				</button>
			</div>
			<input className="search" placeholder="Tìm trong kho…" value={q} onChange={(e) => setQ(e.target.value)} />
			<div className="kho-sec">
				<div className="kho-h">
					Mẫu đã lưu <span className="dim">{mau.length}</span>
				</div>
				{mau.filter((m) => !q || m.ten.toLowerCase().includes(q.toLowerCase())).map((m) => (
					<div key={m.id} className="kho-snd">
						<span className="li-sq sm sq-chu" />
						<span className="kho-name" title={typeVi(m.type)}>
							{m.ten} <span className="dim small">· {typeVi(m.type)}</span>
						</span>
						<button className="link small" onClick={() => confirm(`Xoá mẫu “${m.ten}”?`) && onMauDelete(m.id)} title="Xoá mẫu">
							×
						</button>
						<button className="kho-add" onClick={() => onMau(m)} title="Chèn ở giây đang đứng">
							+
						</button>
					</div>
				))}
				{!mau.length ? <div className="hint">Chọn một chữ / đồ hoạ đẹp → “Lưu thành mẫu” để dùng lại ở mọi video của brand.</div> : null}
			</div>
			{grid('B-roll của video này', kho['broll-du-an'])}
			{grid('B-roll thư viện brand', kho['broll-brand'])}
			{sounds('Tiếng của video này', kho['sfx-du-an'])}
			{sounds('Tiếng hiệu ứng brand', kho['sfx-brand'])}
			<div className="kho-sec">
				<div className="kho-h">
					Nhạc nền <span className="dim">{(kho['nhac-du-an']?.length ?? 0) + (kho['nhac-brand']?.length ?? 0)}</span>
				</div>
				{[...(kho['nhac-du-an'] ?? []), ...(kho['nhac-brand'] ?? [])].filter(match).map((k) => (
					<div key={k.file} className={'kho-snd' + (musicFile === k.file ? ' on' : '')}>
						<button className="icon sm" onClick={() => play(k)} title="Nghe thử">
							<Icon n={playing === k.file ? 'pause' : 'play'} size={12} fill={playing !== k.file} />
						</button>
						<span className="kho-name">{k.name}</span>
						<span className="dim small">{k.dur ? Math.round(k.dur) + 's' : ''}</span>
						<button className="btn small" disabled={musicFile === k.file} onClick={() => onMusic(k)}>
							{musicFile === k.file ? 'Đang dùng' : 'Dùng'}
						</button>
					</div>
				))}
				{!(kho['nhac-du-an']?.length || kho['nhac-brand']?.length) ? <div className="hint">Kéo file nhạc (dài hơn 20 giây) vào ô trên — tự xếp vào đây.</div> : null}
			</div>
		</div>
	);
};
