import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from './theme';
import {Caption, Card, Count, CtaCard, Hi, PhotoBg, Pop, Rise, SceneFade, clamp, useEnter} from './shared';

// Promo #2 — "Sebelum vs Lepas". Copy taken from the landing page's before/after
// section and its 3-step "Macam mana ia berfungsi". 24 s, cuts on 120 BPM beats.
export const SL_SCENES = [
	{id: 'hook', from: 0, dur: 90},
	{id: 'before', from: 90, dur: 150},
	{id: 'after', from: 240, dur: 150},
	{id: 'steps', from: 390, dur: 210},
	{id: 'cta', from: 600, dur: 120},
] as const;
export const SL_TOTAL = 720;

// ---------- 1. hook ----------
const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const blink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25;
	return (
		<AbsoluteFill>
			<PhotoBg src="site-frame.png" dur={90} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80, gap: 50}}>
				<Pop>
					<div
						style={{
							fontSize: 190,
							fontWeight: 900,
							color: C.white,
							letterSpacing: -6,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						11<span style={{opacity: blink}}>:</span>42
						<span style={{fontSize: 80, color: C.orange, marginLeft: 16}}>PM</span>
					</div>
				</Pop>
				<Caption delay={12} size={88}>
					Esok pagi <Hi color={C.orange}>meeting.</Hi>
				</Caption>
				<Caption delay={30} size={56} color={C.muted}>
					Malam ni masih scroll WhatsApp
					<br />
					cari gambar? 🫠
				</Caption>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- 2 & 3. before / after lists ----------
const Item: React.FC<{text: string; delay: number; good?: boolean}> = ({text, delay, good}) => {
	const p = useEnter(delay, 13);
	const col = good ? C.greenBright : C.red;
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 28,
				background: good ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)',
				border: `2px solid ${good ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}`,
				borderRadius: 30,
				padding: '30px 34px',
				opacity: p,
				transform: `translateX(${(1 - p) * (good ? 120 : -120)}px)`,
			}}
		>
			<div
				style={{
					flex: '0 0 76px',
					height: 76,
					borderRadius: 38,
					background: col,
					color: C.navyDeep,
					fontSize: 46,
					fontWeight: 900,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				{good ? '✓' : '✕'}
			</div>
			<div style={{color: C.white, fontSize: 50, fontWeight: 700, lineHeight: 1.18}}>{text}</div>
		</div>
	);
};

const ListScene: React.FC<{good?: boolean; title: string; emoji: string; items: string[]; footer: React.ReactNode}> = ({
	good,
	title,
	emoji,
	items,
	footer,
}) => {
	const frame = useCurrentFrame();
	const shake = !good && frame > 90 ? Math.sin(frame * 1.9) * 5 : 0;
	return (
		<AbsoluteFill
			style={{
				background: good
					? `radial-gradient(circle at 50% 0%, #0f3b2a 0%, ${C.navyDeep} 60%)`
					: `radial-gradient(circle at 50% 0%, #3b1620 0%, ${C.navyDeep} 60%)`,
				padding: '140px 60px 300px',
				justifyContent: 'center',
				gap: 34,
			}}
		>
			<Pop>
				<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
					<span style={{fontSize: 110}}>{emoji}</span>
					<span
						style={{
							fontSize: 120,
							fontWeight: 900,
							letterSpacing: -3,
							color: good ? C.greenBright : C.red,
						}}
					>
						{title}
					</span>
				</div>
			</Pop>
			<div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: 20, transform: `translateX(${shake}px)`}}>
				{items.map((t, i) => (
					<Item key={t} text={t} delay={12 + i * 16} good={good} />
				))}
			</div>
			<div style={{marginTop: 30}}>
				<Caption delay={88} size={58} color={good ? C.white : C.orange}>
					{footer}
				</Caption>
			</div>
		</AbsoluteFill>
	);
};

const Before: React.FC = () => (
	<ListScene
		title="SEBELUM"
		emoji="😩"
		items={[
			'Gambar tapak tenggelam dalam group WhatsApp',
			'Progress dalam 3 fail, angka tak sama',
			'Malam sebelum meeting habis susun report',
			'RFI & defect diingat dalam kepala',
		]}
		footer={<>Penat kan? 😮‍💨</>}
	/>
);

