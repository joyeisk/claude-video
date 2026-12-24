import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

// Media comes from scripts/prep-gelak.py (public/gelak is git-ignored: it is personal footage).
const localFont = (family: string, file: string, weight: string) => {
	if (typeof document !== 'undefined') {
		const wait = delayRender(`font ${family}`);
		new FontFace(family, `url(${staticFile(file)})`, {weight}).load().then((face) => {
			(document.fonts as unknown as {add: (f: FontFace) => void}).add(face);
			continueRender(wait);
		});
	}
	return family;
};
const anton = localFont('GelakAnton', 'fonts/anton.woff2', '400');
const mont = localFont('GelakMontserrat', 'fonts/montserrat-900.woff2', '100 900');

const FPS = 30;
const YELLOW = '#FFE500';
const PINK = '#FF2D6F';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fr = (s: number) => Math.round(s * FPS);

type Mode = 'L' | 'R' | 'S'; // him full screen | her full screen | split
type Shot = [end: number, mode: Mode, zoomFrom?: number, zoomTo?: number, focus?: [x: number, y: number]];
// Final boss lies low in her frame: lift her face clear of the captions.
const BOSS: [number, number] = [402, 1128];
type Clip = {level: number; src: [number, number]; shots: Shot[]};

// Source seconds. Keep `src` in sync with CLIPS in scripts/prep-gelak.py.
const CLIPS: Clip[] = [
	{level: 0, src: [17.05, 18.75], shots: [[17.75, 'L'], [18.75, 'R', 1.05, 1.14]]},
	{level: 1, src: [0.85, 9.35], shots: [[2.6, 'L'], [5.4, 'S'], [6.4, 'R'], [7.4, 'S'], [9.35, 'R', 1.03, 1.1]]},
	{level: 2, src: [11.9, 19.4], shots: [[13.2, 'L'], [14.9, 'S'], [16.0, 'L'], [16.9, 'R'], [17.9, 'S'], [19.4, 'R', 1.03, 1.12]]},
	{level: 3, src: [20.45, 22.25], shots: [[22.25, 'S']]},
	{level: 3, src: [24.45, 29.35], shots: [[25.6, 'L'], [26.9, 'R'], [27.9, 'S'], [29.35, 'R', 1.03, 1.12]]},
	{level: 4, src: [32.9, 39.95], shots: [[33.9, 'S'], [35.2, 'L'], [36.3, 'S'], [37.4, 'R', 1.5, 1.6, BOSS], [38.5, 'L'], [39.95, 'R', 1.5, 1.68, BOSS]]},
	{level: 5, src: [30.6, 32.4], shots: [[32.4, 'S']]},
];
const lens = CLIPS.map((c) => fr(c.src[1] - c.src[0]));
const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
export const GELAK_FRAMES = lens.reduce((a, b) => a + b, 0);

/** Source time -> timeline frame, inside a given clip. */
const at = (clip: number, src: number) => starts[clip] + fr(src - CLIPS[clip].src[0]);

const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});
const pop = (f: number, d = 7, from = 1.6) =>
	interpolate(f, [0, d], [from, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});

// band.mp4 is 2160x1956: him x 0-1071, a black divider, her x 1086-2160
const Band: React.FC<{src: number; mode: Mode; len: number; zoom: [number, number]; focus?: [number, number]; guests: boolean}> = ({src, mode, len, zoom, focus, guests}) => {
	const f = useCurrentFrame();
	const punch = interpolate(f, [0, 5], [0.06, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const z = interpolate(f, [0, len], zoom, clamp) + punch;
	const video = (style: React.CSSProperties) => (
		<OffthreadVideo muted src={staticFile('gelak/band.mp4')} trimBefore={fr(src)} style={{position: 'absolute', maxWidth: 'none', ...style}} />
	);
	if (mode === 'S') {
		return (
			<div style={{position: 'absolute', left: 0, top: 400, width: 1080, height: 976, overflow: 'hidden', borderTop: `6px solid ${YELLOW}`, borderBottom: `6px solid ${YELLOW}`, boxSizing: 'border-box'}}>
				<div style={{position: 'absolute', inset: 0, scale: String(1 + punch * 0.6)}}>
					{video({width: 1080, height: 978, left: 0, top: -7})}
				</div>
				<div style={{position: 'absolute', left: 535, top: 0, width: 10, height: '100%', background: YELLOW}} />
			</div>
		);
	}
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, scale: String(z), ...(focus ? {transformOrigin: `${focus[0]}px ${focus[1]}px`, translate: `${540 - focus[0]}px ${720 - focus[1]}px`} : {transformOrigin: mode === 'R' ? '50% 85%' : '50% 38%'})}}>
				{video({width: 2160, height: 1956, top: -18, left: mode === 'L' ? 2 : -1083})}
			</div>
			{guests ? ( // LIVE guest tiles get huge at this zoom: melt them away
				<div style={{position: 'absolute', left: 0, width: 1080, top: focus ? 1290 : 1410, bottom: 0, backdropFilter: 'blur(60px)', background: 'rgba(20,16,20,.35)', maskImage: 'linear-gradient(180deg, transparent, #000 90px)'}} />
			) : null}
		</AbsoluteFill>
	);
};

