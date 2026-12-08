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
		<div style={{fontSize: size, fontWeight: 900, lineHeight: 1.1, letterSpacing: -2, color, textAlign: 'center'}}>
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
			background: C.navyCard,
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

export const PhotoBg: React.FC<{src: string; dur: number; children: React.ReactNode; tint?: number}> = ({
	src,
	dur,
	children,
	tint = 0.9,
}) => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, dur], [1.18, 1.0]);
	return (
		<AbsoluteFill>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
			<AbsoluteFill
				style={{background: `linear-gradient(180deg, rgba(6,17,42,${tint - 0.3}), rgba(6,17,42,${tint}))`}}
			/>
			{children}
		</AbsoluteFill>
	);
};

// Content column that keeps clear of the Reels UI (top ~10%, bottom ~20%).
export const Safe: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 44}) => (
	<AbsoluteFill style={{padding: '200px 80px 420px', justifyContent: 'center', gap}}>{children}</AbsoluteFill>
);

export const Cta: React.FC<{line: React.ReactNode}> = ({line}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 6) * 0.025;
	const strike = interpolate(frame, [24, 36], [0, 100], clamp);
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 35%, #16336a 0%, ${C.navyDeep} 75%)`,
				alignItems: 'center',
				justifyContent: 'center',
				padding: '160px 70px 380px',
				gap: 34,
			}}
		>
			<Caption size={58}>{line}</Caption>
			<Rise delay={6}>
				<div style={{background: C.white, borderRadius: 32, padding: '30px 44px'}}>
					<Img src={staticFile('logo.png')} style={{width: 620}} />
				</div>
			</Rise>
			<Rise delay={14}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 28, color: C.white}}>
					<span style={{fontSize: 150, fontWeight: 900, letterSpacing: -4}}>RM88</span>
					<span style={{position: 'relative', fontSize: 60, fontWeight: 700, color: C.muted}}>
						RM111
						<span
							style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: C.orange}}
						/>
					</span>
				</div>
			</Rise>
			<Caption delay={30} size={44} color={C.orange}>
				100 pembeli pertama je 🔥
			</Caption>
			<Rise delay={40}>
				<div
					style={{
						background: C.green,
						color: C.white,
						fontSize: 44,
						fontWeight: 800,
						padding: '28px 44px',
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

export type Scene = {id: string; dur: number; Comp: React.FC<{dur: number}>};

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
							<s.Comp dur={s.dur} />
						</SceneFade>
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