const After: React.FC = () => (
	<ListScene
		good
		title="LEPAS"
		emoji="😌"
		items={[
			'Plan ikut blok, zon atau seksyen. Satu rujukan.',
			'Isi kuantiti je, dashboard kira sendiri',
			'S-Curve plan vs actual setiap bulan',
			'Gambar, RFI, defect & serahan dalam 1 fail',
		]}
		footer={
			<>
				Satu workbook Excel. <Hi>Settle.</Hi>
			</>
		}
	/>
);

// ---------- 4. three steps ----------
const Chip: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.teal}) => (
	<span
		style={{
			background: 'rgba(255,255,255,0.08)',
			border: `2px solid ${color}`,
			color: C.white,
			fontSize: 36,
			fontWeight: 800,
			padding: '10px 22px',
			borderRadius: 999,
		}}
	>
		{children}
	</span>
);

const Step: React.FC<{n: number; title: string; delay: number; children: React.ReactNode}> = ({n, title, delay, children}) => {
	const frame = useCurrentFrame();
	const active = interpolate(frame, [delay, delay + 10], [0, 1], clamp);
	return (
		<Rise delay={delay}>
			<Card
				style={{
					display: 'flex',
					gap: 30,
					borderColor: `rgba(34,197,94,${0.15 + active * 0.5})`,
					padding: '32px 34px',
				}}
			>
				<div
					style={{
						flex: '0 0 96px',
						height: 96,
						borderRadius: 48,
						background: C.green,
						fontSize: 56,
						fontWeight: 900,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					{n}
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 18, flex: 1}}>
					<div style={{fontSize: 50, fontWeight: 900, lineHeight: 1.1}}>{title}</div>
					{children}
				</div>
			</Card>
		</Rise>
	);
};

const Steps: React.FC = () => {
	const frame = useCurrentFrame();
	const qty = Math.round(interpolate(frame, [80, 115], [0, 120], clamp));
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '140px 60px 300px', justifyContent: 'center', gap: 34}}>
			<Caption size={88}>
				<Hi>3 langkah</Hi> je.
			</Caption>
			<Caption delay={4} size={44} color={C.muted}>
				Dari rekod tapak ke meeting.
			</Caption>
			<div style={{display: 'flex', flexDirection: 'column', gap: 28, marginTop: 20}}>
				<Step n={1} title="Susun plan ikut lokasi" delay={14}>
					<div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
						{['Blok A', 'Blok B', 'Blok C', 'CH 0+500'].map((t, i) => (
							<Pop key={t} delay={26 + i * 5}>
								<Chip>{t}</Chip>
							</Pop>
						))}
					</div>
				</Step>
				<Step n={2} title="Isi kuantiti kerja siap" delay={68}>
					<div
						style={{
							display: 'flex',
							justifyContent: 'space-between',
							background: 'rgba(255,255,255,0.06)',
							borderRadius: 18,
							padding: '16px 22px',
							fontSize: 38,
							fontWeight: 700,
							color: C.muted,
						}}
					>
						<span>Blok B · Kerja bata</span>
						<span style={{color: C.white}}>
							{qty} m² <span style={{color: C.greenBright, opacity: qty === 120 ? 1 : 0}}>✓</span>
						</span>
					</div>
				</Step>
				<Step n={3} title="Bawa angka ke meeting" delay={122}>
					<div style={{display: 'flex', gap: 22, fontSize: 38, fontWeight: 800, flexWrap: 'wrap'}}>
						<span style={{color: C.teal}}>
							Plan <Count to={47.3} delay={134} />
						</span>
						<span style={{color: C.greenBright}}>
							Actual <Count to={37.2} delay={140} />
						</span>
						<span style={{color: C.orange}}>
							<Count to={-10.1} delay={146} />
						</span>
					</div>
				</Step>
			</div>
			<Caption delay={170} size={46} color={C.muted}>
				Dashboard & S-Curve kira sendiri.
			</Caption>
		</AbsoluteFill>
	);
};

const Cta: React.FC = () => (
	<CtaCard
		headline={
			<>
				Meeting esok? <Hi>Tenang.</Hi>
			</>
		}
	/>
);

const COMPONENTS: Record<(typeof SL_SCENES)[number]['id'], React.FC> = {
	hook: Hook,
	before: Before,
	after: After,
	steps: Steps,
	cta: Cta,
};

export const SebelumLepas: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
		<Audio src={staticFile('music-sebelum-lepas.mp3')} />
		{SL_SCENES.map((s) => {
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
