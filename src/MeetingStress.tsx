import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {loadFont as loadScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import {FONT} from './theme';

// 30 s "Meeting Stress" ad in the design-tool motion style of the reference
// videos (grid canvas, cursor with name tag, selection boxes, kinetic letters,
// script handwriting, word wheel, orbit chips, glow pills, colour-bar wipes).
// Copy = client's script, word for word. Numbers = landing-page demo project.
export const MS_FRAMES = 900;

const SCRIPT = `${loadScript().fontFamily}, cursive`;
const SERIF = `${loadSerif('italic', {weights: ['800', '900']}).fontFamily}, serif`;

const K = {
	navy: '#071233',
	navy2: '#0B1A3A',
	cream: '#F3EEE6',
	green: '#11914A',
	greenB: '#22C55E',
	yellow: '#F5B800',
	blue: '#7FB2F0',
	cyan: '#38BDF8',
	red: '#E5484D',
	white: '#FFFFFF',
	ink: '#0B1A3A',
	muted: '#8D9AB0',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sp = (f: number, delay = 0, damping = 14) => spring({frame: f - delay, fps: 30, config: {damping}});
const ease = Easing.inOut(Easing.cubic);

// ------------------------------------------------------------------ canvas
const Canvas: React.FC<{dark?: boolean; children?: React.ReactNode}> = ({dark, children}) => {
	const g = dark ? 'rgba(255,255,255,0.05)' : 'rgba(11,26,58,0.06)';
	return (
		<AbsoluteFill style={{background: dark ? `radial-gradient(circle at 50% 45%, #13245a 0%, ${K.navy} 70%)` : K.cream, fontFamily: FONT}}>
			<AbsoluteFill style={{backgroundImage: `linear-gradient(${g} 2px, transparent 2px), linear-gradient(90deg, ${g} 2px, transparent 2px)`, backgroundSize: '72px 72px'}} />
			{children}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ cursor + tags
const Tag: React.FC<{text: string; bg?: string; color?: string; size?: number}> = ({text, bg = K.yellow, color = K.ink, size = 26}) => (
	<div style={{background: bg, color, fontSize: size, fontWeight: 800, padding: '4px 12px', borderRadius: 6, whiteSpace: 'nowrap', fontFamily: FONT}}>{text}</div>
);

type Key = [number, number, number]; // frame, x, y
const Cursor: React.FC<{keys: Key[]; label?: string; clicks?: number[]; tagBg?: string}> = ({keys, label, clicks = [], tagBg}) => {
	const f = useCurrentFrame();
	const fr = keys.map((k) => k[0]);
	const x = interpolate(f, fr, keys.map((k) => k[1]), {...clamp, easing: ease});
	const y = interpolate(f, fr, keys.map((k) => k[2]), {...clamp, easing: ease});
	const press = clicks.reduce((m, c) => Math.max(m, interpolate(f, [c - 2, c, c + 6], [0, 1, 0], clamp)), 0);
	const o = interpolate(f, [keys[0][0], keys[0][0] + 4], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: o, zIndex: 50}}>
			{press > 0.05 && (
				<div style={{position: 'absolute', left: -34, top: -34, width: 68, height: 68, borderRadius: 34, border: `5px solid ${K.yellow}`, opacity: press, transform: `scale(${2 - press})`}} />
			)}
			<div style={{transform: `scale(${1 - press * 0.18})`, transformOrigin: '0 0'}}>
				<svg width={46} height={60} viewBox="-2 -2 32 46">
					<path d="M0,0 L0,36 L9,28 L16,42 L22,39 L15,25 L27,25 Z" fill="#fff" stroke="#000" strokeWidth={2.4} strokeLinejoin="round" />
				</svg>
			</div>
			{label && (
				<div style={{position: 'absolute', left: 34, top: 50}}>
					<Tag text={label} bg={tagBg} />
				</div>
			)}
		</div>
	);
};

const Handles: React.FC<{color: string}> = ({color}) => (
	<>
		{[
			[0, 0],
			[1, 0],
			[0, 1],
			[1, 1],
		].map(([a, b], i) => (
			<div key={i} style={{position: 'absolute', left: `calc(${a * 100}% - 9px)`, top: `calc(${b * 100}% - 9px)`, width: 18, height: 18, background: '#fff', border: `3px solid ${color}`}} />
		))}
	</>
);

// Selection frame around its child, like a design tool.
const Selected: React.FC<{show: number; label?: string; color?: string; children: React.ReactNode; pad?: number}> = ({show, label, color = K.cyan, children, pad = 14}) => (
	<div style={{position: 'relative', display: 'inline-block'}}>
		{children}
		<div style={{position: 'absolute', inset: -pad, border: `3px solid ${color}`, opacity: show, transform: `scale(${0.96 + show * 0.04})`, boxShadow: `0 0 18px ${color}66`}}>
			<Handles color={color} />
			{label && (
				<div style={{position: 'absolute', left: 0, top: 'calc(100% + 12px)'}}>
					<Tag text={label} bg={color} color={color === K.yellow ? K.ink : '#fff'} size={24} />
				</div>
			)}
		</div>
	</div>
);

// ------------------------------------------------------------------ kinetic letters
type LS = 'plain' | 'box' | 'it' | 'outline' | 'script';
type Letter = {c: string; s?: LS; col?: string; bg?: string};
const Kinetic: React.FC<{letters: Letter[]; at: number; size: number; stagger?: number; jitter?: number; boxes?: boolean}> = ({letters, at, size, stagger = 3, jitter = 0, boxes}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'inline-flex', alignItems: 'baseline', lineHeight: 1}}>
			{letters.map((l, i) => {
				const p = sp(f, at + i * stagger, 11);
				const s = l.s ?? 'plain';
				const col = l.col ?? K.white;
				const j = jitter ? Math.sin(f * 0.9 + i * 2.1) * jitter : 0;
				const st: React.CSSProperties = {
					display: 'inline-block',
					fontSize: size,
					fontWeight: 900,
					color: col,
					fontFamily: FONT,
					letterSpacing: -2,
					transform: `translateY(${(1 - p) * 80 + j}px) rotate(${(1 - p) * (i % 2 ? 25 : -25) + j * 0.6}deg) scale(${0.6 + p * 0.4})`,
					opacity: Math.min(1, p * 1.5),
					whiteSpace: 'pre',
					position: 'relative',
				};
				if (s === 'box') Object.assign(st, {background: l.bg ?? K.green, padding: '0 0.08em', margin: '0 0.03em'});
				if (s === 'it') Object.assign(st, {fontFamily: SERIF, fontStyle: 'italic'});
				if (s === 'outline') Object.assign(st, {color: 'transparent', WebkitTextStroke: `3px ${col}`});
				if (s === 'script') Object.assign(st, {fontFamily: SCRIPT, fontWeight: 400, fontSize: size * 1.35, letterSpacing: 0});
				return (
					<span key={i} style={st}>
						{l.c}
						{boxes && l.c.trim() && (
							<span style={{position: 'absolute', inset: '-4px -2px', border: `2px dashed ${K.yellow}`, opacity: interpolate(f, [at + 20, at + 26], [0, 0.9], clamp)}} />
						)}
					</span>
				);
			})}
		</div>
	);
};

