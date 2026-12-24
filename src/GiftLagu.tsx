import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

// Media comes from scripts/prep-gift-lagu.py (public/gift-lagu is git-ignored: it is personal footage).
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
const anton = localFont('LocalAnton', 'fonts/anton.woff2', '400');
const mont = localFont('LocalMontserrat', 'fonts/montserrat-900.woff2', '100 900');

const FPS = 30;
const YELLOW = '#FFE500';
const PINK = '#FF2D6F';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fr = (s: number) => Math.round(s * FPS);

type Mode = 'L' | 'R' | 'S'; // him full screen | her full screen | split
type Shot = [end: number, mode: Mode, zoomFrom?: number, zoomTo?: number, focus?: [x: number, y: number]];
// In song 3 she lies low in her frame: lift her face clear of the captions.
const LOW: [number, number] = [402, 1128];
type Clip = {guests: boolean; src: [number, number]; shots: Shot[]};

// Source seconds. Keep `src` in sync with CLIPS in scripts/prep-gift-lagu.py.
const CLIPS: Clip[] = [
	{guests: false, src: [17.05, 18.75], shots: [[18.75, 'S']]},
	{guests: false, src: [0.85, 9.35], shots: [[2.5, 'L'], [5.0, 'S'], [6.2, 'R'], [7.2, 'L'], [8.2, 'S'], [9.35, 'R', 1.03, 1.1]]},
	{guests: false, src: [11.9, 19.4], shots: [[13.2, 'L'], [14.95, 'S'], [16.0, 'L'], [17.2, 'R'], [18.3, 'S'], [19.4, 'R', 1.03, 1.12]]},
	{guests: true, src: [20.45, 22.25], shots: [[21.35, 'S'], [22.25, 'R']]},
	{guests: true, src: [24.45, 29.35], shots: [[25.6, 'S'], [26.3, 'L'], [27.4, 'R'], [28.2, 'L'], [29.35, 'S']]},
	{guests: true, src: [32.9, 39.95], shots: [[34.6, 'S'], [35.5, 'L'], [36.5, 'R', 1.5, 1.6, LOW], [37.6, 'S'], [38.5, 'L'], [39.95, 'S']]},
	{guests: true, src: [30.6, 32.4], shots: [[32.4, 'S']]},
];
const lens = CLIPS.map((c) => fr(c.src[1] - c.src[0]));
const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = lens.reduce((a, b) => a + b, 0);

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
		<OffthreadVideo muted src={staticFile('gift-lagu/band.mp4')} trimBefore={fr(src)} style={{position: 'absolute', maxWidth: 'none', ...style}} />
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
					<OffthreadVideo muted src={staticFile('gift-lagu/bg.mp4')} trimBefore={fr(c.src[0])} style={{position: 'absolute', width: 1080, height: 3300, objectFit: 'fill'}} />
					{c.shots.map(([end, mode, z0 = 1.03, z1 = 1.07, focus], j) => {
						const s = from;
						from = end;
						const a = fr(s - c.src[0]);
						const len = fr(end - c.src[0]) - a;
						return (
							<Sequence key={j} from={a} durationInFrames={len}>
								<Band src={s} mode={mode} len={len} zoom={[z0, z1]} focus={focus} guests={c.guests} />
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
	const {src, shots} = CLIPS[i];
	return (shots.find(([end]) => f - starts[i] < fr(end - src[0])) ?? shots[shots.length - 1])[1];
};

// `gift` is the frame where the gift's lyric card lands in the footage.
const SONGS = [
	{from: starts[1], to: starts[2], gift: at(1, 2.6), name: 'LAGU 1', title: 'MERI JAAN MERE DILBAR'},
	{from: starts[2], to: starts[3], gift: at(2, 14.05), name: 'LAGU 2', title: 'KEMBALI PADA-MU KASIH'},
	{from: starts[3], to: starts[5], gift: at(4, 24.6), name: 'LAGU 3', title: 'ALLAHU ALLAH'},
	{from: starts[5], to: starts[6], gift: at(5, 33.7), name: 'LAGU 4', title: 'I HAVE A PEN'},
];

const GIFT_ALERT = 26;

const Header: React.FC = () => {
	const f = useCurrentFrame();
	const song = SONGS.find((l) => f >= l.from && f < l.to);
	if (!song) return null;
	return (
		<div style={{position: 'absolute', top: 140, width: 1080, display: 'flex', flexDirection: 'column', alignItems: modeAt(f) === 'S' ? 'center' : 'flex-start', gap: 14}}>
			<div style={{fontWeight: 900, fontFamily: mont, fontSize: 40, padding: '8px 30px', margin: '0 50px', borderRadius: 99, background: YELLOW, color: '#000'}}>{song.name}</div>
			{modeAt(f) === 'S' && (f < song.gift || f >= song.gift + GIFT_ALERT) ? (
				<div style={{fontFamily: anton, fontSize: 104, lineHeight: 1.2, color: '#fff', whiteSpace: 'nowrap', ...stroke(14)}}>
					IPAN DAPAT <span style={{color: YELLOW}}>GIFT LAGU</span> 🎁
				</div>
			) : null}
		</div>
	);
};

const SongSlam: React.FC<{name: string}> = ({name}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{opacity: interpolate(f, [18, 23], [1, 0], clamp)}}>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [0.8, 0], clamp)}} />
			<div style={{position: 'absolute', top: 830, left: -60, width: 1200, rotate: '-5deg', background: YELLOW, textAlign: 'center', scale: `1 ${interpolate(f, [0, 4], [0, 1], clamp)}`}}>
				<div style={{fontFamily: anton, fontSize: 230, lineHeight: 1.25, color: '#000', scale: String(pop(f))}}>{name}</div>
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
	{clip: 4, end: 26.6, words: [['ALLAHU', 24.8], ['ALLAH', 25.5]]},
	{clip: 4, end: 29.35, words: [['ALLAHU', 27.2], ['ALLAH', 27.9]]},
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
		<div style={{position: 'absolute', top: modeAt(f) === 'S' ? 1255 : 1400, left: 60, width: 960, display: 'flex', justifyContent: 'center', gap: size * 0.32, fontWeight: 900, fontFamily: mont, fontSize: size, lineHeight: '100px'}}>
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