const Footage: React.FC = () => (
	<>
		{CLIPS.map((c, i) => {
			let from = c.src[0];
			return (
				<Sequence key={i} from={starts[i]} durationInFrames={lens[i]}>
					<OffthreadVideo muted src={staticFile('gelak/bg.mp4')} trimBefore={fr(c.src[0])} style={{position: 'absolute', width: 1080, height: 3300, objectFit: 'fill'}} />
					{c.shots.map(([end, mode, z0 = 1.03, z1 = 1.07, focus], j) => {
						const s = from;
						from = end;
						const a = fr(s - c.src[0]);
						const len = fr(end - c.src[0]) - a;
						return (
							<Sequence key={j} from={a} durationInFrames={len}>
								<Band src={s} mode={mode} len={len} zoom={[z0, z1]} focus={focus} guests={c.level >= 3} />
							</Sequence>
						);
					})}
				</Sequence>
			);
		})}
	</>
);

const modeAt = (f: number): Mode => {
	const i = starts.filter((s) => s <= f).length - 1;
	const t = CLIPS[i].src[0] + (f - starts[i]) / FPS;
	return (CLIPS[i].shots.find(([end]) => t < end - 0.001) ?? CLIPS[i].shots[CLIPS[i].shots.length - 1])[1];
};

const LEVELS = [
	{from: starts[1], to: starts[2], name: 'LEVEL 1'},
	{from: starts[2], to: starts[3], name: 'LEVEL 2'},
	{from: starts[3], to: starts[5], name: 'LEVEL 3'},
	{from: starts[5], to: starts[6], name: 'FINAL BOSS'},
];

const Header: React.FC = () => {
	const f = useCurrentFrame();
	if (f < starts[1] || f >= starts[6]) return null;
	const lv = LEVELS.find((l) => f >= l.from && f < l.to)!;
	const boss = lv.name === 'FINAL BOSS';
	return (
		<div style={{position: 'absolute', top: 140, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
			<div style={{fontWeight: 900, fontFamily: mont, fontSize: 40, padding: '8px 30px', borderRadius: 99, background: boss ? PINK : YELLOW, color: boss ? '#fff' : '#000'}}>{lv.name}</div>
			{modeAt(f) === 'S' ? (
				<div style={{fontFamily: anton, fontSize: 112, lineHeight: 1.15, color: '#fff', ...stroke(14)}}>
					JANGAN <span style={{color: YELLOW}}>GELAK</span> 😂
				</div>
			) : null}
		</div>
	);
};

const LevelSlam: React.FC<{name: string; next: boolean}> = ({name, next}) => {
	const f = useCurrentFrame();
	const boss = name === 'FINAL BOSS';
	return (
		<AbsoluteFill style={{opacity: interpolate(f, [18, 23], [1, 0], clamp)}}>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [next ? 0.85 : 0.6, 0], clamp)}} />
			<div style={{position: 'absolute', top: 830, left: -60, width: 1200, rotate: '-5deg', background: boss ? PINK : YELLOW, textAlign: 'center', scale: `1 ${interpolate(f, [0, 4], [0, 1], clamp)}`}}>
				<div style={{fontFamily: anton, fontSize: boss ? 200 : 230, lineHeight: 1.25, color: boss ? '#fff' : '#000', scale: String(pop(f))}}>{name}</div>
			</div>
		</AbsoluteFill>
	);
};

