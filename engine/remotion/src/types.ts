// Kiểu dữ liệu của timeline.json và brand.json (xem engine/scripts/apply_cuts.py, templates/brand-kit/_mau/brand.json)

// src = tên nguồn trong timeline.sources (timeline bản 2); thiếu = "main" (bản 1 chỉ có timeline.source)
// rate = tốc độ phát đoạn (1.2 = nhanh 20%); đoạn trên video cuối dài (out − in) / rate
// zoom = khung hình riêng đoạn: scale (1 = vừa khung), x/y = tâm phóng (0–1), mode none|alternate|slow|in|out
export type Clip = {id: number; in: number; out: number; at: number; src?: string; rate?: number; zoom?: {scale?: number; x?: number; y?: number; mode?: string}};

export type Source = {file: string; duration: number; width: number; height: number};

export type Word = {i: number; w: string; start: number; end: number};

export type CaptionPage = {start: number; end: number; lines: Word[][]};

export type Timeline = {
	fps: number;
	width: number;
	height: number;
	duration: number;
	version?: number;
	rev?: number;
	source: Source;
	sources?: Record<string, Source>;
	clips: Clip[];
	words: (Word & {src_start: number; src_end: number})[];
	// keys: số i các từ khoá tô nổi; override: chỉnh phụ đề riêng video này (đè brand.captions)
	captions?: {pages?: CaptionPage[]; keys?: number[]; override?: Partial<Brand['captions']>; fixes?: Record<string, string>; locked?: boolean};
	broll?: BRollItem[];
	graphics?: Graphic[];
	music?: Brand['music'];
	sfx?: Brand['sfx'];
	sfx_events?: SfxEvent[];
	color?: ColorGrade; // đè brand.color_grade cho riêng video này
	faces?: Faces; // chỉ có khi cần (làm mịn vùng mặt)
	fit?: 'cover' | 'blur'; // blur: video giữ trọn trong khung + nền nhoè (xuất tỉ lệ khác video gốc)
	audio?: AudioMix;
};

// Tiếng hiệu ứng đã tính sẵn (scripts/graphics.py > resolve_sfx): file trong public dir, giây bắt đầu, độ dài.
export type SfxEvent = {id: number; type: string; file: string; start: number; dur: number; volume: number; duck: number};

export type BRollItem = {
	id: number;
	file: string;
	type: 'video' | 'image';
	mode: 'full' | 'card';
	sentence: number;
	clip_start: number;
	start: number;
	end: number;
};

export type Graphic = {
	id: number;
	type: string;
	start: number;
	end: number;
	props: Record<string, unknown>;
	hideCaptions?: boolean;
	sfx?: string | null;
	sfx_volume?: number;
};

// Chỉnh màu video người nói. warmth: >0 ấm (vàng), <0 lạnh (xanh). smooth: làm mịn da 0–1. vignette: tối viền 0–1.
export type ColorGrade = {brightness?: number; contrast?: number; saturate?: number; warmth?: number; smooth?: number; smooth_face?: boolean; vignette?: number};
// Khuôn mặt trong video gốc (work/faces.json): t = giây gốc, x/y/w/h = tỉ lệ khung gốc
export type Faces = {step: number; w: number; h: number; items: {t: number; x: number; y: number; w: number; h: number}[]};
// Âm lượng tổng theo video (1 = giữ nguyên): giọng nói (video gốc), nhạc nền, tiếng hiệu ứng
export type AudioMix = {voice?: number; music?: number; sfx?: number};

export type Brand = {
	name: string;
	colors: Record<string, string>;
	font: {family: string; weight: number; file: string | null};
	captions: {
		enabled: boolean;
		style: 'highlight-box' | 'highlight-color' | 'karaoke' | 'plain';
		y: number;
		fontSize: number;
		maxCharsPerLine: number;
		maxLines: number;
		uppercase: boolean;
		textColor: string;
		highlightColor: string;
		highlightTextColor: string;
		strokeWidth: number;
		strokeColor: string;
		shadow: boolean;
		animation: 'pop' | 'fade' | 'none';
	};
	logo: null | {
		file: string;
		position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
		width: number;
		margin: number;
		opacity: number;
	};
	music: null | {file: string; volume: number; duck: number; fadeOut: number};
	sfx?: null | {enabled?: boolean; volume?: number; duck?: number; map?: Record<string, string | null>};
	zoom: {intensity: number; mode: 'alternate' | 'slow' | 'off'};
	color_grade?: ColorGrade;
};

export type MainProps = {timeline: Timeline; brand: Brand; layer?: 'full' | 'video' | 'broll' | 'overlay' | 'music' | 'sfx'};