// "Now playing" bar: slides in when the gift lands.
const NowPlaying: React.FC<{title: string; offset: number}> = ({title, offset}) => {
	const f = useCurrentFrame();
	if (modeAt(f + offset) !== 'S') return null;
	return (
		<div style={{position: 'absolute', top: 1405, left: 90, width: 900, height: 84, boxSizing: 'border-box', padding: '0 34px', borderRadius: 50, background: 'rgba(0,0,0,.72)', border: `5px solid ${YELLOW}`, display: 'flex', alignItems: 'center', gap: 26, fontWeight: 900, fontFamily: mont, fontSize: 40, color: '#fff', translate: `${interpolate(f, [0, 8], [-1000, 0], {...clamp, easing: Easing.out(Easing.back(1.2))})}px 0px`}}>
			<span>🎵</span>
			<span style={{flex: 1, whiteSpace: 'nowrap'}}>{title}</span>
			<div style={{display: 'flex', alignItems: 'center', gap: 7, height: 50}}>
				{[0, 1, 2, 3, 4].map((i) => (
					<div key={i} style={{width: 9, borderRadius: 5, background: i % 2 ? PINK : YELLOW, height: 14 + 34 * Math.abs(Math.sin(f * (0.23 + i * 0.05) + i * 1.7))}} />
				))}
			</div>
		</div>
	);
};

const Note: React.FC<{text: string; top?: number}> = ({text, top = 1120}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top, width: 1080, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontWeight: 900, fontFamily: mont, fontSize: 50, background: '#fff', color: '#000', padding: '12px 32px', borderRadius: 24, scale: String(pop(f, 6, 0.6))}}>{text}</div>
		</div>
	);
};

const Stamp: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	return (
		<>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 4], [0.5, 0], clamp)}} />
			<div style={{position: 'absolute', top: 215, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, rotate: '-2deg', scale: String(pop(f, 6, 1.5))}}>
				<div style={{fontFamily: anton, fontSize: 100, lineHeight: 1.25, color: '#fff', background: PINK, padding: '0 44px', border: '8px solid #fff', borderRadius: 22, whiteSpace: 'nowrap'}}>{text}</div>
			</div>
		</>
	);
};

const Hook: React.FC = () => {
	const f = useCurrentFrame();
	const line: React.CSSProperties = {position: 'absolute', width: 1080, textAlign: 'center', fontFamily: anton, color: '#fff', whiteSpace: 'nowrap', scale: String(pop(f, 6, 1.2))};
	return (
		<>
			<div style={{...line, top: 150, fontSize: 176, lineHeight: 1.3, ...stroke(20)}}>REAKSI IPAN</div>
			<div style={{...line, top: 1290, rotate: '-3deg'}}>
				<span style={{fontSize: 118, lineHeight: 1.3, background: PINK, padding: '0 36px', border: '8px solid #fff', borderRadius: 24, display: 'inline-block'}}>DAPAT GIFT LAGU 🎁</span>
			</div>
		</>
	);
};

const Outro: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<div style={{position: 'absolute', top: 150, width: 1080, textAlign: 'center', fontFamily: anton, fontSize: 112, lineHeight: 1.05, color: '#fff', scale: String(pop(f, 6, 1.3)), ...stroke(16)}}>
				NAK GIFT <span style={{color: YELLOW}}>LAGU APA</span><br />LEPAS NI?
			</div>
			<div style={{position: 'absolute', top: 1400, width: 1080, display: 'flex', justifyContent: 'center', gap: 18, opacity: f >= 10 ? 1 : 0, scale: String(pop(f - 10, 6, 0.5))}}>
				<div style={{fontWeight: 900, fontFamily: mont, fontSize: 58, background: '#fff', color: '#000', padding: '14px 40px', borderRadius: 99}}>KOMEN TAJUK LAGU 👇</div>
			</div>
		</>
	);
};

