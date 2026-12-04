import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from './theme';
import {Caption, Card, Count, CtaCard, Hi, PhotoBg, Pop, Rise, SceneFade, clamp, useEnter} from './shared';

// Promo #3 — "3 soalan bos setiap meeting". Each answer uses the demo workbook's
// real numbers as quoted on the landing page. 28 s, cuts on 120 BPM beats.
export const TS_SCENES = [
	{id: 'hook', from: 0, dur: 90},
	{id: 'q1', from: 90, dur: 180},
	{id: 'q2', from: 270, dur: 180},
	{id: 'q3', from: 450, dur: 180},
	{id: 'bonus', from: 630, dur: 90},
	{id: 'cta', from: 720, dur: 120},
] as const;
export const TS_TOTAL = 840;

// ---------- 1. hook ----------
const Hook: React.FC = () => (
	<AbsoluteFill>
		<PhotoBg src="site-earthworks.png" dur={90} />
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80, gap: 46}}>
			<Pop>
				<div style={{fontSize: 300, fontWeight: 900, color: C.orange, lineHeight: 1}}>3</div>
			</Pop>
			<Caption delay={6} size={100}>
				soalan bos
				<br />
				<Hi color={C.orange}>SETIAP</Hi> meeting 👇
			</Caption>
			<Caption delay={30} size={50} color={C.muted}>
				Jawapan dia? Semua dalam 1 fail Excel.
			</Caption>
		</AbsoluteFill>
	</AbsoluteFill>
);

// Shared question header.
const Question: React.FC<{n: number; q: string}> = ({n, q}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
		<Pop>
			<div
				style={{
					background: C.orange,
					color: C.navyDeep,
					fontSize: 40,
					fontWeight: 900,
					padding: '10px 30px',
					borderRadius: 999,
					letterSpacing: 2,
				}}
			>
				SOALAN #{n}
			</div>
		</Pop>
		<Caption delay={4} size={86}>
			“{q}”
		</Caption>
	</div>
);

// ---------- 2. Q1: progress % ----------
const Ring: React.FC<{value: number; color: string; r: number; delay: number}> = ({value, color, r, delay}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [delay, delay + 45], [0, value / 100], {...clamp, easing: Easing.out(Easing.cubic)});
	const circ = 2 * Math.PI * r;
	return (
		<>
			<circle r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={44} />
			<circle
				r={r}
				fill="none"
				stroke={color}
				strokeWidth={44}
				strokeLinecap="round"
				strokeDasharray={`${circ * p} ${circ}`}
				transform="rotate(-90)"
			/>
		</>
	);
};

const Q1: React.FC = () => {
	const tag = useEnter(100);
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 40, alignItems: 'center'}}>
			<Question n={1} q="Progress berapa %?" />
			<Rise delay={20}>
				<div style={{position: 'relative', width: 620, height: 620}}>
					<svg width={620} height={620} viewBox="-310 -310 620 620">
						<Ring value={47.3} color={C.teal} r={270} delay={30} />
						<Ring value={37.2} color={C.greenBright} r={200} delay={42} />
					</svg>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center',
							color: C.white,
						}}
					>
						<div style={{fontSize: 34, fontWeight: 700, color: C.muted, letterSpacing: 2}}>ACTUAL</div>
						<div style={{fontSize: 120, fontWeight: 900, color: C.greenBright, letterSpacing: -3}}>
							<Count to={37.2} delay={42} dur={45} />
						</div>
						<div style={{fontSize: 34, fontWeight: 700, color: C.teal}}>
							Plan <Count to={47.3} delay={30} dur={45} />
						</div>
					</div>
				</div>
			</Rise>
			<div style={{opacity: tag, transform: `scale(${0.8 + tag * 0.2})`}}>
				<div
					style={{
						background: 'rgba(242,164,93,0.15)',
						border: `3px solid ${C.orange}`,
						color: C.orange,
						fontSize: 50,
						fontWeight: 900,
						padding: '18px 40px',
						borderRadius: 999,
					}}
				>
					Lewat −10.1% dari plan
				</div>
			</div>
			<Caption delay={118} size={46} color={C.muted}>
				Peratus berwajaran. Bukan agak-agak.
			</Caption>
		</AbsoluteFill>
	);
};

// ---------- 3. Q2: when did it slip ----------
// Monthly gap (plan − actual) from the demo workbook's S-Curve sheet, Jan → Oct 2026.
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'O', 'S', 'O'];
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];
const GAP = PLAN.map((p, i) => p - ACTUAL[i]);
const WORST = 8; // September

