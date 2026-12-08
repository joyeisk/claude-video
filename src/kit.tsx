// Shared building blocks for the short NAAIL reels (1080×1920, 30 fps).
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	Easing,
} from 'remotion';
import {C, FONT} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const useEnter = (delay = 0, damping = 14) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping}});
};

export const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	style,
}) => {
	const p = useEnter(delay);
	return <div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, ...style}}>{children}</div>;
};

export const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	style,
}) => {
	const p = useEnter(delay, 9);
	return <div style={{opacity: Math.min(1, p * 2), transform: `scale(${0.6 + p * 0.4})`, ...style}}>{children}</div>;
};

export const SceneFade: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 6, dur - 6, dur], [0, 1, 1, 0], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Caption: React.FC<{children: React.ReactNode; delay?: number; size?: number; color?: string}> = ({
	children,
	delay = 0,
	size = 84,
	color = C.white,
}) => (
	<Rise delay={delay}>
		<div style={{fontSize: size, fontWeight: 900, lineHeight: 1.1, letterSpacing: -2, color, textAlign: 'center', textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
			{children}
		</div>
	</Rise>
);

export const Hi: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.greenBright}) => (
	<span style={{color}}>{children}</span>
);

export const Count: React.FC<{from?: number; to: number; delay: number; dur?: number; suffix?: string; decimals?: number}> = ({
	from = 0,
	to,
	delay,
	dur = 30,
	suffix = '',
	decimals = 0,
}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<>
			{v.toFixed(decimals)}
			{suffix}
		</>
	);
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div
		style={{
			background: 'rgba(16,38,62,0.9)',
			border: `2px solid ${C.line}`,
			borderRadius: 32,
			padding: 44,
			boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
			...style,
		}}
	>
		{children}
	</div>
);

// pos: CSS object-position, e.g. '70% 50%' to keep a subject on the right in view.
// boost: brightness multiplier; 1.25 suits the dark bg-*.png set, use 1 for the bright photo-*.jpg set.
export const PhotoBg: React.FC<{src: string; dur: number; children: React.ReactNode; tint?: number; pos?: string; boost?: number}> = ({
	src,
	dur,
	children,
	tint = 0.55,
	pos = '50% 50%',
	boost = 1.25,
}) => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, dur], [1.18, 1.0]);
	return (
		<AbsoluteFill>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${zoom})`, filter: `brightness(${boost}) saturate(1.15)`}} />
			<AbsoluteFill
				style={{background: `linear-gradient(180deg, rgba(6,17,42,${tint - 0.35}), rgba(6,17,42,${tint - 0.15}) 55%, rgba(6,17,42,${tint}))`}}
			/>
			{children}
		</AbsoluteFill>
	);
};

// Content column that keeps clear of the Reels UI (top ~10%, bottom ~20%).
// top: stack content from the top (y≈230) instead of centring, to keep text on the sky / wall area of a photo.
export const Safe: React.FC<{children: React.ReactNode; gap?: number; top?: boolean}> = ({children, gap = 44, top}) => (
	<AbsoluteFill style={{padding: top ? '230px 80px 420px' : '200px 80px 420px', justifyContent: top ? 'flex-start' : 'center', gap}}>
		{children}
	</AbsoluteFill>
);

export const Cta: React.FC<{line: React.ReactNode}> = ({line}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 6) * 0.025;
	const strike = interpolate(frame, [24, 36], [0, 100], clamp);
	const tilt = interpolate(frame, [0, 40], [8, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '170px 60px 380px', gap: 28}}>
			<Caption size={56}>{line}</Caption>
			<Rise delay={4}>
				<div style={{transform: `perspective(1400px) rotateX(${tilt}deg)`}}>
					<Img
						src={staticFile('dashboard-real.png')}
						style={{width: 860, borderRadius: 22, boxShadow: '0 30px 90px rgba(0,0,0,0.6)', border: '3px solid rgba(255,255,255,0.15)'}}
					/>
				</div>
			</Rise>
			<Rise delay={10}>
				<Img src={staticFile('logo-white.png')} style={{width: 460}} />
			</Rise>
			<Rise delay={14}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 26, color: C.white}}>
					<span style={{fontSize: 130, fontWeight: 900, letterSpacing: -4, lineHeight: 1}}>RM88</span>
					<span style={{position: 'relative', fontSize: 56, fontWeight: 700, color: C.muted}}>
						RM111
						<span style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: C.orange}} />
					</span>
				</div>
			</Rise>
			<Caption delay={30} size={42} color={C.orange}>
				100 pembeli pertama je 🔥
			</Caption>
			<Rise delay={40}>
				<div
					style={{
						background: C.green,
						color: C.white,
						fontSize: 44,
						fontWeight: 800,
						padding: '26px 44px',
						borderRadius: 999,
						transform: `scale(${pulse})`,
						boxShadow: '0 12px 40px rgba(17,145,74,0.5)',
					}}
				>
					Link kat bio 👆
				</div>
			</Rise>
		</AbsoluteFill>
	);
};

export const Backdrop: React.FC<{src: string; dur: number}> = ({src, dur}) => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, dur], [1.12, 1.2]);
	return (
		<AbsoluteFill>
			<Img
				src={staticFile(src)}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: 'blur(6px) brightness(0.85) saturate(1.2)'}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.25), rgba(6,17,42,0.6))'}} />
		</AbsoluteFill>
	);
};

export type Scene = {id: string; dur: number; Comp: React.FC<{dur: number}>; bg?: string};

export const totalFrames = (scenes: Scene[]) => scenes.reduce((a, s) => a + s.dur, 0);

export const Reel: React.FC<{scenes: Scene[]; music?: string}> = ({scenes, music}) => {
	let from = 0;
	return (
		<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
			{music ? <Audio src={staticFile(music)} /> : null}
			{scenes.map((s) => {
				const start = from;
				from += s.dur;
				return (
					<Sequence key={s.id} from={start} durationInFrames={s.dur} name={s.id}>
						<SceneFade dur={s.dur}>
							{s.bg ? <Backdrop src={s.bg} dur={s.dur} /> : null}
							<s.Comp dur={s.dur} />
						</SceneFade>
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
