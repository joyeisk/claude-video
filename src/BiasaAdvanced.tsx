import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from './theme';
import {Caption, Card, CtaCard, Hi, PhotoBg, Pop, Rise, SceneFade, clamp, useEnter} from './shared';

// Promo #4 — "RM33 atau RM88?". Package contents copied from the landing page's
// "Biasa atau Advanced?" section. 24 s, cuts on 120 BPM beats.
export const BA_SCENES = [
	{id: 'hook', from: 0, dur: 90},
	{id: 'biasa', from: 90, dur: 165},
	{id: 'advanced', from: 255, dur: 180},
	{id: 'pick', from: 435, dur: 165},
	{id: 'cta', from: 600, dur: 120},
] as const;
export const BA_TOTAL = 720;

// ---------- 1. hook ----------
const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const sway = Math.sin(frame / 7) * 4;
	return (
		<AbsoluteFill>
			<PhotoBg src="site-frame.png" dur={90} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 70, gap: 50}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
					<Pop>
						<div style={{fontSize: 120, fontWeight: 900, color: C.teal, transform: `rotate(${-sway}deg)`}}>RM33</div>
					</Pop>
					<Pop delay={8}>
						<div style={{fontSize: 70, fontWeight: 900, color: C.muted}}>atau</div>
					</Pop>
					<Pop delay={14}>
						<div style={{fontSize: 120, fontWeight: 900, color: C.greenBright, transform: `rotate(${sway}deg)`}}>
							RM88
						</div>
					</Pop>
				</div>
				<Caption delay={24} size={110}>
					🤔
				</Caption>
				<Caption delay={34} size={64}>
					Mana satu sesuai
					<br />
					untuk projek kau?
				</Caption>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- 2 & 3. package cards ----------
const Row: React.FC<{text: string; delay: number; color: string; icon?: string}> = ({text, delay, color, icon = '✓'}) => {
	const p = useEnter(delay, 13);
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 24,
				opacity: p,
				transform: `translateX(${(1 - p) * 80}px)`,
				fontSize: 46,
				fontWeight: 700,
				color: C.white,
			}}
		>
			<span
				style={{
					flex: '0 0 64px',
					height: 64,
					borderRadius: 32,
					background: color,
					color: C.navyDeep,
					fontSize: 38,
					fontWeight: 900,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				{icon}
			</span>
			{text}
		</div>
	);
};