type Word = [text: string, src: number];
type Line = {clip: number; end: number; words: Word[]};
// Taken from the lyric card burned into the source; word times follow the vocal.
const LYRICS: Line[] = [
	{clip: 1, end: 5.75, words: [['MERI', 3.1], ['JAAN', 3.6], ['MERE', 4.2], ['DILBAR', 4.7]]},
	{clip: 1, end: 8.7, words: [['MERA', 6.1], ['AITBAAR', 6.6], ['KAR', 7.3], ['LO', 7.7]]},
	{clip: 2, end: 16.45, words: [['KINI', 14.2], ['KU', 14.6], ['TELAH', 14.95], ['KEMBALI', 15.4]]},
	{clip: 2, end: 19.4, words: [['KEMBALI', 16.8], ['PADA-MU', 17.4], ['KASIH', 18.1]]},
	{clip: 5, end: 34.95, words: [['I', 33.95], ['HAVE', 34.1], ['A PEN', 34.4]]},
	{clip: 5, end: 37.65, words: [['I', 35.1], ['HAVE', 35.35], ['AN APPLE', 35.7]]},
	{clip: 5, end: 38.9, words: [['APPLE', 37.85], ['PEN', 38.4]]},
];

const Lyrics: React.FC = () => {
	const f = useCurrentFrame();
	const line = LYRICS.find((l) => f >= at(l.clip, l.words[0][1]) && f < at(l.clip, l.end));
	if (!line) return null;
	const chars = line.words.reduce((n, [w]) => n + w.length + 0.6, 0);
	const size = Math.min(84, 960 / (chars * 0.8));
	return (
		<div style={{position: 'absolute', top: 1255, left: 60, width: 960, display: 'flex', justifyContent: 'center', gap: size * 0.32, fontWeight: 900, fontFamily: mont, fontSize: size, lineHeight: '100px'}}>
			{line.words.map(([w, t], i) => {
				const g = f - at(line.clip, t);
				const next = line.words[i + 1];
				const active = g >= 0 && (!next || f < at(line.clip, next[1]));
				return (
					<span key={i} style={{opacity: g < 0 ? 0 : 1, scale: String(g < 0 ? 1 : pop(g, 6, 1.14)), color: active ? YELLOW : '#fff', whiteSpace: 'nowrap', ...stroke(16)}}>{w}</span>
				);
			})}
		</div>
	);
};

// [timeline frame, percent]
const METER: [number, number][] = [
	[starts[1], 0], [at(1, 6.4), 12], [at(1, 7.4), 35], [at(1, 7.85), 100], [starts[2] - 1, 100],
	[starts[2], 0], [at(2, 16.4), 8], [at(2, 17), 40], [at(2, 17.8), 80], [at(2, 18.3), 100], [starts[3] - 1, 100],
	[starts[3], 0], [at(4, 25.7), 6], [at(4, 26.6), 45], [at(4, 27.6), 75], [at(4, 28.25), 100], [starts[5] - 1, 100],
	[starts[5], 0], [starts[6], 0],
];

const Meter: React.FC = () => {
	const f = useCurrentFrame();
	if (f < starts[1] || f >= starts[6]) return null;
	const v = interpolate(f, METER.map((m) => m[0]), METER.map((m) => m[1]), clamp);
	const shake = v > 60 ? Math.sin(f * 2.4) * 4 : 0;
	return (
		<div style={{position: 'absolute', top: 1410, left: 90, width: 900, display: 'flex', alignItems: 'center', gap: 20, translate: `${shake}px 0px`, fontWeight: 900, fontFamily: mont, color: '#fff'}}>
			<div style={{fontSize: 34, lineHeight: 1.05, width: 140, ...stroke(9)}}>METER GELAK</div>
			<div style={{flex: 1, height: 52, borderRadius: 30, background: 'rgba(0,0,0,.65)', border: '5px solid #fff', overflow: 'hidden'}}>
				<div style={{width: `${v}%`, height: '100%', background: `linear-gradient(90deg, ${YELLOW}, ${PINK})`}} />
			</div>
			<div style={{fontSize: 52, width: 150, color: v > 60 ? YELLOW : '#fff', ...stroke(12)}}>{Math.round(v)}%</div>
		</div>
	);
};

