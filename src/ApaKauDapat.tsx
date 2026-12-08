import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from './theme';
import {Caption, Card, CtaCard, Hi, PhotoBg, Pop, Rise, SceneFade, clamp, useEnter} from './shared';

// Promo #5 — "RM88. Apa kau dapat?" A digital unboxing of the Advanced package,
// using the landing page's package list and FAQ answers. 23 s, cuts on 120 BPM beats.
export const AD_SCENES = [
	{id: 'hook', from: 0, dur: 90},
	{id: 'unbox', from: 90, dur: 210},
	{id: 'perks', from: 300, dur: 180},
	{id: 'note', from: 480, dur: 90},
	{id: 'cta', from: 570, dur: 120},
] as const;
export const AD_TOTAL = 690;

// ---------- 1. hook ----------
const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const wobble = frame > 40 ? Math.sin(frame * 1.3) * 6 : 0;
	return (
		<AbsoluteFill>
			<PhotoBg src="site-earthworks.png" dur={90} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80, gap: 40}}>
				<Pop>
					<div style={{fontSize: 200, fontWeight: 900, color: C.white, letterSpacing: -6}}>RM88.</div>
				</Pop>
				<Caption delay={12} size={100}>
					Apa kau <Hi color={C.orange}>dapat?</Hi>
				</Caption>
				<Pop delay={26}>
					<div style={{fontSize: 220, transform: `rotate(${wobble}deg)`}}>📦</div>
				</Pop>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- 2. unboxing ----------
const ITEMS = [
	['📊', 'Workbook kosong', 'Terus rekod projek kau sendiri'],
	['🏫', 'Contoh projek sekolah', 'Lengkap, sebagai rujukan'],
	['📘', 'Panduan ringkas', 'Cara mula guna workbook'],
	['🤖', 'BONUS: 50 prompt AI', 'Khas untuk team site'],
];

const Unbox: React.FC = () => {
	const frame = useCurrentFrame();
	const lid = interpolate(frame, [6, 22], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 30}}>
			<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
				<div style={{fontSize: 110, transform: `translateY(${-lid * 18}px) rotate(${-lid * 12}deg)`}}>📦</div>
				<Caption size={76}>
					Dalam <Hi>pakej:</Hi>
				</Caption>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 24, marginTop: 10}}>
				{ITEMS.map(([icon, title, sub], i) => {
					const bonus = i === 3;
					return (
						<Pop key={title} delay={24 + i * 22}>
							<Card
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 30,
									padding: '28px 32px',
									border: bonus ? `3px solid ${C.orange}` : `2px solid ${C.line}`,
									background: bonus ? 'rgba(242,164,93,0.12)' : C.navyCard,
								}}
							>
								<span style={{fontSize: 84}}>{icon}</span>
								<div>
									<div style={{fontSize: 50, fontWeight: 900, color: bonus ? C.orange : C.white}}>{title}</div>
									<div style={{fontSize: 36, fontWeight: 600, color: C.muted}}>{sub}</div>
								</div>
							</Card>
						</Pop>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ---------- 3. after-purchase perks ----------
const PERKS = [
	['⚡', 'Fail sampai', 'dalam 5 minit'],
	['👥', 'Sekali beli,', 'satu team guna'],
	['🔄', 'Update', 'percuma'],
	['💬', 'Sokongan', 'WhatsApp'],
];

const Perks: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 40}}>
		<Caption size={80}>
			Lepas bayar? <Hi>Senang.</Hi>
		</Caption>
		<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
			{PERKS.map(([icon, a, b], i) => (
				<Pop key={a + b} delay={12 + i * 12}>
					<Card style={{textAlign: 'center', padding: '40px 20px'}}>
						<div style={{fontSize: 100}}>{icon}</div>
						<div style={{fontSize: 44, fontWeight: 900, marginTop: 10, lineHeight: 1.15}}>
							{a}
							<br />
							<span style={{color: C.greenBright}}>{b}</span>
						</div>
					</Card>
				</Pop>
			))}
		</div>
		<Caption delay={80} size={44} color={C.muted}>
			Bayar FPX / QR. Fail terus masuk e-mel.
		</Caption>
	</AbsoluteFill>
);

// ---------- 4. honest requirement ----------
const Note: React.FC = () => {
	const p = useEnter(10);
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '140px 70px 300px', justifyContent: 'center', alignItems: 'center', gap: 36}}>
			<Caption size={54} color={C.muted}>
				Satu je yang kau perlu:
			</Caption>
			<div style={{fontSize: 180, opacity: p, transform: `scale(${0.6 + p * 0.4})`}}>💻</div>
			<Caption delay={14} size={76}>
				Microsoft Excel
				<br />
				<Hi>laptop / PC Windows</Hi>
			</Caption>
			<Rise delay={30}>
				<div style={{fontSize: 40, fontWeight: 700, color: C.muted, textAlign: 'center'}}>
					(Telefon boleh buka & tengok je)
				</div>
			</Rise>
		</AbsoluteFill>
	);
};

const Cta: React.FC = () => (
	<CtaCard
		headline={
			<>
				Semua ni, <Hi>RM88 je.</Hi>
			</>
		}
	/>
);

const COMPONENTS: Record<(typeof AD_SCENES)[number]['id'], React.FC> = {
	hook: Hook,
	unbox: Unbox,
	perks: Perks,
	note: Note,
	cta: Cta,
};

export const ApaKauDapat: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
		<Audio src={staticFile('music-apa-kau-dapat.mp3')} />
		{AD_SCENES.map((s) => {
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
