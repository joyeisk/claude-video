// Reel: "Beza 2 orang je sehari" — a small daily manpower gap grows into real money. Feature: Manpower log by trade.
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

// Counts up like kit's Count, with thousands separators (RM7,800).
const Money: React.FC<{from?: number; to: number; delay: number; dur: number}> = ({from = 0, to, delay, dur}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return <>RM{Math.round(v).toLocaleString('en-US')}</>;
};

const RED = '#ff6b5b';

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-pointing-site.jpg" dur={dur} boost={1} pos="70% 50%">
		<Safe top>
			<Caption size={62}>Subcon claim lebih</Caption>
			<Pop delay={4}>
				<div style={{textAlign: 'center', color: C.orange, fontWeight: 900, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<div style={{fontSize: 240, letterSpacing: -8}}>2 orang</div>
					<div style={{fontSize: 64, marginTop: 10}}>sehari je.</div>
				</div>
			</Pop>
			<Caption delay={24} size={70}>
				Kecik je kan? 🤷
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, string][] = [
	['2 orang × RM150', 'sehari'],
	['× 26 hari kerja', 'sebulan'],
];

const Calc: React.FC<{dur: number}> = () => (
	<Safe gap={40}>
		<Caption size={66}>
			Jom kira sikit 🧮
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 48}}>
				{ROWS.map(([a, b], i) => (
					<Rise key={a} delay={12 + i * 14}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 52, fontWeight: 800, color: C.white, padding: '18px 0', borderBottom: `2px solid ${C.line}`}}>
							<span>{a}</span>
							<span style={{fontSize: 38, color: C.muted}}>{b}</span>
						</div>
					</Rise>
				))}
				<Pop delay={44}>
					<div style={{textAlign: 'center', marginTop: 30, color: C.orange, fontWeight: 900}}>
						<div style={{fontSize: 150, letterSpacing: -5, lineHeight: 1}}>
							<Money to={7800} delay={46} dur={28} />
						</div>
						<div style={{fontSize: 50}}>sebulan</div>
					</div>
				</Pop>
			</Card>
		</Rise>
		<Caption delay={70} size={40}>
			Contoh kiraan · kadar ikut site kau
		</Caption>
	</Safe>
);

const Grow: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-site-sunset-lights.jpg" dur={dur} boost={1}>
		<Safe top>
			<Caption size={64}>Projek 12 bulan…</Caption>
			<Pop delay={8}>
				<div style={{textAlign: 'center', fontSize: 190, fontWeight: 900, color: RED, letterSpacing: -6, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Money from={7800} to={93600} delay={10} dur={26} />
				</div>
			</Pop>
			<Caption delay={36} size={70}>
				Bayar untuk orang <Hi color={C.orange}>yang takde kat site.</Hi> 😰
			</Caption>
		</Safe>
	</PhotoBg>
);

const TRADES: [string, number, number][] = [
	['Bricklayer', 8, 7],
	['Tukang besi', 6, 5],
	['Am / general', 10, 10],
];

const Log: React.FC<{dur: number}> = () => (
	<Safe gap={36}>
		<Caption size={66}>
			Catat manpower <Hi>ikut trade</Hi>, tiap hari.
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 36}}>
				<div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, fontSize: 32, color: C.muted, fontWeight: 800, paddingBottom: 14}}>
					<span>MANPOWER · CONTOH</span>
					<span style={{textAlign: 'center'}}>Claim</span>
					<span style={{textAlign: 'center'}}>Site</span>
				</div>
				{TRADES.map(([t, claim, site], i) => (
					<Rise key={t} delay={14 + i * 10}>
						<div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, fontSize: 44, fontWeight: 800, color: C.white, padding: '22px 0', borderTop: `2px solid ${C.line}`}}>
							<span>{t}</span>
							<span style={{textAlign: 'center', color: C.muted}}>{claim}</span>
							<span style={{textAlign: 'center', color: claim === site ? C.greenBright : C.orange, fontWeight: 900}}>{site}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={56} size={62}>
			Claim tak sama?<br />
			<Hi color={C.orange}>Tunjuk rekod.</Hi> ✅
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Manpower, jentera & bahan<br />dalam satu Excel</>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'calc', dur: 120, Comp: Calc, bg: 'photo-materials-tablet.jpg'},
	{id: 'grow', dur: 90, Comp: Grow},
	{id: 'log', dur: 120, Comp: Log, bg: 'photo-engineer-laptop-window.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-tablet-dashboard-site.jpg'},
];
export const MANPOWER_FRAMES = totalFrames(SCENES);
export const ReelManpower: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
