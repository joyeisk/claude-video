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
	useVideoConfig,
} from 'remotion';
import {C, FONT} from '../theme';

// Shared building blocks for the education videos (1080×1920, 30 fps).
// Safe area: keep content between y≈190 and y≈1530 — Reels/TikTok UI covers the rest.

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const SAFE_PAD = '190px 64px 390px';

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
	return <div style={{opacity: p, transform: `translateY(${(1 - p) * 50}px)`, ...style}}>{children}</div>;
};

export const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	style,
}) => {
	const p = useEnter(delay, 10);
	return <div style={{opacity: Math.min(1, p * 1.5), transform: `scale(${0.4 + p * 0.6})`, ...style}}>{children}</div>;
};

// The first scene skips the fade-in so frame 0 (the hook) is fully visible.
export const SceneFade: React.FC<{dur: number; children: React.ReactNode; fadeIn?: boolean}> = ({
	dur,
	children,
	fadeIn = true,
}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 8, dur - 8, dur], [fadeIn ? 0 : 1, 1, 1, 0], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Caption: React.FC<{
	children: React.ReactNode;
	delay?: number;
	size?: number;
	color?: string;
	weight?: number;
	align?: 'center' | 'left';
}> = ({children, delay = 0, size = 84, color = C.white, weight = 900, align = 'center'}) => (
	<Rise delay={delay}>
		<div
			style={{
				fontSize: size,
				fontWeight: weight,
				lineHeight: 1.12,
				letterSpacing: size > 60 ? -1.5 : 0,
				color,
				textAlign: align,
			}}
		>
			{children}
		</div>
	</Rise>
);

export const Hi: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.greenBright}) => (
	<span style={{color}}>{children}</span>
);

export const Count: React.FC<{from?: number; to: number; delay: number; dur?: number; decimals?: number; suffix?: string}> = ({
	from = 0,
	to,
	delay,
	dur = 40,
	decimals = 0,
	suffix = '',
}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<>
			{v
				.toFixed(decimals)
				.replace('-', '−')
				.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
			{suffix}
		</>
	);
};

export const Bg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<AbsoluteFill
		style={{
			background: `radial-gradient(circle at 50% 30%, #13305f 0%, ${C.navyDeep} 70%)`,
			padding: SAFE_PAD,
			...style,
		}}
	>
		{children}
	</AbsoluteFill>
);

export const PhotoBg: React.FC<{src: string; dur: number; children: React.ReactNode; dim?: number}> = ({
	src,
	dur,
	children,
	dim = 0.88,
}) => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, dur], [1.15, 1.0]);
	return (
		<AbsoluteFill>
			<Img
				src={staticFile(src)}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}}
			/>
			<AbsoluteFill
				style={{background: `linear-gradient(180deg, rgba(6,17,42,${dim - 0.3}), rgba(6,17,42,${dim}))`}}
			/>
			<AbsoluteFill style={{padding: SAFE_PAD, justifyContent: 'center', gap: 44}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; accent?: string}> = ({
	children,
	style,
	accent,
}) => (
	<div
		style={{
			background: C.navyCard,
			border: `2px solid ${C.line}`,
			borderLeft: accent ? `10px solid ${accent}` : `2px solid ${C.line}`,
			borderRadius: 28,
			padding: '26px 30px',
			color: C.white,
			...style,
		}}
	>
		{children}
	</div>
);

// One icon + text row, used in the "what to record" lists.
export const Row: React.FC<{icon: string; children: React.ReactNode; delay: number; size?: number}> = ({
	icon,
	children,
	delay,
	size = 44,
}) => (
	<Rise delay={delay}>
		<div style={{display: 'flex', alignItems: 'center', gap: 24, color: C.white, fontSize: size, fontWeight: 700, lineHeight: 1.2}}>
			<span style={{fontSize: size * 1.2, width: size * 1.5, textAlign: 'center', flexShrink: 0}}>{icon}</span>
			<span>{children}</span>
		</div>
	</Rise>
);

