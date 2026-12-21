// Reel: "Overall 37%, nampak okay… Blok C baru 14%" — an average hides the block that is stuck. Feature: progress by location.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const RED = '#ff6b5b';

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-pointing-site.jpg" dur={dur} boost={1} pos="70% 50%">
		<Safe top gap={26}>
			<Caption size={64}>Progress keseluruhan projek:</Caption>
			<Pop delay={6}>
				<div style={{textAlign: 'center', fontSize: 240, fontWeight: 900, color: C.greenBright, letterSpacing: -8, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={37} delay={8} dur={20} suffix="%" />
				</div>
			</Pop>
			<Caption delay={32} size={66}>
				Nampak okay kan? 👍
			</Caption>
		</Safe>
	</PhotoBg>
);

const BLOCKS: [string, number, string][] = [
	['Blok A', 52, C.greenBright],
	['Blok B', 45, C.orange],
	['Blok C', 14, RED],
];

const Split: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	return (
		<Safe gap={30}>
			<Caption size={64}>
				Pecahkan <Hi color={C.orange}>ikut blok…</Hi>
			</Caption>
			<Rise delay={6}>
				<Card style={{padding: 40}}>
					{BLOCKS.map(([b, v, c], i) => {
						const d = 12 + i * 18;
						const w = interpolate(frame, [d, d + 20], [0, v], clamp);
						return (
							<div key={b} style={{padding: '18px 0', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
								<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
									<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>{b}</span>
									<span style={{fontSize: i === 2 ? 84 : 60, color: c, fontWeight: 900}}>{Math.round(w)}%</span>
								</div>
								<div style={{height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.1)', marginTop: 10}}>
									<div style={{height: 22, borderRadius: 11, width: `${w}%`, background: c}} />
								</div>
							</div>
						);
					})}
				</Card>
			</Rise>
			<Caption delay={74} size={66}>
				Blok C <Hi color={RED}>tersangkut.</Hi> 😱
			</Caption>
			<Caption delay={80} size={38}>
				Contoh data
			</Caption>
		</Safe>
	);
};

const Hidden: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-rain-mud-engineer.jpg" dur={dur} boost={1} tint={0.7}>
		<Safe top gap={30}>
			<Caption size={66}>
				Purata <Hi color={C.orange}>sorokkan</Hi><br />blok yang tersangkut.
			</Caption>
			<Caption delay={30} size={60}>
				Baru perasan bila<br />
				<Hi color={RED}>dah lewat 2 bulan.</Hi>
			</Caption>
		</Safe>
	</PhotoBg>
);

const LOCS = ['Site', 'Block A', 'Block B', 'Block C'];

const ByLocation: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const pick = Math.min(3, Math.floor(interpolate(frame, [20, 60], [0, 3.99], clamp)));
	return (
		<Safe gap={34}>
			<Caption size={64}>
				Tukar lokasi,<br />
				<Hi>dashboard berubah.</Hi>
			</Caption>
			<Rise delay={6}>
				<Card style={{padding: 40}}>
					<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 22}}>PROGRESS IKUT LOKASI</div>
					<div style={{display: 'flex', flexWrap: 'wrap', gap: 18}}>
						{LOCS.map((l, i) => (
							<div
								key={l}
								style={{
									fontSize: 42,
									fontWeight: 800,
									padding: '16px 28px',
									borderRadius: 999,
									color: i === pick ? C.navyDeep : C.white,
									background: i === pick ? C.greenBright : 'rgba(255,255,255,0.08)',
									border: `2px solid ${i === pick ? C.greenBright : C.line}`,
								}}
							>
								{l}
							</div>
						))}
					</div>
					<Rise delay={66}>
						<div style={{fontSize: 40, color: C.white, fontWeight: 700, marginTop: 30, lineHeight: 1.35}}>
							Baseline berwajaran untuk setiap lokasi.<br />
							<span style={{color: C.muted}}>Infra? Guna seksyen atau chainage.</span>
						</div>
					</Rise>
				</Card>
			</Rise>
			<Caption delay={84} size={60}>
				Tahu blok mana <Hi color={C.orange}>nak kejar.</Hi> 🎯
			</Caption>
		</Safe>
	);
};

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Nampak blok mana<br /><Hi>tersangkut, awal-awal</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'split', dur: 120, Comp: Split, bg: 'photo-v-site-aerial-crane.jpg'},
	{id: 'hidden', dur: 90, Comp: Hidden},
	{id: 'loc', dur: 120, Comp: ByLocation, bg: 'photo-v-tablet-dashboard-site.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-meeting-drawings.jpg'},
];
export const BLOK_FRAMES = totalFrames(SCENES);
export const ReelBlok: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
