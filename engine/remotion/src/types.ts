// Kiểu dữ liệu của timeline.json và brand.json (xem engine/scripts/apply_cuts.py, templates/brand-kit/_mau/brand.json)

export type Clip = {id: number; in: number; out: number; at: number};

export type Word = {i: number; w: string; start: number; end: number};

export type CaptionPage = {start: number; end: number; lines: Word[][]};

export type Timeline = {
	fps: number;
	width: number;
	height: number;
	duration: number;
	source: {file: string; duration: number; width: number; height: number};
	clips: Clip[];
	words: (Word & {src_start: number; src_end: number})[];
	captions?: {pages?: CaptionPage[]};
	broll?: BRollItem[];
	graphics?: Graphic[];
	music?: Brand['music'];
};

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
};

export type ColorGrade = {brightness?: number; contrast?: number; saturate?: number; warmth?: number};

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
	zoom: {intensity: number; mode: 'alternate' | 'slow' | 'off'};
	color_grade?: ColorGrade;
};

export type MainProps = {timeline: Timeline; brand: Brand; layer?: 'full' | 'video' | 'broll' | 'overlay' | 'music'};