export const TipBox: React.FC<{label?: string; children: React.ReactNode; delay: number; color?: string}> = ({
	label = 'TIP',
	children,
	delay,
	color = C.greenBright,
}) => (
	<Rise delay={delay}>
		<div
			style={{
				background: `${color}22`,
				border: `3px solid ${color}`,
				borderRadius: 28,
				padding: '24px 30px',
				color: C.white,
				fontSize: 44,
				fontWeight: 800,
				lineHeight: 1.2,
			}}
		>
			<div style={{color, fontSize: 30, fontWeight: 900, letterSpacing: 3, marginBottom: 8}}>{label}</div>
			{children}
		</div>
	</Rise>
);

// Header used on every numbered "rekod" / step scene.
export const NumHeader: React.FC<{n: number | string; icon: string; title: React.ReactNode; total?: number}> = ({
	n,
	icon,
	title,
	total,
}) => {
	const p = useEnter(0, 11);
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 28}}>
			<div
				style={{
					width: 150,
					height: 150,
					borderRadius: 40,
					background: C.green,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					transform: `scale(${0.5 + p * 0.5}) rotate(${(1 - p) * -20}deg)`,
					opacity: p,
					flexShrink: 0,
					boxShadow: '0 12px 40px rgba(17,145,74,0.45)',
				}}
			>
				<span style={{fontSize: 66}}>{icon}</span>
				<span style={{fontSize: 30, fontWeight: 900, color: C.white}}>
					#{n}
					{total ? <span style={{opacity: 0.6}}>/{total}</span> : null}
				</span>
			</div>
			<Rise delay={4}>
				<div style={{fontSize: 76, fontWeight: 900, lineHeight: 1.05, color: C.white, letterSpacing: -1.5}}>{title}</div>
			</Rise>
		</div>
	);
};

export const Outro: React.FC<{line: React.ReactNode}> = ({line}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 6) * 0.03;
	return (
		<Bg style={{justifyContent: 'center', alignItems: 'center', gap: 60}}>
			<Caption size={84}>{line}</Caption>
			<Rise delay={10}>
				<div style={{display: 'flex', gap: 30}}>
					{[
						['🔖', 'Save'],
						['📤', 'Share'],
					].map(([i, l], k) => (
						<div
							key={l}
							style={{
								background: k === 0 ? C.green : C.white,
								color: k === 0 ? C.white : C.navy,
								fontSize: 52,
								fontWeight: 900,
								padding: '26px 50px',
								borderRadius: 999,
								transform: `scale(${pulse})`,
							}}
						>
							{i} {l}
						</div>
					))}
				</div>
			</Rise>
			<Rise delay={24}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, marginTop: 40}}>
					<div style={{background: C.white, borderRadius: 28, padding: '22px 34px'}}>
						<Img src={staticFile('logo.png')} style={{width: 440}} />
					</div>
					<div style={{color: C.muted, fontSize: 38, fontWeight: 700}}>@naailtradingservices</div>
				</div>
			</Rise>
		</Bg>
	);
};

// Banner shown from frame 0 of a hook scene: tells the viewer why to keep watching.
export const HookBanner: React.FC<{children: React.ReactNode}> = ({children}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 5) * 0.03;
	return (
		<div style={{display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					background: C.orange,
					color: C.navyDeep,
					fontSize: 46,
					fontWeight: 900,
					padding: '18px 34px',
					borderRadius: 999,
					transform: `scale(${pulse})`,
					boxShadow: '0 10px 40px rgba(242,164,93,0.45)',
				}}
			>
				{children}
			</div>
		</div>
	);
};

export type SceneDef = {id: string; dur: number; C: React.FC<{dur: number}>};

export const sceneStarts = (scenes: SceneDef[]) => {
	let t = 0;
	return scenes.map((s) => {
		const from = t;
		t += s.dur;
		return from;
	});
};

export const totalFrames = (scenes: SceneDef[]) => scenes.reduce((a, s) => a + s.dur, 0);

export const Video: React.FC<{scenes: SceneDef[]; music?: string}> = ({scenes, music}) => {
	const starts = sceneStarts(scenes);
	return (
		<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
			{music ? <Audio src={staticFile(music)} /> : null}
			{scenes.map((s, i) => (
				<Sequence key={s.id} from={starts[i]} durationInFrames={s.dur} name={s.id}>
					<SceneFade dur={s.dur} fadeIn={i > 0}>
						<s.C dur={s.dur} />
					</SceneFade>
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