const Note: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top: 1120, width: 1080, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontWeight: 900, fontFamily: mont, fontSize: 50, background: '#fff', color: '#000', padding: '12px 32px', borderRadius: 24, scale: String(pop(f, 6, 0.6))}}>{text}</div>
		</div>
	);
};

const Stamp: React.FC<{text: string; sub?: string; color?: string}> = ({text, sub, color = PINK}) => {
	const f = useCurrentFrame();
	return (
		<>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 4], [0.5, 0], clamp)}} />
			<div style={{position: 'absolute', top: sub ? 1120 : 1040, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, rotate: '-6deg', scale: String(pop(f, 6, 1.5))}}>
				<div style={{fontFamily: anton, fontSize: 128, lineHeight: 1.2, color: '#fff', background: color, padding: '0 44px', border: '8px solid #fff', borderRadius: 22, whiteSpace: 'nowrap'}}>{text}</div>
				{sub ? <div style={{fontWeight: 900, fontFamily: mont, fontSize: 56, color: YELLOW, ...stroke(14)}}>{sub}</div> : null}
			</div>
		</>
	);
};

const Hook: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top: 1085, width: 1080, textAlign: 'center', rotate: '-3deg', scale: String(pop(f, 6, 1.25))}}>
			<div style={{display: 'inline-block', fontWeight: 900, fontFamily: mont, fontSize: 54, background: PINK, color: '#fff', padding: '8px 30px', borderRadius: 16}}>CABARAN DALAM LIVE</div>
			<div style={{fontFamily: anton, fontSize: 190, lineHeight: 1.12, color: '#fff', ...stroke(22)}}>
				JANGAN<br /><span style={{color: YELLOW}}>GELAK</span> 😂
			</div>
		</div>
	);
};

const Outro: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<div style={{position: 'absolute', top: 150, width: 1080, textAlign: 'center', fontFamily: anton, fontSize: 112, lineHeight: 1.05, color: '#fff', scale: String(pop(f, 6, 1.3)), ...stroke(16)}}>
				KORANG KALAH<br />LEVEL <span style={{color: YELLOW}}>BERAPA?</span>
			</div>
			<div style={{position: 'absolute', top: 1400, width: 1080, display: 'flex', justifyContent: 'center', gap: 18, opacity: f >= 10 ? 1 : 0, scale: String(pop(f - 10, 6, 0.5))}}>
				<div style={{fontWeight: 900, fontFamily: mont, fontSize: 58, background: '#fff', color: '#000', padding: '14px 40px', borderRadius: 99}}>KOMEN 1, 2, 3 👇</div>
			</div>
		</>
	);
};

const On: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
	<Sequence from={from} durationInFrames={to - from}>{children}</Sequence>
);

export const JanganGelak: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Footage />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35), transparent 22%, transparent 70%, rgba(0,0,0,.45))'}} />
		<Header />
		<On from={0} to={starts[1]}><Hook /></On>
		<Meter />
		<Lyrics />
		<On from={at(1, 5.4)} to={at(1, 6.4)}><Note text="masih steady… 😐" /></On>
		<On from={at(1, 7.85)} to={starts[2]}><Stamp text="GELAK! 😂" /></On>
		<On from={at(2, 16)} to={at(2, 16.9)}><Note text="eh, dah nak… 👀" /></On>
		<On from={at(2, 18.3)} to={starts[3]}><Stamp text="KALAH LAGI 🤣" /></On>
		<On from={at(4, 25.6)} to={at(4, 26.9)}><Note text="cuba tahan… 🫣" /></On>
		<On from={at(4, 28.25)} to={starts[5]}><Stamp text="TAK TAHAN 🙈" /></On>
		<On from={at(5, 36.3)} to={at(5, 37.4)}><Note text="takkan takde langsung? 😳" /></On>
		<On from={at(5, 38.9)} to={starts[6]}><Stamp text="0% GELAK 🗿" sub="DIA MENANG 👑" /></On>
		{LEVELS.map((l, i) => (
			<On key={l.name} from={l.from} to={l.from + 23}><LevelSlam name={l.name} next={i > 0} /></On>
		))}
		<On from={starts[6]} to={GELAK_FRAMES}><Outro /></On>
		<Audio src={staticFile('gelak/mix.wav')} />
	</AbsoluteFill>
);
