// 9:16 motion-graphic remake of a reference clip's STYLE, re-done with the
// NAAIL Site Control brand. Each scene is a self-contained building block
// (see .claude/skills/tiru-gaya-video/SKILL.md for the effect -> block map).
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	Sequence,
	interpolate,
	random,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {loadFont as loadScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadSerif} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadMono} from '@remotion/google-fonts/SpaceMono';
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as loadPacifico} from '@remotion/google-fonts/Pacifico';
import {C, FONT} from './theme';

const SCRIPT = loadScript('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const SERIF = loadSerif('italic', {weights: ['700'], subsets: ['latin']}).fontFamily;
const MONO = loadMono('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const BEBAS = loadBebas('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const PACIFICO = loadPacifico('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

// ---------- timing (30 fps): one array, so a retime is a one-line change ----------
export const SCENES = {
	barsIn: {from: 0, dur: 26},
	toolbar: {from: 20, dur: 92},
	signature: {from: 112, dur: 130},
	pill: {from: 242, dur: 36},
	title: {from: 278, dur: 128},
	word: {from: 406, dur: 128},
	orbit: {from: 534, dur: 70},
	roller: {from: 604, dur: 92},
	barsOut: {from: 688, dur: 26},
};
export const GAYA_TOTAL = 714;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Palette: NAAIL navy + green + safety amber + blueprint cream.
// Deliberately NOT the reference's charcoal / cyan / red-orange / olive.
const AMBER = '#F5B700';
const STEEL = '#1F3B6E';
const SKY = '#7FB3E6';
const INK = C.navyDeep;
const PAPER = '#F5F1E8';
const BRAND = [C.green, AMBER, STEEL, PAPER];

const useSpring = (delay = 0, damping = 14, stiffness = 120) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping, stiffness}});
};

// ---------- Cursor: arrow that follows keyframed points, clicks shrink it ----------
const Cursor: React.FC<{
	path: [number, number, number][]; // [frame, x, y]
	clicks?: number[];
	label?: string;
}> = ({path, clicks = [], label}) => {
	const f = useCurrentFrame();
	const fs = path.map((p) => p[0]);
	const opt = {...clamp, easing: Easing.inOut(Easing.cubic)};
	const x = interpolate(f, fs, path.map((p) => p[1]), opt);
	const y = interpolate(f, fs, path.map((p) => p[2]), opt);
	const press = clicks.reduce(
		(s, c) => Math.min(s, interpolate(f, [c - 3, c, c + 4], [1, 0.8, 1], clamp)),
		1,
	);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `scale(${press})`, transformOrigin: '0 0'}}>
			<svg width="56" height="64" viewBox="0 0 28 32">
				<path d="M2 2 L2 26 L8 20 L12 30 L16 28 L12 18 L20 18 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
			</svg>
			{label ? (
				<div style={{position: 'absolute', left: 40, top: 52, background: AMBER, color: C.navy, font: `700 26px ${FONT}`, padding: '6px 14px', borderRadius: 8}}>
					{label}
				</div>
			) : null}
		</div>
	);
};