// Handwritten script revealed left→right with a glowing pen tip.
const ScriptDraw: React.FC<{text: string; at: number; dur: number; size: number; color?: string; underline?: string}> = ({text, at, dur, size, color = K.yellow, underline}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	const u = interpolate(f, [at + dur - 4, at + dur + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<div style={{position: 'relative', display: 'inline-block', padding: '0 0.15em'}}>
			<div style={{fontFamily: SCRIPT, fontSize: size, color, lineHeight: 1.15, clipPath: `inset(-30% ${(1 - p) * 100}% -30% 0)`, whiteSpace: 'nowrap'}}>{text}</div>
			{p > 0 && p < 1 && (
				<div style={{position: 'absolute', left: `${p * 100}%`, top: '55%', width: 18, height: 18, borderRadius: 9, background: '#fff', boxShadow: `0 0 18px 8px ${K.greenB}, 0 0 40px 14px ${K.yellow}88`}} />
			)}
			{underline && (
				<svg style={{position: 'absolute', left: 0, bottom: -size * 0.06, width: '100%', height: size * 0.25}} viewBox="0 0 100 20" preserveAspectRatio="none">
					<path d="M2,16 Q50,2 98,8" fill="none" stroke={underline} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} strokeWidth={3.5} strokeLinecap="round" />
				</svg>
			)}
		</div>
	);
};

const TypeOn: React.FC<{text: string; at: number; cps?: number; style?: React.CSSProperties}> = ({text, at, cps = 1.2, style}) => {
	const f = useCurrentFrame();
	const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * cps)));
	const caret = f >= at && (n < text.length || Math.floor(f / 8) % 2 === 0);
	return (
		<div style={{whiteSpace: 'pre', ...style}}>
			{text.slice(0, n)}
			<span style={{color: K.yellow, opacity: caret ? 1 : 0}}>|</span>
		</div>
	);
};

// ------------------------------------------------------------------ pills, blobs, wheel, wipe
const Blobs: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
	const f = useCurrentFrame();
	return (
		<>
			<div style={{position: 'absolute', left: x - 260 * s + Math.sin(f / 14) * 30, top: y - 40 * s, width: 320 * s, height: 240 * s, borderRadius: '50%', background: K.yellow, filter: `blur(${60 * s}px)`, opacity: 0.55}} />
			<div style={{position: 'absolute', left: x + 20 * s + Math.cos(f / 12) * 30, top: y - 180 * s, width: 320 * s, height: 260 * s, borderRadius: '50%', background: K.greenB, filter: `blur(${60 * s}px)`, opacity: 0.6}} />
		</>
	);
};

const Pill: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({children, size = 46, style}) => (
	<div
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 18,
			background: '#fff',
			color: K.ink,
			fontWeight: 800,
			fontSize: size,
			padding: `${size * 0.42}px ${size * 0.9}px`,
			borderRadius: 999,
			boxShadow: '0 18px 50px rgba(11,26,58,0.18)',
			fontFamily: FONT,
			whiteSpace: 'nowrap',
			...style,
		}}
	>
		{children}
	</div>
);

const Check: React.FC<{on?: boolean; size?: number}> = ({on = true, size = 56}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, border: `4px solid ${K.green}`, background: on ? K.green : 'transparent', color: on ? '#fff' : K.green, fontSize: size * 0.55, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		✓
	</div>
);

