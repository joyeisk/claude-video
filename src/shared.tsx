import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './theme';

// Shared building blocks for the NAAIL promo compositions (1080×1920, 30 fps).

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
	const p = useEnter(delay, 10);
	return <div style={{opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + p * 0.4})`, ...style}}>{children}</div>;
};

export const SceneFade: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 8, dur - 8, dur], [0, 1, 1, 0], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Caption: React.FC<{children: React.ReactNode; delay?: number; size?: number; color?: string}> = ({
	children,
	delay = 0,
	size = 84,
	color = C.white,
}) => (
	<Rise delay={delay}>
		<div style={{fontSize: size, fontWeight: 900, lineHeight: 1.08, letterSpacing: -2, color, textAlign: 'center'}}>
			{children}
		</div>
	</Rise>
);

export const Hi: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.greenBright}) => (
	<span style={{color}}>{children}</span>
);

export const Count: React.FC<{to: number; delay: number; suffix?: string; decimals?: number; dur?: number}> = ({
	to,
	delay,
	suffix = '%',
	decimals = 1,
	dur = 40,
}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<>
			{v.toFixed(decimals).replace('-', '−')}
			{suffix}
		</>
	);
};

export const PhotoBg: React.FC<{src: string; dur: number; from?: number; to?: number; shade?: string}> = ({
	src,
	dur,
	from = 1.15,
	to = 1.0,
	shade = 'linear-gradient(180deg, rgba(6,17,42,0.6), rgba(6,17,42,0.92))',
}) => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, dur], [from, to]);
	return (
		<>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
			<AbsoluteFill style={{background: shade}} />
		</>
	);
};

// Price + URL end card. Numbers must match the landing page (re-check before each render).
export const CtaCard: React.FC<{headline?: React.ReactNode}> = ({headline}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 6) * 0.025;
	const strike = interpolate(frame, [30, 45], [0, 100], clamp);
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 35%, #16336a 0%, ${C.navyDeep} 75%)`,
				alignItems: 'center',
				justifyContent: 'center',
				padding: 70,
				gap: 40,
			}}
		>
			{headline ? <Caption size={64}>{headline}</Caption> : null}
			<Rise delay={4}>
				<div style={{background: C.white, borderRadius: 36, padding: '32px 44px'}}>
					<Img src={staticFile('logo.png')} style={{width: 640}} />
				</div>
			</Rise>
			<Caption delay={10} size={50} color={C.muted}>
				Site Control Advanced
			</Caption>
			<Rise delay={16}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 30, color: C.white}}>
					<span style={{fontSize: 170, fontWeight: 900, letterSpacing: -4}}>RM88</span>
					<span style={{position: 'relative', fontSize: 64, fontWeight: 700, color: C.muted}}>
						RM111
						<span
							style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: C.orange}}
						/>
					</span>
				</div>
			</Rise>
			<Caption delay={40} size={44} color={C.orange}>
				Harga 100 pembeli pertama je 🔥
			</Caption>
			<Rise delay={52}>
				<div
					style={{
						background: C.green,
						color: C.white,
						fontSize: 42,
						fontWeight: 800,
						padding: '30px 44px',
						borderRadius: 999,
						transform: `scale(${pulse})`,
						boxShadow: '0 12px 40px rgba(17,145,74,0.5)',
					}}
				>
					naail-building-advanced.pages.dev
				</div>
			</Rise>
			<Caption delay={62} size={34} color={C.muted}>
				Link kat bio · Fail sampai dalam 5 minit
			</Caption>
		</AbsoluteFill>
	);
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div
		style={{
			background: C.navyCard,
			border: `2px solid ${C.line}`,
			borderRadius: 32,
			padding: '34px 36px',
			color: C.white,
			...style,
		}}
	>
		{children}
	</div>
);
