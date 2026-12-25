import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import edit from './edit.json';

// Per-video data lives in edit.json; media in public/media comes from scripts/prep.py.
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

type Mode = 'L' | 'R' | 'S' | 'T'; // Ipan full screen | opponent full screen | split | split over the source's own transition (no divider)
type Shot = [end: number, mode: Mode, zoomFrom?: number, zoomTo?: number, focus?: [x: number, y: number]];
type Clip = {src: [number, number]; shots: Shot[]; song?: number; guests?: boolean; role?: string; mute?: boolean};
const CLIPS = edit.clips as unknown as Clip[];

// band.mp4 is the picture strip scaled to 2160 wide; geometry in those pixels.
const K = 2160 / edit.band.w;
const BAND_H = 2 * Math.round((edit.band.h * K) / 2);
const FULL = Math.max(1, 1920 / BAND_H); // extra scale so one panel always covers the frame
const LEFT_W = edit.band.leftEnd * K;
const RIGHT_X = edit.band.rightStart * K;
const CENTRE = {L: LEFT_W / 2, R: (RIGHT_X + 2160) / 2};
const SPLIT_H = Math.min(976, Math.round(BAND_H / 2) - 2);
const DIVIDER = Math.round((edit.band.leftEnd + edit.band.rightStart) * K / 4);

const lens = CLIPS.map((c) => fr(c.src[1] - c.src[0]));
const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = lens.reduce((a, b) => a + b, 0);

/** Source time -> timeline frame, inside a given clip. */
const at = (clip: number, src: number) => starts[clip] + fr(src - CLIPS[clip].src[0]);

const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});
const pop = (f: number, d = 7, from = 1.6) =>
	interpolate(f, [0, d], [from, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});

const Band: React.FC<{src: number; mode: Mode; len: number; zoom: [number, number]; focus?: [number, number]; guests: boolean}> = ({src, mode, len, zoom, focus, guests}) => {
	const f = useCurrentFrame();
	const punch = interpolate(f, [0, 8], [0.03, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const z = interpolate(f, [0, len], zoom, clamp) + punch;
	const video = (style: React.CSSProperties) => (
		<OffthreadVideo muted src={staticFile('media/band.mp4')} trimBefore={fr(src)} style={{position: 'absolute', maxWidth: 'none', ...style}} />
	);
	if (mode === 'S' || mode === 'T') {
		return (
			<div style={{position: 'absolute', left: 0, top: 400, width: 1080, height: SPLIT_H, overflow: 'hidden', borderTop: `6px solid ${YELLOW}`, borderBottom: `6px solid ${YELLOW}`, boxSizing: 'border-box'}}>
				<div style={{position: 'absolute', inset: 0, scale: String(1 + punch * 0.6)}}>
					{video({width: 1080, height: BAND_H / 2, left: 0, top: -7})}
				</div>
				{mode === 'S' ? <div style={{position: 'absolute', left: DIVIDER - 5, top: 0, width: 10, height: '100%', background: YELLOW}} /> : null}
			</div>
		);
	}
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, scale: String(z), ...(focus ? {transformOrigin: `${focus[0]}px ${focus[1]}px`, translate: `${540 - focus[0]}px ${720 - focus[1]}px`} : {transformOrigin: mode === 'R' ? '50% 85%' : '50% 38%'})}}>
				{video({width: 2160 * FULL, height: BAND_H * FULL, top: (1920 - BAND_H * FULL) / 2, left: 540 - CENTRE[mode] * FULL})}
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
					<OffthreadVideo muted src={staticFile('media/bg.mp4')} trimBefore={fr(c.src[0])} style={{position: 'absolute', width: 1080, height: 3300, objectFit: 'fill'}} />
					{c.shots.map(([end, mode, z0 = 1.03, z1 = 1.07, focus], j) => {
						const s = from;
						from = end;
						const a = fr(s - c.src[0]);
						const len = fr(end - c.src[0]) - a;
						return (
							<Sequence key={j} from={a} durationInFrames={len}>
								<Band src={s} mode={mode} len={len} zoom={[z0, z1]} focus={focus} guests={Boolean(c.guests)} />
							</Sequence>
						);
					})}
				</Sequence>
			);
		})}
	</>
);

const modeAt = (f: number) => {
	const i = starts.filter((s) => s <= f).length - 1;
	const {src, shots} = CLIPS[i];
	const mode = (shots.find(([end]) => f - starts[i] < fr(end - src[0])) ?? shots[shots.length - 1])[1];
	return mode === 'T' ? 'S' : mode;
};

// `gift` is the frame where the gift's lyric card lands in the footage.
const SONGS = edit.songs.map((song, i) => {
	const mine = CLIPS.map((c, k) => (c.song === i + 1 ? k : -1)).filter((k) => k >= 0);
	const last = mine[mine.length - 1];
	return {from: starts[mine[0]], to: starts[last] + lens[last], gift: at(song.clip, song.gift), name: `LAGU ${i + 1}`, title: song.title};
});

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
					{edit.title[0]} <span style={{color: YELLOW}}>{edit.title[1]}</span> {edit.title[2]}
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
// Read off the lyric card burned into the source; word times follow the vocal.
const LYRICS = edit.lyrics as unknown as Line[];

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
			<div style={{...line, top: 150, fontSize: 176, lineHeight: 1.3, ...stroke(20)}}>{edit.hook.top}</div>
			<div style={{...line, top: 1290, rotate: '-3deg'}}>
				<span style={{fontSize: 118, lineHeight: 1.3, background: PINK, padding: '0 36px', border: '8px solid #fff', borderRadius: 24, display: 'inline-block'}}>{edit.hook.bottom}</span>
			</div>
		</>
	);
};