// Vertical word wheel inside a pill (reference: Rekod → Semak → … → Siap).
const WordWheel: React.FC<{words: string[]; at: number; step: number; size?: number; width?: number; dark?: boolean}> = ({words, at, step, size = 64, width = 640, dark}) => {
	const f = useCurrentFrame();
	const fr: number[] = [];
	const val: number[] = [];
	for (let i = 1; i < words.length; i++) {
		fr.push(at + i * step, at + i * step + Math.round(step * 0.5));
		val.push(i - 1, i);
	}
	const pos = interpolate(f, fr, val, {...clamp, easing: ease});
	const ROW = size * 1.4;
	const last = pos > words.length - 1.05;
	return (
		<div style={{position: 'relative', width, height: ROW * 3}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: ROW - 6, height: ROW + 12, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : '#fff', boxShadow: last ? `0 0 50px ${K.greenB}88, inset 0 0 0 4px ${K.greenB}` : '0 18px 50px rgba(11,26,58,0.16)'}} />
			<div style={{position: 'absolute', left: size * 0.45, top: ROW + (ROW - size * 0.9) / 2}}>
				<Check on={last} size={size * 0.9} />
			</div>
			<div style={{position: 'absolute', inset: 0, overflow: 'hidden', maskImage: 'linear-gradient(transparent, #000 32%, #000 68%, transparent)'}}>
				<div style={{transform: `translateY(${ROW - pos * ROW}px)`}}>
					{words.map((w, i) => (
						<div key={w} style={{height: ROW, display: 'flex', alignItems: 'center', paddingLeft: size * 1.75, fontSize: size, fontWeight: 800, color: dark ? '#fff' : K.ink, opacity: Math.max(0.25, 1 - Math.abs(pos - i) * 0.75), fontFamily: FONT}}>
							{w}
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

const WIPE = [K.green, K.yellow, K.navy2, K.cream];
const BarWipe: React.FC<{at: number; mode: 'open' | 'cover'}> = ({at, mode}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{flexDirection: 'row', zIndex: 80}}>
			{WIPE.map((c, i) => {
				const a = at + i * 2;
				const y =
					mode === 'open'
						? interpolate(f, [a, a + 12], [0, -100], {...clamp, easing: Easing.in(Easing.cubic)})
						: interpolate(f, [a, a + 10], [100, 0], {...clamp, easing: Easing.out(Easing.cubic)});
				return <div key={c} style={{flex: 1, background: c, transform: `translateY(${y}%)`}} />;
			})}
		</AbsoluteFill>
	);
};

const Flash: React.FC<{color?: string}> = ({color = '#fff'}) => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{background: color, opacity: interpolate(f, [0, 4], [0.85, 0], clamp), zIndex: 90}} />;
};

const Head: React.FC<{top?: number; children: React.ReactNode; color?: string}> = ({top = 300, children, color = K.white}) => (
	<div style={{position: 'absolute', top, left: 50, right: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', color, fontWeight: 900, fontFamily: FONT, letterSpacing: -1.5, lineHeight: 1.08}}>
		{children}
	</div>
);

const Rise: React.FC<{at?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at = 0, children, style}) => {
	const f = useCurrentFrame();
	const p = sp(f, at, 15);
	return <div style={{opacity: p, transform: `translateY(${(1 - p) * 40}px)`, ...style}}>{children}</div>;
};

// ------------------------------------------------------------------ line icons
const Ico: React.FC<{k: string; size?: number; color?: string}> = ({k, size = 44, color = K.ink}) => {
	const p: Record<string, React.ReactNode> = {
		dash: <path d="M3 3h18v18H3zM3 9h18M9 9v12" />,
		user: <path d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-4 4-6 8-6s7 2 8 6" />,
		truck: <path d="M2 16V8h11v8M13 11h4l3 3v2h-7M4 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0" />,
		curve: <path d="M4 20C10 20 9 4 20 4" />,
		log: <path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5" />,
		photo: <path d="M3 5h18v14H3zM7 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0M21 17l-6-6-8 8" />,
	};
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
			{p[k]}
		</svg>
	);
};

const PHOTOS = ['site-frame.png', 'site-earthworks.png'];

// ================================================================== SCENE 1 (0–4s)
const S1Hook: React.FC = () => {
	const f = useCurrentFrame();
	const sel = interpolate(f, [72, 80], [0, 1], clamp);
	const cal = sp(f, 52);
	return (
		<Canvas dark>
			<Head top={330}>
				<TypeOn text="Esok progress meeting," at={8} cps={1.1} style={{fontSize: 74}} />
				<Rise at={34}>
					<div style={{fontSize: 66, color: '#D6DDEA'}}>tapi report masih</div>
				</Rise>
				<div style={{marginTop: 24}}>
					<Selected show={sel} label="⚠ belum siap" color={K.red}>
						<Kinetic
							at={42}
							size={150}
							letters={[
								{c: 't', s: 'box', bg: K.green},
								{c: 'a', s: 'it', col: K.yellow},
								{c: 'k'},
								{c: ' '},
								{c: 's', s: 'outline'},
								{c: 'i', s: 'it', col: K.greenB},
								{c: 'a'},
								{c: 'p', s: 'box', bg: K.yellow, col: K.ink},
								{c: '?', s: 'script', col: K.yellow},
							]}
						/>
					</Selected>
				</div>
			</Head>
			<div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: cal, transform: `translateY(${(1 - cal) * 40}px)`}}>
				<Pill size={34}>
					<span style={{fontSize: 40}}>📅</span> Progress Meeting <span style={{color: K.red}}>· Esok 9:00 AM</span>
				</Pill>
			</div>
			<Cursor
				keys={[
					[20, 980, 1500],
					[60, 780, 930],
					[80, 700, 900],
					[120, 900, 1240],
				]}
				clicks={[80]}
				label="Bos"
			/>
			<BarWipe at={0} mode="open" />
		</Canvas>
	);
};

