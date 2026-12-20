// Reel: "Subcon claim 80%, sebenar 65%" — paying by eye costs RM18,000 (contoh). Feature: weighted progress from Work Progress quantities.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const RED = '#ff6b5b';

const Money: React.FC<{to: number; delay: number; dur?: number}> = ({to, delay, dur = 24}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [0, to], clamp);
	return <>RM{Math.round(v).toLocaleString('en-US')}</>;
};

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-materials-tablet.jpg" dur={dur} boost={1} pos="75% 50%">
		<Safe top gap={30}>
			<Caption size={74}>
				Subcon claim: <Hi color={C.orange}><Count to={80} delay={4} dur={14} suffix="%" /> siap</Hi>
			</Caption>
			<Pop delay={18}>
				<div style={{textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.white, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Money to={96000} delay={20} dur={22} />
				</div>
			</Pop>
			<Caption delay={40} size={44}>
				dari pakej RM120,000 · contoh
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, number, string][] = [
	['Claim subcon · 80%', 96000, C.white],
	['Kerja sebenar · 65%', 78000, C.greenBright],
	['Terlebih bayar', 18000, RED],
];

const Real: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={64}>
			Bila ukur kuantiti<br />
			<Hi color={C.orange}>yang betul-betul siap…</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				{ROWS.map(([k, rm, c], i) => (
					<Rise key={k} delay={10 + i * 20}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
							<span style={{fontSize: 44, color: C.white, fontWeight: 800}}>{k}</span>
							<span style={{fontSize: i === 2 ? 80 : 58, color: c, fontWeight: 900}}>
								<Money to={rm} delay={12 + i * 20} dur={18} />
							</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={74} size={38}>
			Contoh kiraan
		</Caption>
	</Safe>
);

const Why: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-phone-photo-column.jpg" dur={dur} boost={1} tint={0.75}>
		<Safe top gap={30}>
			<Caption size={70}>
				“Rasa dah <Hi color={C.orange}>80%</Hi> bos.” 🤔
			</Caption>
			<Caption delay={26} size={58}>
				Peratus ikut mata kasar.<br />
				<Hi color={RED}>Duit keluar ikut angka tu.</Hi>
			</Caption>
		</Safe>
	</PhotoBg>
);

const STEPS = ['Isi kuantiti siap di Work Progress', 'Berat ikut Baseline setiap lokasi', 'Dashboard kira peratus sendiri'];

const Weighted: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={62}>
			Peratus <Hi>berwajaran,</Hi><br />bukan anggaran.
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>WORK PROGRESS · DATA PROJEK DEMO</div>
				{STEPS.map((s, i) => (
					<Rise key={s} delay={14 + i * 12}>
						<div style={{display: 'flex', gap: 22, alignItems: 'center', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<span style={{fontSize: 44, color: C.greenBright, fontWeight: 900}}>✓</span>
							<span style={{fontSize: 42, color: C.white, fontWeight: 700}}>{s}</span>
						</div>
					</Rise>
				))}
				<Pop delay={56}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 24, borderTop: `2px solid ${C.line}`}}>
						<span style={{fontSize: 46, color: C.white, fontWeight: 800}}>Actual</span>
						<span style={{fontSize: 84, color: C.orange, fontWeight: 900}}>37.2%</span>
					</div>
				</Pop>
			</Card>
		</Rise>
		<Caption delay={84} size={60}>
			Bayar ikut <Hi color={C.orange}>kerja sebenar.</Hi> ✅
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Bayar ikut kerja sebenar,<br /><Hi>bukan ikut rasa</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'real', dur: 105, Comp: Real, bg: 'bg-mud.png'},
	{id: 'why', dur: 90, Comp: Why},
	{id: 'weighted', dur: 135, Comp: Weighted, bg: 'photo-engineer-laptop-window.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-surveyor-crane-sunrise.jpg'},
];
export const SUBCON_FRAMES = totalFrames(SCENES);
export const ReelSubcon: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