// ---------- 1. Colour bars wipe ----------
const ColorBars: React.FC<{dir: 'in' | 'out'; dur: number}> = ({dir, dur}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			{BRAND.map((c, i) => {
				const d = i * 3;
				const t = interpolate(f, [d, d + dur - 9], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
				// in: bars start covering, slide up off screen; out: slide up from below to cover
				const y = dir === 'in' ? -t * 100 : (1 - t) * 100;
				return (
					<div key={c} style={{position: 'absolute', left: `${i * 25}%`, width: '25.2%', top: 0, bottom: 0, background: c, transform: `translateY(${y}%)`}} />
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- 2. Icon card pops, opens into a toolbar, cursor picks a tool ----------
const ToolIcon: React.FC<{i: number; active: boolean}> = ({i, active}) => {
	const s = active ? '#fff' : '#333';
	const icons = [
		<path key="a" d="M6 6h20v20H6z M6 13h20 M13 13v13" fill="none" stroke={s} strokeWidth="2.4" />, // laporan
		<g key="b" stroke={s} strokeWidth="2.4" fill="none"><circle cx="16" cy="16" r="5" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M7 25l3-3M22 10l3-3" /></g>, // cuaca
		<g key="c" stroke={s} strokeWidth="2.4" fill="none"><circle cx="16" cy="10" r="5" /><path d="M6 28c0-6 4-10 10-10s10 4 10 10" /></g>, // pekerja
		<g key="d" stroke={s} strokeWidth="2.4" fill="none"><path d="M3 22V14h12l4 8z M15 14V8h6l6 14H19" /><circle cx="9" cy="24" r="3" /><circle cx="22" cy="24" r="3" /></g>, // jentera
		<g key="e" stroke={s} strokeWidth="2.4" fill="none"><path d="M4 10l12-6 12 6-12 6z M4 10v12l12 6 12-6V10 M16 16v12" /></g>, // bahan
		<path key="f" d="M4 27C12 27 12 6 28 5" fill="none" stroke={s} strokeWidth="2.6" />, // s-curve
	];
	return (
		<div style={{width: 74, height: 74, borderRadius: 16, background: active ? C.green : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<svg width="44" height="44" viewBox="0 0 32 32">{icons[i]}</svg>
		</div>
	);
};

const ToolbarScene: React.FC = () => {
	const f = useCurrentFrame();
	const pop = useSpring(2, 11);
	const open = interpolate(f, [22, 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const active = f >= 58 ? 5 : -1;
	const tilt = interpolate(f, [68, 90], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const w = interpolate(open, [0, 1], [170, 760]);
	return (
		<AbsoluteFill style={{background: INK}}>
			<div
				style={{
					position: 'absolute',
					left: 540 - w / 2,
					top: 820,
					width: w,
					height: 170,
					borderRadius: 40,
					background: '#fff',
					boxShadow: '0 30px 80px rgba(0,0,0,.5)',
					transform: `scale(${pop}) perspective(1200px) rotateX(${tilt * 50}deg) rotateZ(${-tilt * 8}deg) translateY(${tilt * 900}px)`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: open < 0.5 ? 'center' : 'space-around',
					padding: '0 26px',
					overflow: 'hidden',
				}}
			>
				{open < 0.5 ? (
					<div style={{width: 110, height: 110, borderRadius: 26, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<svg width="60" height="60" viewBox="0 0 32 32"><path d="M7 17l6 6 12-14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
					</div>
				) : (
					[0, 1, 2, 3, 4, 5].map((i) => (
						<div key={i} style={{opacity: interpolate(f, [34 + i * 2, 42 + i * 2], [0, 1], clamp)}}>
							<ToolIcon i={i} active={i === active} />
						</div>
					))
				)}
			</div>
			<div style={{position: 'absolute', right: 70, bottom: 260, background: AMBER, color: C.navy, font: `700 30px ${FONT}`, padding: '10px 22px', borderRadius: 10, opacity: pop}}>
				Rekod
			</div>
			<Cursor path={[[30, 980, 1300], [52, 820, 925], [70, 820, 925], [90, 700, 700]]} clicks={[56]} />
		</AbsoluteFill>
	);
};

// ---------- 3. Signature that writes itself, glowing pen tip ----------
// Each line is an inline-block sized to its own text, so the pen dot (a child
// at left = reveal%) rides exactly on the edge of the revealed ink.
const SigLine: React.FC<{text: string; from: number; to: number; size: number}> = ({text, from, to, size}) => {
	const f = useCurrentFrame();
	const t = interpolate(f, [from, to], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const writing = t > 0 && t < 1;
	const hue = interpolate(t, [0, 1], [45, 140]); // amber -> green
	return (
		<div style={{position: 'relative', display: 'inline-block'}}>
			<span style={{font: `400 ${size}px ${SCRIPT}`, color: '#F2EFE6', whiteSpace: 'nowrap', display: 'block', clipPath: `inset(-20% ${(1 - t) * 100}% -20% 0)`}}>
				{text}
			</span>
			<div style={{position: 'absolute', left: `${t * 100}%`, top: `${45 + Math.sin(t * 30) * 18}%`, opacity: writing ? 1 : 0}}>
				<div style={{position: 'absolute', left: -30, top: -30, width: 60, height: 60, borderRadius: 30, background: `hsl(${hue} 95% 60%)`, filter: 'blur(14px)'}} />
				<div style={{position: 'absolute', left: 18, top: 26, width: 54, height: 18, borderRadius: 6, background: AMBER}} />
			</div>
		</div>
	);
};

const Signature: React.FC = () => {
	const f = useCurrentFrame();
	const swoosh = interpolate(f, [86, 104], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const tag = useSpring(100, 12);
	return (
		<AbsoluteFill style={{background: INK}}>
			<div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
				<SigLine text="Naail Trading" from={6} to={56} size={190} />
				<SigLine text="& Services" from={56} to={86} size={150} />
			</div>
			<svg width="1080" height="1920" style={{position: 'absolute'}}>
				<path
					d="M110 1190 C 400 1160, 700 1130, 980 1070"
					fill="none"
					stroke="#F2EFE6"
					strokeWidth="4"
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray={1}
					strokeDashoffset={1 - swoosh}
				/>
			</svg>
			<div
				style={{
					position: 'absolute',
					left: 540,
					top: 1210,
					transform: `translate(-50%, 0) scale(${tag})`,
					background: C.green,
					color: '#fff',
					font: `800 44px ${FONT}`,
					padding: '16px 34px',
					borderRadius: 14,
					boxShadow: `0 0 80px ${C.greenBright}`,
				}}
			>
				Siap!
			</div>
		</AbsoluteFill>
	);
};

// ---------- 4. White pill CTA with gradient blob ----------
const PillCta: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSpring(0, 13);
	const drift = interpolate(f, [0, 36], [-60, 60]);
	return (
		<AbsoluteFill style={{background: PAPER, alignItems: 'center', justifyContent: 'center'}}>
			<div style={{position: 'absolute', width: 520, height: 300, left: 520 + drift, top: 780, borderRadius: '50%', background: `radial-gradient(circle, ${C.greenBright}, transparent 70%)`, filter: 'blur(40px)'}} />
			<div style={{position: 'absolute', width: 420, height: 260, left: 200 - drift, top: 880, borderRadius: '50%', background: `radial-gradient(circle, ${AMBER}, transparent 70%)`, filter: 'blur(40px)', opacity: 0.8}} />
			<div
				style={{
					transform: `scale(${0.7 + s * 0.3})`,
					opacity: s,
					background: 'rgba(255,255,255,0.85)',
					borderRadius: 999,
					padding: '44px 70px',
					font: `700 64px ${FONT}`,
					color: C.navy,
					boxShadow: '0 40px 80px rgba(0,0,0,.12)',
				}}
			>
				Dapatkan template ni
			</div>
			<Cursor path={[[0, 760, 1200], [22, 600, 990], [36, 600, 990]]} clicks={[26]} />
		</AbsoluteFill>
	);
};

// ---------- 5. Kinetic title + product flies in + confetti ----------
const Confetti: React.FC<{start: number}> = ({start}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<>
			{new Array(16).fill(0).map((_, i) => {
				const p = spring({frame: f - start - i, fps, config: {damping: 16}});
				const a = random(`a${i}`) * Math.PI * 2;
				const r = 260 + random(`r${i}`) * 260;
				const x = 540 + Math.cos(a) * r * p;
				const y = 1300 + Math.sin(a) * r * p * 0.8;
				const rot = (f - start) * (random(`s${i}`) * 6 - 3);
				const col = [AMBER, C.greenBright, '#FFFFFF', SKY][i % 4];
				const tri = i % 2 === 0;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: 46,
							height: 46,
							background: col,
							clipPath: tri ? 'polygon(50% 0, 100% 100%, 0 100%)' : 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',
							transform: `rotate(${rot}deg) scale(${p})`,
						}}
					/>
				);
			})}
		</>
	);
};

const KineticTitle: React.FC = () => {
	const f = useCurrentFrame();
	const w1 = useSpring(0, 12);
	const w2 = useSpring(8, 12);
	const w3 = useSpring(18, 12);
	const card = useSpring(30, 13, 90);
	const btn = useSpring(52, 12);
	const out = interpolate(f, [116, 128], [1, 0], clamp);
	const letters = 'Site'.split('');
	const swap = [FONT, SERIF, MONO, FONT];
	return (
		<AbsoluteFill style={{background: `linear-gradient(160deg, ${STEEL}, ${C.navyDeep} 50%, #08281A)`, opacity: out}}>
			{/* light streaks */}
			{[0, 1, 2].map((i) => (
				<div key={i} style={{position: 'absolute', left: -400, top: 200 + i * 520, width: 2000, height: 60, background: 'rgba(255,255,255,.04)', transform: `rotate(-28deg) translateX(${(f * 6 + i * 200) % 600}px)`}} />
			))}
			<div style={{position: 'absolute', left: 90, top: 260}}>
				<div style={{transform: `translateX(${(1 - w1) * -300}px)`, opacity: w1, display: 'flex', color: '#fff', fontSize: 170, fontWeight: 900}}>
					{letters.map((l, i) => {
						const k = Math.floor(f / 6 + i) % 4;
						return (
							<span key={i} style={{fontFamily: f < 40 ? swap[k] : FONT, color: i === 1 || i === 2 ? AMBER : '#fff'}}>
								{l}
							</span>
						);
					})}
				</div>
				<div style={{transform: `translateX(${(1 - w2) * 300}px)`, opacity: w2, display: 'inline-block', border: `5px solid ${C.greenBright}`, padding: '0 22px', marginTop: 10, color: '#fff', font: `800 140px ${FONT}`}}>
					Control
				</div>
				<div style={{transform: `translateY(${(1 - w3) * 80}px)`, opacity: w3, marginTop: 6, font: `400 170px ${SCRIPT}`, color: AMBER, borderBottom: `5px solid ${C.greenBright}`, display: 'inline-block', paddingRight: 30}}>
					Advanced
				</div>
			</div>
			<Confetti start={34} />
			<div
				style={{
					position: 'absolute',
					left: 140,
					top: 1080,
					width: 800,
					transform: `translateY(${(1 - card) * 900}px) rotate(${(1 - card) * 25 - 5}deg)`,
					borderRadius: 26,
					overflow: 'hidden',
					boxShadow: '0 50px 120px rgba(0,0,0,.6)',
					border: `6px solid ${C.white}`,
				}}
			>
				<Img src={staticFile('site-frame.png')} style={{width: '100%', display: 'block'}} />
			</div>
			<div style={{position: 'absolute', left: 90, top: 1640, transform: `scale(${btn})`, transformOrigin: 'left center', background: C.green, color: '#fff', font: `800 52px ${FONT}`, padding: '22px 46px', borderRadius: 999}}>
				Beli sekarang
			</div>
		</AbsoluteFill>
	);
};

// ---------- 6. Mixed-font word with design-tool selection boxes + 3D tiles ----------
const DesignWord: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const letters: {ch: string; font: string; color: string; style?: React.CSSProperties}[] = [
		{ch: 'N', font: FONT, color: '#fff', style: {fontWeight: 900, background: C.green, padding: '0 10px'}},
		{ch: 'A', font: SERIF, color: AMBER},
		{ch: 'A', font: MONO, color: '#fff'},
		{ch: 'I', font: PACIFICO, color: C.greenBright},
		{ch: 'L', font: BEBAS, color: SKY},
	];
	const tilesIn = interpolate(f, [62, 80], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${STEEL}, ${INK} 70%)`}}>
			<Tiles show={tilesIn} />
			<div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 18}}>
				{letters.map((l, i) => {
					const p = spring({frame: f - i * 5, fps, config: {damping: 11}});
					const sel = interpolate(f, [26 + i * 4, 30 + i * 4, 52, 58], [0, 1, 1, 0], clamp);
					return (
						<div key={i} style={{position: 'relative', transform: `translateY(${(1 - p) * 200}px) rotate(${(1 - p) * (i % 2 ? 30 : -30)}deg)`, opacity: p}}>
							<span style={{font: `260px ${l.font}`, color: l.color, lineHeight: 1, display: 'block', ...l.style}}>{l.ch}</span>
							<div style={{position: 'absolute', inset: -8, border: `3px dashed ${AMBER}`, opacity: sel}} />
							{i === 0 ? (
								<div style={{position: 'absolute', left: -8, bottom: -46, background: AMBER, color: C.navy, font: `700 22px ${FONT}`, padding: '4px 10px', opacity: sel}}>
									Inter 900
								</div>
							) : null}
						</div>
					);
				})}
			</div>
			<Cursor path={[[0, 900, 1400], [30, 700, 1050], [56, 560, 1020], [120, 520, 1080]]} clicks={[34]} label="NAAIL" />
		</AbsoluteFill>
	);
};

const Tiles: React.FC<{show: number}> = ({show}) => {
	const f = useCurrentFrame();
	const colors = [AMBER, C.green, C.greenBright, SKY, '#FFFFFF', STEEL];
	return (
		<AbsoluteFill style={{perspective: 1400, opacity: show}}>
			{new Array(12).fill(0).map((_, i) => {
				const a = random(`ta${i}`) * Math.PI * 2;
				const ring = 380 + random(`tr${i}`) * 300;
				const ang = a + f * 0.01;
				const x = 540 + Math.cos(ang) * ring;
				const y = 960 + Math.sin(ang) * ring * 1.3;
				const z = random(`tz${i}`);
				const size = 90 + z * 110;
				const col = colors[i % colors.length];
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x - size / 2,
							top: y - size / 2,
							width: size,
							height: size,
							borderRadius: size * 0.24,
							background: `linear-gradient(135deg, ${col}, #1b1b2a)`,
							boxShadow: `0 0 0 4px rgba(255,255,255,.25) inset, 0 20px 40px rgba(0,0,0,.5)`,
							transform: `scale(${show}) rotateX(${Math.sin(f / 18 + i) * 35}deg) rotateY(${Math.cos(f / 22 + i * 2) * 35}deg)`,
							filter: z < 0.35 ? 'blur(6px)' : 'none',
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- 7. Items on an orbit that collapse into a circle ----------
const ORBIT_ITEMS = ['Laporan Harian', 'Cuaca', 'Pekerja', 'Jentera', 'Bahan', 'S-Curve', 'Dashboard', 'Foto Tapak'];
const Orbit: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const collapse = interpolate(f, [40, 62], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<div style={{position: 'absolute', left: 540 - 90, top: 960 - 90, width: 180, height: 180, borderRadius: 90, border: `6px solid ${C.green}`, background: '#fff', boxShadow: '0 10px 40px rgba(17,145,74,.25)'}} />
			{ORBIT_ITEMS.map((t, i) => {
				const p = spring({frame: f - i * 3, fps, config: {damping: 14}});
				const ang = (i / ORBIT_ITEMS.length) * Math.PI * 2 - Math.PI / 2 + f * 0.012;
				const r = 360 * p * (1 - collapse);
				const x = 540 + Math.cos(ang) * r;
				const y = 960 + Math.sin(ang) * r * 1.5;
				return (
					<div key={t} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: p * (1 - collapse), display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 999, padding: '14px 26px', boxShadow: '0 8px 24px rgba(0,0,0,.08)', font: `700 34px ${FONT}`, color: C.navy, whiteSpace: 'nowrap'}}>
						<div style={{width: 16, height: 16, borderRadius: 8, background: [C.green, AMBER, C.navy][i % 3]}} />
						{t}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- 8. Word roller inside a pill ----------
const WORDS = ['Rekod', 'Semak', 'Lapor', 'Hantar', 'Siap'];
const WordRoller: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const STEP = 16;
	const pill = spring({frame: f, fps, config: {damping: 14}});
	// position = index of the word in the centre, springing between steps
	let pos = 0;
	for (let k = 1; k < WORDS.length; k++) {
		pos += spring({frame: f - 10 - (k - 1) * STEP, fps, config: {damping: 15, stiffness: 140}});
	}
	const ROW = 130;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<div style={{position: 'absolute', left: 540, top: 960, transform: `translate(-50%,-50%) scale(${0.6 + pill * 0.4})`, width: 820, height: 190, borderRadius: 999, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,.12)', opacity: pill}} />
			<div style={{position: 'absolute', left: 190, top: 960 - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pill}}>
				<svg width="70" height="70" viewBox="0 0 32 32"><path d="M7 17l6 6 12-14" fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
			</div>
			{WORDS.map((w, i) => {
				const d = i - pos;
				const ad = Math.abs(d);
				return (
					<div key={w} style={{position: 'absolute', left: 350, top: 960 + d * ROW, transform: `translateY(-50%) scale(${1 - Math.min(ad, 2) * 0.18})`, transformOrigin: 'left center', font: `700 96px ${FONT}`, color: ad < 0.5 ? C.navy : '#9AA0A6', opacity: Math.max(0, 1 - ad * 0.45) * pill, filter: `blur(${Math.min(ad, 3) * 1.5}px)`}}>
						{w}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- composition ----------
const At: React.FC<{s: {from: number; dur: number}; children: React.ReactNode}> = ({s, children}) => (
	<Sequence from={s.from} durationInFrames={s.dur}>
		{children}
	</Sequence>
);

export const GayaRujukan: React.FC = () => {
	const f = useCurrentFrame();
	const vol = interpolate(f, [0, 10, GAYA_TOTAL - 30, GAYA_TOTAL], [0, 0.8, 0.8, 0], clamp);
	return (
		<AbsoluteFill style={{background: INK, fontFamily: FONT}}>
			<At s={SCENES.toolbar}><ToolbarScene /></At>
			<At s={SCENES.signature}><Signature /></At>
			<At s={SCENES.pill}><PillCta /></At>
			<At s={SCENES.title}><KineticTitle /></At>
			<At s={SCENES.word}><DesignWord /></At>
			<At s={SCENES.orbit}><Orbit /></At>
			<At s={SCENES.roller}><WordRoller /></At>
			<At s={SCENES.barsIn}><ColorBars dir="in" dur={SCENES.barsIn.dur} /></At>
			<At s={SCENES.barsOut}><ColorBars dir="out" dur={SCENES.barsOut.dur} /></At>
			<Audio src={staticFile('music.mp3')} volume={vol} />
		</AbsoluteFill>
	);
};