// ================================================================== SCENE 2 (4–9s) three fast cuts
const FILES = ['Progress_v3.xlsx', 'Progress_v3_final.xlsx', 'Progress_FINAL2.xlsx'];
const S2Excel: React.FC = () => {
	const f = useCurrentFrame();
	const front = Math.floor(f / 10) % 3;
	return (
		<Canvas>
			<Head top={320} color={K.ink}>
				<Rise>
					<div style={{fontSize: 80}}>Progress dekat</div>
				</Rise>
				<Kinetic
					at={4}
					size={170}
					stagger={2}
					boxes
					letters={[
						{c: 'E', s: 'box', bg: K.green},
						{c: 'x', col: K.yellow},
						{c: 'c', col: K.ink},
						{c: 'e', s: 'it', col: K.green},
						{c: 'l', col: K.blue},
						{c: '.', col: K.ink},
					]}
				/>
			</Head>
			<div style={{position: 'absolute', top: 880, left: 0, right: 0, height: 400}}>
				{FILES.map((n, i) => {
					const order = (i - front + 3) % 3;
					const p = sp(f, 6 + i * 4, 13);
					return (
						<div key={n} style={{position: 'absolute', left: 120 + order * 46, top: order * 96, zIndex: 3 - order, opacity: p, transform: `translateX(${(1 - p) * 300}px) rotate(${(order - 1) * -3}deg) scale(${1 - order * 0.05})`}}>
							<Pill size={40} style={{filter: order ? 'brightness(0.94)' : undefined}}>
								<div style={{width: 60, height: 60, borderRadius: 14, background: '#1f7a46', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30, fontWeight: 900}}>X</div>
								{n}
							</Pill>
						</div>
					);
				})}
			</div>
			<Cursor keys={[[0, 900, 1500], [14, 760, 1000], [50, 740, 1010]]} clicks={[20, 30, 40]} label="Site Eng" />
		</Canvas>
	);
};