const Q2: React.FC = () => {
	const frame = useCurrentFrame();
	const H = 560;
	const max = 14;
	const tag = useEnter(95);
	const glow = 0.6 + Math.sin(frame / 5) * 0.4;
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 40}}>
			<Question n={2} q="Bila mula lewat?" />
			<Rise delay={14}>
				<Card style={{padding: '40px 36px 30px'}}>
					<div style={{fontSize: 30, fontWeight: 700, color: C.muted, marginBottom: 24}}>
						Jurang plan vs actual · 2026
					</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 18, height: H}}>
						{GAP.map((g, i) => {
							const p = interpolate(frame, [24 + i * 5, 54 + i * 5], [0, 1], {
								...clamp,
								easing: Easing.out(Easing.cubic),
							});
							const worst = i === WORST;
							return (
								<div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
									{worst ? (
										<div
											style={{
												opacity: tag,
												fontSize: 40,
												fontWeight: 900,
												color: C.orange,
												whiteSpace: 'nowrap',
											}}
										>
											−12.2%
										</div>
									) : null}
									<div
										style={{
											width: '100%',
											height: (g / max) * (H - 70) * p,
											background: worst ? C.orange : 'rgba(242,164,93,0.35)',
											borderRadius: 12,
											boxShadow: worst ? `0 0 ${40 * glow * tag}px ${C.orange}` : undefined,
										}}
									/>
								</div>
							);
						})}
					</div>
					<div style={{display: 'flex', gap: 18, marginTop: 14}}>
						{MONTHS.map((m, i) => (
							<div
								key={i}
								style={{
									flex: 1,
									textAlign: 'center',
									fontSize: 30,
									fontWeight: 800,
									color: i === WORST ? C.orange : C.muted,
								}}
							>
								{m}
							</div>
						))}
					</div>
				</Card>
			</Rise>
			<Caption delay={100} size={54}>
				Jurang paling besar: <Hi color={C.orange}>September.</Hi>
			</Caption>
			<Caption delay={112} size={42} color={C.muted}>
				S-Curve tunjuk bila tergelincir,
				<br />
				bukan status hari ni je.
			</Caption>
		</AbsoluteFill>
	);
};

// ---------- 4. Q3: photos ----------
const PHOTOS = [
	['photo-1.png', 'PH-0001', 'GF · East · Setting out'],
	['photo-2.png', 'PH-0002', 'Aras 1 · Kerja bata'],
	['photo-3.png', 'PH-0003', 'Zon 1 · Kerja tanah'],
	['photo-4.png', 'PH-0004', 'Zon 1 · Longkang'],
];

const Q3: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 40}}>
		<Question n={3} q="Ada gambar tak?" />
		<Rise delay={14}>
			<div style={{background: C.white, borderRadius: 28, padding: 26, display: 'flex', flexDirection: 'column', gap: 18}}>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						color: C.navy,
						fontSize: 30,
						fontWeight: 900,
						borderBottom: `4px solid ${C.green}`,
						paddingBottom: 12,
					}}
				>
					<span>PHOTO REPORT</span>
					<span style={{fontWeight: 700, color: '#555'}}>Projek demo · 22 Okt</span>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
					{PHOTOS.map(([src, id, label], i) => (
						<Pop key={id} delay={26 + i * 10}>
							<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
								<Img
									src={staticFile(src)}
									style={{width: '100%', height: 300, objectFit: 'cover', borderRadius: 12}}
								/>
								<div style={{color: C.navy, fontSize: 28, fontWeight: 900}}>
									{id} <span style={{fontWeight: 600, color: '#555'}}>{label}</span>
								</div>
							</div>
						</Pop>
					))}
				</div>
			</div>
		</Rise>
		<Caption delay={90} size={58}>
			4 panel. <Hi>Sedia cetak.</Hi>
		</Caption>
		<Caption delay={100} size={42} color={C.muted}>
			Ikut ID, aras & zon. Tak payah scroll WhatsApp.
		</Caption>
	</AbsoluteFill>
);

// ---------- 5. bonus ----------
const Bonus: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, padding: '0 60px', gap: 40, justifyContent: 'center'}}>
		<Caption size={52} color={C.muted}>
			Bonus soalan #4 😏
		</Caption>
		<Caption delay={4} size={88}>
			“Ada isu tertunggak?”
		</Caption>
		<div style={{display: 'flex', gap: 20, marginTop: 20}}>
			{[
				['RFI', 2, C.orange],
				['NCR / Defect', 2, C.orange],
				['Serahan', 0, C.greenBright],
			].map(([l, v, col], i) => (
				<Pop key={l as string} delay={14 + i * 7} style={{flex: 1}}>
					<Card style={{textAlign: 'center', borderTop: `8px solid ${col}`}}>
						<div style={{fontSize: 110, fontWeight: 900, color: col as string}}>{v}</div>
						<div style={{fontSize: 32, fontWeight: 800, color: C.muted}}>{l}</div>
					</Card>
				</Pop>
			))}
		</div>
		<Caption delay={40} size={60}>
			Tak ada yang <Hi>tercicir.</Hi>
		</Caption>
	</AbsoluteFill>
);

const Cta: React.FC = () => (
	<CtaCard
		headline={
			<>
				Bos tanya? <Hi>Buka. Tunjuk.</Hi>
			</>
		}
	/>
);

const COMPONENTS: Record<(typeof TS_SCENES)[number]['id'], React.FC> = {
	hook: Hook,
	q1: Q1,
	q2: Q2,
	q3: Q3,
	bonus: Bonus,
	cta: Cta,
};

export const TigaSoalan: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
		<Audio src={staticFile('music-tiga-soalan.mp3')} />
		{TS_SCENES.map((s) => {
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
