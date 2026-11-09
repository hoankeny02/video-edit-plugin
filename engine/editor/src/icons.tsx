// Biểu tượng nét mảnh 1.6px (vẽ theo phong cách Lucide), cỡ theo chữ xung quanh. Không tải thư viện ngoài.
import React from 'react';

const P: Record<string, React.ReactNode> = {
	undo: <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />,
	redo: <path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />,
	play: <path d="M7 4.5v15l12-7.5z" />,
	pause: <path d="M8 5v14M16 5v14" />,
	prev: <path d="M17 6 9 12l8 6zM6 6v12" />,
	next: <path d="m7 6 8 6-8 6zM18 6v12" />,
	plus: <path d="M12 5v14M5 12h14" />,
	x: <path d="M6 6l12 12M18 6 6 18" />,
	check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
	eye: (
		<>
			<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
			<circle cx="12" cy="12" r="2.8" />
		</>
	),
	eyeOff: <path d="M3 3l18 18M10.6 5.6A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.3 6.6C3.9 8.2 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a2.8 2.8 0 0 0 4 4" />,
	chevDown: <path d="m6 9 6 6 6-6" />,
	chevRight: <path d="m9 6 6 6-6 6" />,
	scissors: (
		<>
			<circle cx="6" cy="7" r="2.5" />
			<circle cx="6" cy="17" r="2.5" />
			<path d="M8.2 8.3 19 17M8.2 15.7 19 7" />
		</>
	),
	lock: (
		<>
			<rect x="5" y="11" width="14" height="9" rx="2" />
			<path d="M8 11V8a4 4 0 0 1 8 0v3" />
		</>
	),
	star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />,
	sparkle: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
	layout: (
		<>
			<rect x="3.5" y="4" width="17" height="16" rx="2" />
			<path d="M3.5 9.5h17M9.5 9.5V20" />
		</>
	),
	palette: (
		<>
			<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.3-1.6-1.3-2.9 0-1 .8-1.7 1.8-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4-3.8-7.2-8.5-7.2z" />
			<circle cx="7.8" cy="11" r="1" />
			<circle cx="10.5" cy="7.5" r="1" />
			<circle cx="15" cy="7.8" r="1" />
		</>
	),
	camera: (
		<>
			<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" />
			<circle cx="12" cy="13" r="3.3" />
		</>
	),
	music: (
		<>
			<path d="M9 18V5.5l10-2V16" />
			<circle cx="6.5" cy="18" r="2.5" />
			<circle cx="16.5" cy="16" r="2.5" />
		</>
	),
	mic: (
		<>
			<rect x="9" y="3" width="6" height="11" rx="3" />
			<path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
		</>
	),
	volume: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />,
	image: (
		<>
			<rect x="3.5" y="4.5" width="17" height="15" rx="2" />
			<circle cx="9" cy="10" r="1.6" />
			<path d="m20.5 15.5-5-5-9 9" />
		</>
	),
	upload: <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 15v4.5h15V15" />,
	type: <path d="M5 6.5V5h14v1.5M12 5v14M9.5 19h5" />,
	diamond: <path d="m12 4 8 8-8 8-8-8z" />,
	target: (
		<>
			<circle cx="12" cy="12" r="8" />
			<circle cx="12" cy="12" r="3" />
		</>
	),
	merge: <path d="M7 4v5a5 5 0 0 0 5 5h5M14 11l3 3-3 3M7 20v-3" />,
	split: <path d="M12 3v18M5 8 2 12l3 4M19 8l3 4-3 4" />,
	reset: <path d="M4 11a8 8 0 1 1 2.3 5.7M4 18v-5h5" />,
	alert: <path d="M12 4 2.5 20h19zM12 10v4.5M12 17.5v.5" />,
	send: <path d="M4 12 20 4l-5 16-3.5-6.5z" />,
};

export const Icon: React.FC<{n: keyof typeof P | string; size?: number; fill?: boolean; className?: string}> = ({n, size = 15, fill, className}) => (
	<svg
		className={'ic' + (className ? ' ' + className : '')}
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill={fill ? 'currentColor' : 'none'}
		stroke="currentColor"
		strokeWidth={1.6}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
	>
		{P[n] ?? null}
	</svg>
);