const PackageScene: React.FC<{
	name: string;
	tagline: string;
	price: string;
	oldPrice?: string;
	color: string;
	intro?: string;
	items: string[];
	footer: React.ReactNode;
	badge?: string;
}> = ({name, tagline, price, oldPrice, color, intro, items, footer, badge}) => {
	const frame = useCurrentFrame();
	const strike = interpolate(frame, [30, 42], [0, 100], clamp);
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 10%, ${color}33 0%, ${C.navyDeep} 60%)`,
				padding: '140px 60px 300px',
				justifyContent: 'center',
				gap: 36,
			}}
		>
			<Rise>
				<Card style={{borderTop: `10px solid ${color}`, display: 'flex', flexDirection: 'column', gap: 26}}>
					{badge ? (
						<div
							style={{
								alignSelf: 'flex-start',
								background: color,
								color: C.navyDeep,
								fontSize: 30,
								fontWeight: 900,
								padding: '8px 22px',
								borderRadius: 999,
							}}
						>
							{badge}
						</div>
					) : null}
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
						<div>
							<div style={{fontSize: 76, fontWeight: 900, letterSpacing: -2, color}}>{name}</div>
							<div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>{tagline}</div>
						</div>
						<div style={{textAlign: 'right'}}>
							{oldPrice ? (
								<div style={{position: 'relative', display: 'inline-block', fontSize: 44, fontWeight: 700, color: C.muted}}>
									{oldPrice}
									<span
										style={{
											position: 'absolute',
											left: 0,
											top: '52%',
											height: 5,
											width: `${strike}%`,
											background: C.orange,
										}}
									/>
								</div>
							) : null}
							<div style={{fontSize: 110, fontWeight: 900, letterSpacing: -3, lineHeight: 1}}>{price}</div>
						</div>
					</div>
					<div style={{height: 2, background: C.line}} />
					{intro ? <div style={{fontSize: 38, fontWeight: 800, color: C.muted}}>{intro}</div> : null}
					<div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
						{items.map((t, i) => (
							<Row key={t} text={t} delay={16 + i * 12} color={color} icon={intro ? '+' : '✓'} />
						))}
					</div>
				</Card>
			</Rise>
			<Caption delay={80} size={54}>
				{footer}
			</Caption>
		</AbsoluteFill>
	);
};

const Biasa: React.FC = () => (
	<PackageScene
		name="Biasa"
		tagline="Catat kerja harian."
		price="RM33"
		color={C.teal}
		items={['Log tapak harian', 'Dashboard ringkas', 'Daily Report', 'Photo Report 4 panel']}
		footer={
			<>
				Nak catat kerja harian je?
				<br />
				<Hi color={C.teal}>Biasa dah cukup.</Hi>
			</>
		}
	/>
);

const Advanced: React.FC = () => (
	<PackageScene
		name="Advanced"
		tagline="Progress ikut plan ke?"
		price="RM88"
		oldPrice="RM111"
		color={C.greenBright}
		badge="★ BANYAK LOKASI"
		intro="Semua dalam Biasa, tambah:"
		items={['S-Curve plan vs actual bulanan', 'Baseline & progress ikut lokasi', 'RFI, NCR & item serahan', 'Sampai 3,000 rekod progress']}
		footer={
			<>
				Nak tahu progress
				<br />
				<Hi>ikut plan ke tak?</Hi>
			</>
		}
	/>
);

// ---------- 4. decision checklist ----------
const Check: React.FC<{text: string; delay: number}> = ({text, delay}) => {
	const frame = useCurrentFrame();
	const p = useEnter(delay, 13);
	const tick = interpolate(frame, [delay + 8, delay + 14], [0, 1], clamp);
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 28,
				background: C.navyCard,
				border: `2px solid ${C.line}`,
				borderRadius: 28,
				padding: '30px 32px',
				opacity: p,
				transform: `translateY(${(1 - p) * 50}px)`,
			}}
		>
			<div
				style={{
					flex: '0 0 72px',
					height: 72,
					borderRadius: 16,
					border: `4px solid ${C.greenBright}`,
					background: tick > 0.5 ? C.greenBright : 'transparent',
					color: C.navyDeep,
					fontSize: 52,
					fontWeight: 900,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					transform: `scale(${1 + Math.sin(tick * Math.PI) * 0.25})`,
				}}
			>
				{tick > 0.5 ? '✓' : ''}
			</div>
			<div style={{fontSize: 48, fontWeight: 800, color: C.white, lineHeight: 1.15}}>{text}</div>
		</div>
	);
};

const Pick: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 30}}>
		<Caption size={78}>
			Ambil <Hi>Advanced</Hi> kalau:
		</Caption>
		<div style={{display: 'flex', flexDirection: 'column', gap: 24, marginTop: 10}}>
			<Check text="Projek ada banyak blok, zon atau seksyen" delay={12} />
			<Check text="Client minta S-Curve" delay={30} />
			<Check text="Bos selalu tanya “dah berapa %?”" delay={48} />
		</div>
		<Caption delay={90} size={46} color={C.muted}>
			Dah ada RM33? Upgrade bila projek membesar.
		</Caption>
		<Caption delay={104} size={46} color={C.orange}>
			Tak pasti? WhatsApp dulu 💬
		</Caption>
	</AbsoluteFill>
);

const Cta: React.FC = () => (
	<CtaCard
		headline={
			<>
				Projek besar? <Hi>Advanced.</Hi>
			</>
		}
	/>
);

const COMPONENTS: Record<(typeof BA_SCENES)[number]['id'], React.FC> = {
	hook: Hook,
	biasa: Biasa,
	advanced: Advanced,
	pick: Pick,
	cta: Cta,
};

export const BiasaAdvanced: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
		<Audio src={staticFile('music-biasa-advanced.mp3')} />
		{BA_SCENES.map((s) => {
			const Comp = COMPONENTS[s.id];
			return (
				<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
					<SceneFade dur={s.dur}>
						<Comp />
					</SceneFade>
				</Sequence>
			);
		})}
	</AbsoluteFill>
);
