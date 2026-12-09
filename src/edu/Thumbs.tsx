import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT} from '../theme';

// Cover images (1080×1920). Key text sits in the middle 1080×1440 so the
// Instagram profile grid (3:4 centre crop) still shows the whole headline.

const Frame: React.FC<{src: string; children: React.ReactNode}> = ({src, children}) => (
	<AbsoluteFill style={{fontFamily: FONT, background: C.navyDeep}}>
		<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.1)'}} />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.55) 0%, rgba(6,17,42,0.9) 55%, rgba(6,17,42,0.97) 100%)'}} />
		<AbsoluteFill style={{padding: '240px 50px 400px', justifyContent: 'center', alignItems: 'center', gap: 36}}>
			{children}
		</AbsoluteFill>
		<div style={{position: 'absolute', bottom: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div style={{background: C.white, borderRadius: 22, padding: '14px 26px'}}>
				<Img src={staticFile('logo.png')} style={{width: 300}} />
			</div>
		</div>
	</AbsoluteFill>
);

const Tag: React.FC<{children: React.ReactNode; bg?: string; color?: string}> = ({children, bg = C.orange, color = C.navyDeep}) => (
	<div style={{background: bg, color, fontSize: 50, fontWeight: 900, padding: '16px 36px', borderRadius: 999}}>{children}</div>
);

const Big: React.FC<{children: React.ReactNode; size: number; color?: string}> = ({children, size, color = C.white}) => (
	<div
		style={{
			fontSize: size,
			fontWeight: 900,
			color,
			lineHeight: 0.98,
			letterSpacing: -3,
			textAlign: 'center',
			textShadow: '0 8px 30px rgba(0,0,0,0.6)',
		}}
	>
		{children}
	</div>
);

export const ThumbRekod: React.FC = () => (
	<Frame src="site-frame.png">
		<Tag>⚠️ WAJIB TAHU</Tag>
		<Big size={220} color={C.greenBright}>
			7 REKOD
		</Big>
		<Big size={96}>yang selamatkan</Big>
		<Big size={140}>
			DUIT KAU 💸
		</Big>
		<div style={{display: 'flex', gap: 14, marginTop: 10}}>
			{['📝', '👷', '🌧️', '📦', '📋', '📷', '🦺'].map((i) => (
				<div
					key={i}
					style={{
						width: 112,
						height: 112,
						borderRadius: 28,
						background: C.navyCard,
						border: `2px solid ${C.line}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 62,
					}}
				>
					{i}
				</div>
			))}
		</div>
		<div style={{color: C.muted, fontSize: 44, fontWeight: 800}}>LAD · EOT · VO · Bayaran</div>
	</Frame>
);

// Tiny plan/actual chart for the cover.
const MiniCurve: React.FC = () => {
	const W = 760;
	const H = 240;
	const pts = (lag: number, end: number) => {
		const out: string[] = [];
		for (let t = 0; t <= end; t += 0.02) {
			const v = 1 / (1 + Math.exp(-8 * (t - lag - 0.5)));
			out.push(`${out.length ? 'L' : 'M'}${(t * W).toFixed(1)},${(H - v * H).toFixed(1)}`);
		}
		return out.join(' ');
	};
	return (
		<svg width={W} height={H + 20} viewBox={`0 -10 ${W} ${H + 20}`}>
			<path d={pts(0, 1)} fill="none" stroke={C.teal} strokeWidth={14} strokeLinecap="round" />
			<path d={pts(0.1, 0.62)} fill="none" stroke={C.orange} strokeWidth={16} strokeLinecap="round" />
		</svg>
	);
};

export const ThumbProgress: React.FC = () => (
	<Frame src="site-earthworks.png">
		<Tag>📊 PLAN vs ACTUAL</Tag>
		<Big size={128}>PROJEK KAU</Big>
		<Big size={250} color={C.orange}>
			LEWAT
		</Big>
		<Big size={140}>KE TAK?</Big>
		<MiniCurve />
		<div style={{color: C.muted, fontSize: 44, fontWeight: 800}}>Variance · Wajaran · S-Curve · SPI</div>
	</Frame>
);