const S2Whatsapp: React.FC = () => {
	const f = useCurrentFrame();
	const pill = sp(f, 4, 12);
	return (
		<Canvas>
			<Head top={320} color={K.ink}>
				<Rise>
					<div style={{fontSize: 80}}>Gambar dalam</div>
				</Rise>
			</Head>
			<div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<div style={{position: 'relative'}}>
					<Blobs x={300} y={100} s={0.9} />
					<div style={{transform: `scale(${pill})`, position: 'relative'}}>
						<Pill size={92} style={{padding: '34px 70px'}}>
							<span style={{color: K.green}}>WhatsApp.</span>
						</Pill>
					</div>
				</div>
			</div>
			{Array.from({length: 9}).map((_, i) => {
				const p = sp(f, 6 + i * 3, 16);
				const tx = [110, 640, 380, 800, 40, 520, 240, 760, 440][i];
				const ty = [800, 840, 980, 1060, 1160, 1220, 1420, 1400, 1580][i];
				const rot = ((i * 37) % 30) - 15 + Math.sin(f / 8 + i) * 4;
				const drift = f * (i % 2 ? -1.2 : 1.2);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: tx + drift,
							top: ty + (1 - p) * 500,
							width: 230,
							height: 230,
							borderRadius: 40,
							overflow: 'hidden',
							opacity: p,
							transform: `rotate(${rot}deg) scale(${0.7 + p * 0.3})`,
							boxShadow: '-8px 0 0 rgba(229,72,77,0.35), 8px 0 0 rgba(56,189,248,0.35), 0 24px 50px rgba(11,26,58,0.3)',
							border: '6px solid #fff',
						}}
					>
						<Img src={staticFile(PHOTOS[i % 2])} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(i * 31) % 100}% 50%`, transform: 'scale(1.6)'}} />
					</div>
				);
			})}
			<Cursor keys={[[0, 980, 1300], [10, 640, 630], [50, 660, 650]]} clicks={[14]} label="Site Eng" />
		</Canvas>
	);
};

const MESS = ['Laporan Harian', 'Foto Tapak', 'Pekerja', 'Jentera', 'Bahan', 'Cuaca', 'RFI', 'Defect', 'Progress %'];
const S2Mess: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Canvas>
			<Head top={320} color={K.ink}>
				<Rise>
					<div style={{fontSize: 80}}>Rekod kerja pula</div>
				</Rise>
				<Kinetic
					at={4}
					size={150}
					stagger={2}
					jitter={6}
					letters={[
						{c: 'b', s: 'box', bg: K.red},
						{c: 'e', s: 'it', col: K.yellow},
						{c: 'r', col: K.ink},
						{c: 's', s: 'outline', col: K.ink},
						{c: 'e', s: 'it', col: K.green},
						{c: 'p', col: K.blue},
						{c: 'a', s: 'box', bg: K.yellow, col: K.ink},
						{c: 'h', col: K.ink},
						{c: '.', s: 'script', col: K.red},
					]}
				/>
			</Head>
			{MESS.map((m, i) => {
				const p = sp(f, 4 + i * 2, 10);
				const x = [60, 560, 290, 620, 100, 470, 740, 210, 520][i];
				const y = [860, 900, 1010, 1100, 1180, 1270, 1010, 1390, 1450][i];
				const r = ((i * 47) % 40) - 20 + Math.sin(f / 4 + i) * 3;
				return (
					<div key={m} style={{position: 'absolute', left: x + (1 - p) * (i % 2 ? 500 : -500), top: y, transform: `rotate(${r}deg)`, opacity: p}}>
						<Pill size={34}>
							<span style={{width: 16, height: 16, borderRadius: 8, background: [K.green, K.yellow, K.ink][i % 3]}} />
							{m}
						</Pill>
					</div>
				);
			})}
		</Canvas>
	);
};

const S2Chaos: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={50}>
			<S2Excel />
			<Flash />
		</Sequence>
		<Sequence from={50} durationInFrames={50}>
			<S2Whatsapp />
			<Flash />
		</Sequence>
		<Sequence from={100} durationInFrames={50}>
			<S2Mess />
			<Flash />
		</Sequence>
	</AbsoluteFill>
);

// ================================================================== SCENE 3 (9–13s)
const DAYS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const S3Time: React.FC = () => {
	const f = useCurrentFrame();
	const speed = interpolate(f, [0, 100], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
	const ang = f * 4 + speed * f * 30;
	const dark = interpolate(f, [106, 118], [0, 1], clamp);
	return (
		<Canvas dark>
			<Head top={290}>
				<Rise>
					<div style={{fontSize: 66}}>
						Berapa banyak masa habis
						<br />
						setiap minggu
					</div>
				</Rise>
				<Rise at={30}>
					<div style={{fontSize: 62, color: '#D6DDEA'}}>semata-mata nak</div>
				</Rise>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<Kinetic
						at={36}
						size={96}
						stagger={2}
						letters={[
							{c: 'k', s: 'box', bg: K.green},
							{c: 'u', s: 'it', col: K.yellow},
							{c: 'm'},
							{c: 'p', s: 'outline'},
							{c: 'u', s: 'it', col: K.greenB},
							{c: 'l', col: K.blue},
							{c: 'k'},
							{c: 'a', s: 'box', bg: K.yellow, col: K.ink},
							{c: 'n'},
						]}
					/>
					<ScriptDraw text="data?" at={58} dur={22} size={120} />
				</div>
			</Head>
			<div style={{position: 'absolute', left: 540 - 170, top: 960, width: 340, height: 340}}>
				<svg width={340} height={340} viewBox="-170 -170 340 340">
					<circle r={150} fill="rgba(255,255,255,0.04)" stroke={K.greenB} strokeWidth={6} />
					{Array.from({length: 12}).map((_, i) => (
						<circle key={i} cx={Math.sin((i / 12) * Math.PI * 2) * 122} cy={-Math.cos((i / 12) * Math.PI * 2) * 122} r={i % 3 ? 4 : 8} fill="#fff" opacity={0.8} />
					))}
					<line x1={0} y1={0} x2={0} y2={-80} stroke="#fff" strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang / 12})`} />
					<line x1={0} y1={0} x2={0} y2={-118} stroke={K.yellow} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang})`} />
					<circle r={12} fill={K.yellow} />
				</svg>
			</div>
			<div style={{position: 'absolute', top: 1330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<WordWheel words={DAYS} at={4} step={18} size={50} width={460} dark />
			</div>
			<AbsoluteFill style={{background: '#000', opacity: dark}} />
		</Canvas>
	);
};

// ================================================================== SCENE 4 (13–23s)
const Cube: React.FC<{i: number; f: number}> = ({i, f}) => {
	const cols = [K.green, '#3B6FB6', K.yellow, '#E8EEF6', K.green, '#5B8FD8', K.green];
	const t = f - 40 - i * 2;
	const x = interpolate(t, [0, 40], [1200 + i * 60, -300 + i * 120], clamp);
	const y = 520 + ((i * 173) % 700) + Math.sin(t / 6 + i) * 20;
	const s = 0.6 + ((i * 37) % 50) / 60;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: 130 * s,
				height: 130 * s,
				borderRadius: 34 * s,
				background: `linear-gradient(140deg, ${cols[i]}, ${cols[i]}99)`,
				transform: `rotate(${t * 3 + i * 20}deg) skew(${8 - i}deg)`,
				boxShadow: 'inset 0 6px 14px rgba(255,255,255,0.45), -6px 0 0 rgba(229,72,77,0.35), 6px 0 0 rgba(56,189,248,0.35)',
				filter: i % 3 === 0 ? 'blur(4px)' : undefined,
				opacity: t > 0 && t < 40 ? 1 : 0,
				zIndex: 40,
			}}
		/>
	);
};

const S4Brand: React.FC = () => {
	const f = useCurrentFrame();
	const naailOut = interpolate(f, [70, 78], [1, 0], clamp);
	return (
		<Canvas dark>
			<div style={{position: 'absolute', top: 540, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: naailOut}}>
				<Rise at={8}>
					<div style={{fontSize: 64, fontWeight: 800, color: '#D6DDEA'}}>Dengan</div>
				</Rise>
				<div style={{position: 'relative'}}>
					<Kinetic
						at={14}
						size={230}
						stagger={4}
						boxes
						letters={[
							{c: 'N', s: 'box', bg: K.green},
							{c: 'A', s: 'it', col: K.yellow},
							{c: 'A'},
							{c: 'I', s: 'it', col: K.greenB},
							{c: 'L', col: K.blue},
						]}
					/>
					<div style={{position: 'absolute', left: 0, top: 'calc(100% + 16px)', opacity: interpolate(f, [36, 40], [0, 1], clamp)}}>
						<Tag text="Inter 900" size={24} />
					</div>
				</div>
			</div>
			{Array.from({length: 7}).map((_, i) => (
				<Cube key={i} i={i} f={f} />
			))}
			{f < 78 && <Cursor keys={[[20, 900, 1300], [44, 640, 900], [76, 660, 920]]} clicks={[48]} label="NAAIL" />}
			{f >= 76 && (
				<div style={{position: 'absolute', top: 470, left: 120, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
					<Kinetic at={78} size={170} stagger={3} letters={[{c: 'S'}, {c: 'i', col: K.yellow}, {c: 't'}, {c: 'e'}]} />
					<Rise at={84}>
						<div style={{fontSize: 140, fontWeight: 900, color: '#fff', padding: '0 24px', letterSpacing: -3, border: `6px solid ${K.greenB}`, lineHeight: 1.15}}>Control</div>
					</Rise>
					<ScriptDraw text="Advanced," at={90} dur={22} size={190} underline={K.greenB} />
				</div>
			)}
		</Canvas>
	);
};

// ---- workbook views (redrawn from the landing-page demo numbers)
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3, 57.4, 64.2, 73.2, 80.9, 88.9, 95.0, 98.5, 100];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];
const Num: React.FC<{to: number; at: number}> = ({to, at}) => {
	const f = useCurrentFrame();
	const v = interpolate(f, [at, at + 24], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return <>{v.toFixed(1).replace('-', '−')}%</>;
};
const ViewDashboard: React.FC = () => {
	const f = useCurrentFrame();
	const tile = (l: string, v: number, c: string, at: number) => (
		<div style={{flex: 1, background: '#F3F6FA', borderRadius: 16, padding: '14px 16px', borderTop: `8px solid ${c}`}}>
			<div style={{fontSize: 20, fontWeight: 800, color: '#5b6b80'}}>{l}</div>
			<div style={{fontSize: 52, fontWeight: 900, color: c}}>
				<Num to={v} at={at} />
			</div>
		</div>
	);
	return (
		<div style={{padding: 24, display: 'flex', flexDirection: 'column', gap: 16}}>
			<div style={{fontSize: 26, fontWeight: 900, color: K.ink}}>
				DASHBOARD <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>Projek demo · Plan vs Actual</span>
			</div>
			<div style={{display: 'flex', gap: 12}}>
				{tile('PLAN', 47.3, '#2563EB', 2)}
				{tile('ACTUAL', 37.2, K.green, 6)}
				{tile('LEWAT', -10.1, '#D97706', 12)}
			</div>
			{(
				[
					['Plan', 47.3, '#2563EB'],
					['Actual', 37.2, K.green],
				] as const
			).map(([l, v, c], i) => (
				<div key={l} style={{display: 'flex', alignItems: 'center', gap: 12}}>
					<div style={{width: 76, fontSize: 20, fontWeight: 700, color: '#5b6b80'}}>{l}</div>
					<div style={{flex: 1, height: 20, background: '#E6EBF2', borderRadius: 10}}>
						<div style={{width: `${interpolate(f, [8 + i * 4, 32 + i * 4], [0, v], clamp)}%`, height: '100%', background: c, borderRadius: 10}} />
					</div>
				</div>
			))}
			<div style={{display: 'flex', gap: 10}}>
				{[
					['RFI', '2'],
					['NCR / Kecacatan', '2'],
					['Serahan', '0'],
				].map(([l, v]) => (
					<div key={l} style={{flex: 1, background: '#F3F6FA', borderRadius: 12, padding: '8px 12px', fontSize: 18, fontWeight: 700, color: '#5b6b80'}}>
						{l}
						<div style={{fontSize: 32, fontWeight: 900, color: K.ink}}>{v}</div>
					</div>
				))}
			</div>
		</div>
	);
};
const ViewSCurve: React.FC = () => {
	const f = useCurrentFrame();
	const W = 800;
	const H = 300;
	const x = (i: number) => (i / (PLAN.length - 1)) * W;
	const y = (v: number) => H - (v / 100) * H;
	const path = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
	const p1 = interpolate(f, [0, 20], [0, 1], {...clamp, easing: ease});
	const p2 = interpolate(f, [6, 26], [0, 1], {...clamp, easing: ease});
	const tag = interpolate(f, [26, 30], [0, 1], clamp);
	return (
		<div style={{padding: 24}}>
			<div style={{fontSize: 26, fontWeight: 900, color: K.ink, marginBottom: 10}}>
				S-CURVE <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>Plan (Baseline) vs Actual</span>
			</div>
			<svg width={W + 40} height={H + 50} viewBox={`-20 -10 ${W + 40} ${H + 50}`}>
				{[0, 25, 50, 75, 100].map((g) => (
					<line key={g} x1={0} x2={W} y1={y(g)} y2={y(g)} stroke="#E1E6EE" strokeWidth={2} />
				))}
				<path d={path(PLAN)} fill="none" stroke="#2563EB" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} />
				<path d={path(ACTUAL)} fill="none" stroke={K.green} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />
				<line x1={x(9)} x2={x(9)} y1={y(47.3)} y2={y(37.2)} stroke="#D97706" strokeWidth={3} strokeDasharray="8 6" opacity={tag} />
				<circle cx={x(9)} cy={y(37.2)} r={9} fill={K.green} opacity={tag} />
				<text x={x(9) + 16} y={y(42)} fontSize={22} fontWeight={800} fill="#D97706" opacity={tag} fontFamily={FONT}>
					Hari ini · −10.1%
				</text>
			</svg>
		</div>
	);
};
const ViewLog: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<div style={{padding: 24}}>
			<div style={{fontSize: 26, fontWeight: 900, color: K.ink, marginBottom: 10}}>
				DAILY SITE LOG <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>Cuaca · aktiviti · isu</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: '0.8fr 0.7fr 1.6fr 1fr', border: '2px solid #D7DEE8'}}>
				{['Tarikh', 'Cuaca', 'Aktiviti', 'Isu'].map((c) => (
					<div key={c} style={{background: K.ink, color: '#fff', fontSize: 20, fontWeight: 800, padding: '9px 12px'}}>
						{c}
					</div>
				))}
				{Array.from({length: 24}).map((_, i) => {
					const row = Math.floor(i / 4);
					const w = interpolate(f, [row * 3, row * 3 + 5], [0, 1], clamp);
					return (
						<div key={i} style={{borderTop: '2px solid #E3E8EF', padding: 12, background: row % 2 ? '#F7F9FC' : '#fff'}}>
							<div style={{height: 10, width: `${w * (45 + ((i * 31) % 45))}%`, background: '#B9C4D3', borderRadius: 5}} />
						</div>
					);
				})}
			</div>
		</div>
	);
};
const ViewPhoto: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<div style={{padding: 24}}>
			<div style={{fontSize: 26, fontWeight: 900, color: K.ink, marginBottom: 10}}>
				PHOTO REPORT <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>4 panel · sedia cetak</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10}}>
				{[0, 1, 2, 3].map((i) => {
					const p = sp(f, i * 3, 14);
					return (
						<div key={i} style={{border: '2px solid #D7DEE8', borderRadius: 8, overflow: 'hidden', opacity: p, transform: `scale(${0.9 + 0.1 * p})`}}>
							<Img src={staticFile(PHOTOS[i % 2])} style={{width: '100%', height: 112, objectFit: 'cover', objectPosition: `${[30, 50, 80, 20][i]}% 40%`}} />
							<div style={{fontSize: 16, fontWeight: 700, color: '#4a5a70', padding: '5px 10px'}}>{i === 0 ? 'PH-0001 · GF · East · Setting out' : `PH-000${i + 1}`}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

const ORBIT = [
	['Dashboard', K.green],
	['Work Progress', K.ink],
	['S-Curve', K.ink],
	['Daily Site Log', K.green],
	['Photo Report', K.yellow],
	['Pekerja', K.ink],
	['Jentera', K.green],
	['Bahan', K.yellow],
	['Cuaca', K.yellow],
	['RFI · NCR', K.ink],
] as const;

const S4Orbit: React.FC = () => {
	const f = useCurrentFrame();
	const suck = interpolate(f, [52, 68], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const ring = sp(f, 0, 12);
	return (
		<Canvas>
			<Head top={300} color={K.ink}>
				<Rise at={2}>
					<div style={{fontSize: 68}}>
						urus <span style={{background: K.yellow, padding: '0 10px'}}>progress</span>, rekod kerja
					</div>
				</Rise>
				<Rise at={10}>
					<div style={{fontSize: 68}}>
						dan <span style={{fontFamily: SERIF, fontStyle: 'italic', color: K.green}}>monitoring</span> projek
					</div>
				</Rise>
			</Head>
			<div style={{position: 'absolute', left: 540, top: 1060}}>
				<div style={{position: 'absolute', left: -90, top: -90, width: 180, height: 180, borderRadius: 90, background: '#fff', border: `6px solid ${K.green}`, transform: `scale(${ring * (1 + suck * 0.3)})`, boxShadow: `0 0 ${40 + suck * 60}px ${K.greenB}88`}} />
				{ORBIT.map(([t, c], i) => {
					const a = (i / ORBIT.length) * Math.PI * 2 + f * 0.025;
					const rx = 380 * (1 - suck);
					const ry = 330 * (1 - suck);
					const p = sp(f, i * 2, 13);
					return (
						<div key={t} style={{position: 'absolute', left: Math.cos(a) * rx * p, top: Math.sin(a) * ry * p, transform: `translate(-50%, -50%) scale(${(1 - suck * 0.8) * p})`, opacity: 1 - suck}}>
							<Pill size={30} style={{padding: '14px 26px'}}>
								<span style={{width: 16, height: 16, borderRadius: 8, background: c}} />
								{t}
							</Pill>
						</div>
					);
				})}
			</div>
		</Canvas>
	);
};

const VIEWS = [
	{at: 0, k: 'dash', label: 'Dashboard', C: ViewDashboard},
	{at: 40, k: 'curve', label: 'S-Curve', C: ViewSCurve},
	{at: 75, k: 'log', label: 'Daily Site Log', C: ViewLog},
	{at: 92, k: 'photo', label: 'Photo Report', C: ViewPhoto},
];
const TOOLBAR = ['dash', 'curve', 'log', 'photo', 'user', 'truck'];
const ICON_X = (i: number) => 540 - 2.5 * 120 + i * 120 - 37;

const S4Workbook: React.FC = () => {
	const f = useCurrentFrame();
	const win = sp(f, 0, 15);
	const active = [...VIEWS].reverse().find((v) => f >= v.at) ?? VIEWS[0];
	return (
		<Canvas>
			<Head top={290} color={K.ink}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 22, fontSize: 78}}>
					<Rise>dalam</Rise>
					<Rise at={4}>
						<span style={{fontFamily: SERIF, fontStyle: 'italic', color: K.green}}>satu</span>
					</Rise>
					<Rise at={8}>workbook</Rise>
				</div>
				<Kinetic
					at={12}
					size={130}
					stagger={2}
					boxes
					letters={[
						{c: 'E', s: 'box', bg: K.green},
						{c: 'x', col: K.yellow},
						{c: 'c', col: K.ink},
						{c: 'e', s: 'it', col: K.green},
						{c: 'l', col: K.blue},
						{c: '.', col: K.ink},
					]}
				/>
			</Head>
			<div style={{position: 'absolute', left: 60, right: 60, top: 650, opacity: win, transform: `translateY(${(1 - win) * 200}px) scale(${0.9 + win * 0.1})`}}>
				<div style={{background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 40px 90px rgba(11,26,58,0.25)', height: 520}}>
					<div style={{height: 44, background: '#1f6f43', color: '#fff', fontSize: 19, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px'}}>
						{['#ff5f57', '#febc2e', '#28c840'].map((c) => (
							<span key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
						))}
						<span style={{marginLeft: 10}}>NAAIL Site Control Advanced v0.23.1.xlsm</span>
					</div>
					<div style={{position: 'relative', height: 476}}>
						{VIEWS.map((v, i) => (
							<Sequence key={v.k} from={v.at} durationInFrames={(VIEWS[i + 1]?.at ?? 200) - v.at} layout="none">
								<div style={{position: 'absolute', inset: 0}}>
									<v.C />
								</div>
							</Sequence>
						))}
					</div>
				</div>
				<div style={{position: 'absolute', right: 24, top: -26}}>
					<Tag text={active.label} size={32} />
				</div>
			</div>
			<div style={{position: 'absolute', top: 1220, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: sp(f, 6), transform: 'perspective(900px) rotateX(16deg)'}}>
				<div style={{background: '#fff', borderRadius: 34, padding: '18px 26px', display: 'flex', gap: 46, boxShadow: '0 24px 60px rgba(11,26,58,0.2)'}}>
					{TOOLBAR.map((k) => {
						const on = active.k === k;
						return (
							<div key={k} style={{width: 74, height: 74, borderRadius: 18, background: on ? K.green : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<Ico k={k} size={44} color={on ? '#fff' : K.ink} />
							</div>
						);
					})}
				</div>
			</div>
			<Cursor
				keys={[
					[0, 900, 1600],
					[30, ICON_X(1) + 40, 1265],
					[62, ICON_X(1) + 40, 1265],
					[72, ICON_X(2) + 40, 1265],
					[86, ICON_X(3) + 40, 1265],
					[110, ICON_X(3) + 50, 1285],
				]}
				clicks={[40, 75, 92]}
				label="Rekod"
			/>
		</Canvas>
	);
};

const S4Solution: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={120}>
			<S4Brand />
		</Sequence>
		<Sequence from={120} durationInFrames={70}>
			<S4Orbit />
			<Flash />
		</Sequence>
		<Sequence from={190} durationInFrames={110}>
			<S4Workbook />
			<Flash color={K.greenB} />
		</Sequence>
		<Sequence durationInFrames={30}>
			<BarWipe at={0} mode="open" />
		</Sequence>
	</AbsoluteFill>
);

// ================================================================== SCENE 5 (23–27s)
const S5Calm: React.FC = () => (
	<Canvas>
		<Head top={300} color={K.ink}>
			<Rise>
				<div style={{fontSize: 78}}>
					Kurangkan kerja
					<br />
					berulang.
				</div>
			</Rise>
			<div style={{display: 'flex', alignItems: 'center', gap: 6}}>
				<Rise at={40}>
					<div style={{fontSize: 74}}>Lebih fokus pada</div>
				</Rise>
				<ScriptDraw text="projek." at={50} dur={24} size={120} color={K.green} underline={K.yellow} />
			</div>
		</Head>
		<div style={{position: 'absolute', top: 900, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div style={{position: 'relative'}}>
				<Blobs x={330} y={170} s={0.8} />
				<div style={{position: 'relative'}}>
					<WordWheel words={['Rekod', 'Semak', 'Lapor', 'Hantar', 'Siap!']} at={0} step={20} size={68} width={640} />
				</div>
			</div>
		</div>
	</Canvas>
);

// ================================================================== SCENE 6 (27–30s)
const S6End: React.FC = () => {
	const f = useCurrentFrame();
	const strike = interpolate(f, [30, 38], [0, 100], clamp);
	const press = interpolate(f, [20, 22, 28], [0, 1, 0], clamp);
	const pulse = 1 + Math.max(0, Math.sin((f - 44) / 5)) * 0.03;
	return (
		<Canvas>
			<div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
				<Rise>
					<Img src={staticFile('logo.png')} style={{width: 540}} />
				</Rise>
				<Rise at={4}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 50, fontWeight: 900, color: K.ink}}>
						Site Control <span style={{fontFamily: SCRIPT, fontWeight: 400, fontSize: 84, color: '#D49B00'}}>Advanced</span>
						<Tag text="v0.23.1" size={24} />
					</div>
				</Rise>
				<div style={{position: 'relative', marginTop: 26}}>
					<Blobs x={330} y={30} s={0.8} />
					<Rise at={8} style={{position: 'relative'}}>
						<Pill size={44} style={{transform: `scale(${1 - press * 0.04})`}}>
							Dapatkan NAAIL Advanced sekarang.
						</Pill>
					</Rise>
				</div>
				<Rise at={24}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 22, color: K.ink, marginTop: 14}}>
						<span style={{fontSize: 56, fontWeight: 800}}>Hanya</span>
						<span style={{fontSize: 170, fontWeight: 900, letterSpacing: -5, lineHeight: 1, background: K.yellow, padding: '0 16px'}}>RM88</span>
						<span style={{position: 'relative', fontSize: 54, fontWeight: 700, color: K.muted}}>
							RM111
							<span style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: K.red}} />
						</span>
					</div>
				</Rise>
				<Rise at={32}>
					<div style={{fontSize: 32, color: '#5b6b80', fontWeight: 600}}>harga 100 pembeli pertama</div>
				</Rise>
				<Rise at={38}>
					<div style={{background: K.green, color: '#fff', fontSize: 46, fontWeight: 900, padding: '24px 60px', borderRadius: 999, transform: `scale(${pulse})`, boxShadow: '0 14px 40px rgba(17,145,74,0.45)'}}>
						Beli sekarang →
					</div>
				</Rise>
				<Rise at={42}>
					<div style={{fontSize: 30, color: K.ink, fontWeight: 700}}>naail-building-advanced.pages.dev</div>
				</Rise>
			</div>
			<Cursor keys={[[6, 980, 1500], [20, 880, 650], [60, 940, 600]]} clicks={[22]} label="Kau" />
			<BarWipe at={78} mode="cover" />
		</Canvas>
	);
};

// ================================================================== timeline
const SCENES = [
	{id: 'hook', from: 0, dur: 120, C: S1Hook},
	{id: 'chaos', from: 120, dur: 150, C: S2Chaos},
	{id: 'time', from: 270, dur: 120, C: S3Time},
	{id: 'solution', from: 390, dur: 300, C: S4Solution},
	{id: 'calm', from: 690, dur: 120, C: S5Calm},
	{id: 'end', from: 810, dur: 90, C: S6End},
];

export const MeetingStress: React.FC = () => (
	<AbsoluteFill style={{background: K.navy, fontFamily: FONT}}>
		<Audio src={staticFile('meeting-stress-audio.mp3')} />
		{SCENES.map((s) => (
			<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
				<s.C />
				{s.id === 'time' || s.id === 'calm' || s.id === 'end' ? <Flash /> : null}
			</Sequence>
		))}
	</AbsoluteFill>
);