const Watermark: React.FC = () => (
	// a touch below dead centre, so it never sits on anyone's eyes
	<AbsoluteFill style={{top: 120, justifyContent: 'center', alignItems: 'center'}}>
		<div style={{fontWeight: 900, fontFamily: mont, fontSize: 48, color: '#fff', opacity: 0.75, whiteSpace: 'nowrap', textShadow: '0 0 16px rgba(43,255,58,.8), 0 2px 5px rgba(0,0,0,.9)'}}>Geng Ipan Bek 🦆</div>
	</AbsoluteFill>
);

const On: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
	<Sequence from={from} durationInFrames={to - from}>{children}</Sequence>
);

export const GiftLagu: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Footage />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35), transparent 22%, transparent 70%, rgba(0,0,0,.45))'}} />
		<Watermark />
		<Header />
		<On from={0} to={starts[1]}><Hook /></On>
		<Lyrics />
		{SONGS.map((l) => (
			<React.Fragment key={l.name}>
				<On from={l.from} to={l.from + 23}><SongSlam name={l.name} /></On>
				<On from={l.gift} to={l.to}><NowPlaying title={l.title} offset={l.gift} /></On>
				<On from={l.gift} to={l.gift + GIFT_ALERT}><Stamp text="GIFT LAGU MASUK! 🎁" /></On>
			</React.Fragment>
		))}
		<On from={at(1, 5.1)} to={at(1, 6.2)}><Note text="opponent: masih blur 😶" /></On>
		<On from={at(1, 6.3)} to={at(1, 7.2)}><Note text="Ipan terus layan 😎" top={235} /></On>
		<On from={at(1, 8.3)} to={at(1, 9.35)}><Note text="opponent pun join 😆" /></On>
		<On from={at(2, 15)} to={at(2, 16)}><Note text="feeling habis 🎶" top={235} /></On>
		<On from={at(2, 16.1)} to={at(2, 17.2)}><Note text="eh, opponent dah senyum 👀" /></On>
		<On from={at(2, 18.4)} to={at(2, 19.4)}><Note text="terus gelak 😂" /></On>
		<On from={at(4, 26.4)} to={at(4, 27.4)}><Note text="opponent: 🫢" /></On>
		<On from={at(5, 35.6)} to={at(5, 36.5)}><Note text="opponent: 🗿" /></On>
		<On from={starts[6]} to={TOTAL}><Outro /></On>
		<Audio src={staticFile('gift-lagu/mix.wav')} />
	</AbsoluteFill>
);

const NEON = '#39FF14';

/** TikTok cover. Everything that matters stays inside the 3:4 centre crop used by the profile grid (y 240-1680). */
export const Cover: React.FC = () => {
	// stills cut from band.mp4 (source 2.87s and 18.3s)
	const face = (file: string, x: number, y: number, z: number) => (
		<Img src={staticFile(`gift-lagu/${file}.png`)} style={{position: 'absolute', maxWidth: 'none', left: x, top: y, width: 1071 * z, height: 1956 * z}} />
	);
	return (
		<AbsoluteFill style={{background: '#050805'}}>
			<AbsoluteFill style={{clipPath: 'polygon(0 0, 620px 0, 500px 1920px, 0 1920px)'}}>{face('cover-ipan', -150, -70, 0.8)}</AbsoluteFill>
			<AbsoluteFill style={{clipPath: 'polygon(620px 0, 1080px 0, 1080px 1920px, 500px 1920px)'}}>{face('cover-opponent', 200, 0, 0.9)}</AbsoluteFill>
			<AbsoluteFill style={{background: NEON, clipPath: 'polygon(613px 0, 627px 0, 507px 1920px, 493px 1920px)', filter: 'drop-shadow(0 0 18px #39FF14)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55), transparent 20%, transparent 52%, rgba(3,10,3,.95) 72%)'}} />
			<div style={{position: 'absolute', top: 285, width: 1080, display: 'flex', justifyContent: 'center'}}>
				<div style={{fontWeight: 900, fontFamily: mont, fontSize: 50, color: NEON, background: 'rgba(0,0,0,.85)', border: `5px solid ${NEON}`, borderRadius: 99, padding: '10px 36px', boxShadow: `0 0 30px ${NEON}88`}}>GENG IPAN BEK 🦆</div>
			</div>
			<div style={{position: 'absolute', top: 1165, width: 1080, textAlign: 'center', rotate: '-3deg', fontFamily: anton, whiteSpace: 'nowrap', color: '#fff'}}>
				<div style={{fontSize: 220, lineHeight: 1.16, ...stroke(24)}}>REAKSI <span style={{color: NEON}}>IPAN</span></div>
				<div style={{display: 'inline-block', fontSize: 122, lineHeight: 1.25, color: '#000', background: YELLOW, padding: '0 36px', borderRadius: 20}}>DAPAT GIFT LAGU 🎁</div>
			</div>
		</AbsoluteFill>
	);
};