const Outro: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<div style={{position: 'absolute', top: 150, width: 1080, textAlign: 'center', fontFamily: anton, fontSize: 112, lineHeight: 1.05, color: '#fff', scale: String(pop(f, 6, 1.3)), ...stroke(16)}}>
				{edit.outro.line1[0]} <span style={{color: YELLOW}}>{edit.outro.line1[1]}</span><br />{edit.outro.line2}
			</div>
			<div style={{position: 'absolute', top: 1400, width: 1080, display: 'flex', justifyContent: 'center', gap: 18, opacity: f >= 10 ? 1 : 0, scale: String(pop(f - 10, 6, 0.5))}}>
				<div style={{fontWeight: 900, fontFamily: mont, fontSize: 58, background: '#fff', color: '#000', padding: '14px 40px', borderRadius: 99}}>{edit.outro.cta}</div>
			</div>
		</>
	);
};

const Watermark: React.FC = () => (
	// a touch below dead centre, so it never sits on anyone's eyes
	<AbsoluteFill style={{top: 120, justifyContent: 'center', alignItems: 'center'}}>
		<div style={{fontWeight: 900, fontFamily: mont, fontSize: 48, color: '#fff', opacity: 0.75, whiteSpace: 'nowrap', textShadow: '0 0 16px rgba(43,255,58,.8), 0 2px 5px rgba(0,0,0,.9)'}}>{edit.watermark}</div>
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
		<On from={0} to={lens[0]}><Hook /></On>
		<Lyrics />
		{SONGS.map((l) => (
			<React.Fragment key={l.name}>
				<On from={l.from} to={l.from + 23}><SongSlam name={l.name} /></On>
				<On from={l.gift} to={l.to}><NowPlaying title={l.title} offset={l.gift} /></On>
				<On from={l.gift} to={l.gift + GIFT_ALERT}><Stamp text={edit.giftAlert} /></On>
			</React.Fragment>
		))}
		{edit.notes.map((n, i) => (
			<On key={i} from={at(n.clip, n.from)} to={at(n.clip, n.to)}><Note text={n.text} top={(n as {high?: boolean}).high ? 235 : 1120} /></On>
		))}
		<On from={starts[CLIPS.length - 1]} to={TOTAL}><Outro /></On>
		<Audio src={staticFile('media/mix.wav')} />
	</AbsoluteFill>
);

const NEON = '#39FF14';

/** TikTok cover. Everything that matters stays inside the 3:4 centre crop used by the profile grid (y 240-1680). */
export const Cover: React.FC = () => {
	const face = (file: string, w: number, {x, y, zoom}: {x: number; y: number; zoom: number}) => (
		<Img src={staticFile(`media/${file}.png`)} style={{position: 'absolute', maxWidth: 'none', left: x, top: y, width: w * zoom, height: BAND_H * zoom}} />
	);
	return (
		<AbsoluteFill style={{background: '#050805'}}>
			<AbsoluteFill style={{clipPath: 'polygon(0 0, 620px 0, 500px 1920px, 0 1920px)'}}>{face('cover-left', LEFT_W, edit.cover.left)}</AbsoluteFill>
			<AbsoluteFill style={{clipPath: 'polygon(620px 0, 1080px 0, 1080px 1920px, 500px 1920px)'}}>{face('cover-right', 2160 - RIGHT_X, edit.cover.right)}</AbsoluteFill>
			<AbsoluteFill style={{background: NEON, clipPath: 'polygon(613px 0, 627px 0, 507px 1920px, 493px 1920px)', filter: 'drop-shadow(0 0 18px #39FF14)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55), transparent 20%, transparent 52%, rgba(3,10,3,.95) 72%)'}} />
			<div style={{position: 'absolute', top: 285, width: 1080, display: 'flex', justifyContent: 'center'}}>
				<div style={{fontWeight: 900, fontFamily: mont, fontSize: 50, color: NEON, background: 'rgba(0,0,0,.85)', border: `5px solid ${NEON}`, borderRadius: 99, padding: '10px 36px', boxShadow: `0 0 30px ${NEON}88`}}>{edit.cover.chip}</div>
			</div>
			<div style={{position: 'absolute', top: 1165, width: 1080, textAlign: 'center', rotate: '-3deg', fontFamily: anton, whiteSpace: 'nowrap', color: '#fff'}}>
				<div style={{fontSize: 220, lineHeight: 1.16, ...stroke(24)}}>{edit.cover.title[0]} <span style={{color: NEON}}>{edit.cover.title[1]}</span></div>
				<div style={{display: 'inline-block', fontSize: 122, lineHeight: 1.25, color: '#000', background: YELLOW, padding: '0 36px', borderRadius: 20}}>{edit.cover.sub}</div>
			</div>
		</AbsoluteFill>
	);
};
