// Reel: "Lewat 1 hari = RM2,000 LAD (contoh)" — delay penalties grow by the day; see the slip early. Feature: S-Curve gap by month.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const RED = '#ff6b5b';

const Money: React.FC<{to: number; delay: number; dur?: number}> = ({to, delay, dur = 24}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + dur], [0, to], clamp);
	return <>RM{Math.round(v).toLocaleString('en-US')}</>;
};

const Big: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 200, color = RED}) => (
	<div style={{textAlign: 'center', fontSize: size, fontWeight: 900, color, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
		{children}
	</div>
);

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-surveyor-crane-sunrise.jpg" dur={dur} boost={1}>
		<Safe top gap={30}>
			<Caption size={76}>
				Projek lewat <Hi color={C.orange}>1 hari.</Hi>
			</Caption>
			<Pop delay={8}>
				<Big>
					<Money to={2000} delay={10} dur={20} />
				</Big>
			</Pop>
			<Caption delay={30} size={58}>
				denda LAD sehari 💸
			</Caption>
			<Caption delay={36} size={38}>
				Contoh kadar
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, number][] = [
	['1 hari', 2000],
	['7 hari', 14000],
	['30 hari', 60000],
];

const Grow: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-site-aerial-crane.jpg" dur={dur} boost={1} tint={0.7}>
		<Safe gap={30}>
			<Caption size={64}>
				Setiap hari lewat,<br />
				<Hi color={C.orange}>denda bertambah.</Hi>
			</Caption>
			<Rise delay={6}>
				<Card style={{padding: 40}}>
					{ROWS.map(([d, rm], i) => (
						<Rise key={d} delay={10 + i * 18}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
								<span style={{fontSize: 52, color: C.white, fontWeight: 800}}>{d}</span>
								<span style={{fontSize: i === 2 ? 92 : 64, color: i === 2 ? RED : C.orange, fontWeight: 900}}>
									<Money to={rm} delay={12 + i * 18} dur={18} />
								</span>
							</div>
						</Rise>
					))}
				</Card>
			</Rise>
			<Caption delay={70} size={38}>
				Contoh kiraan · RM2,000 sehari
			</Caption>
		</Safe>
	</PhotoBg>
);

const Late: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-excavator-notes.jpg" dur={dur} boost={1} pos="35% 50%">
		<Safe top gap={30}>
			<Caption size={66}>
				Masalahnya, kita perasan<br />
				<Hi color={C.orange}>bila dah dekat tarikh siap.</Hi>
			</Caption>
			<Caption delay={30} size={60}>
				Padahal lewat tu dah mula<br />
				<Hi color={RED}>berbulan-bulan lepas.</Hi> 😰
			</Caption>
		</Safe>
	</PhotoBg>
);

// Monthly gap (plan − actual) from the workbook's demo school project.
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];
const GAP = PLAN.map((p, i) => p - ACTUAL[i]);

const Gap: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const maxH = 300;
	const peak = GAP.indexOf(Math.max(...GAP));
	return (
		<Safe gap={32}>
			<Caption size={62}>
				S-Curve tunjuk <Hi>bila mula tergelincir.</Hi>
			</Caption>
			<Rise delay={4}>
				<Card style={{padding: 40}}>
					<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 20}}>JURANG PLAN vs ACTUAL · DATA PROJEK DEMO</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 18, height: maxH, borderBottom: `2px solid ${C.line}`}}>
						{GAP.map((g, i) => {
							const h = interpolate(frame, [10 + i * 4, 22 + i * 4], [0, (g / 13) * maxH], clamp);
							return <div key={i} style={{flex: 1, height: h, borderRadius: '10px 10px 0 0', background: i === peak ? RED : i === GAP.length - 1 ? C.orange : 'rgba(242,164,93,0.45)'}} />;
						})}
					</div>
					<Rise delay={60}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 26}}>
							<span style={{fontSize: 42, color: C.white, fontWeight: 700}}>Jurang paling besar · Sep</span>
							<span style={{fontSize: 54, color: RED, fontWeight: 900}}>−12.2%</span>
						</div>
					</Rise>
					<Rise delay={70}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 14}}>
							<span style={{fontSize: 42, color: C.white, fontWeight: 700}}>Hari ini</span>
							<span style={{fontSize: 54, color: C.orange, fontWeight: 900}}>−10.1%</span>
						</div>
					</Rise>
				</Card>
			</Rise>
			<Caption delay={88} size={56}>
				Nampak awal, <Hi color={C.orange}>sempat kejar.</Hi> 💪
			</Caption>
		</Safe>
	);
};

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Nampak lewat<br /><Hi>sebelum jadi denda</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'grow', dur: 105, Comp: Grow},
	{id: 'late', dur: 90, Comp: Late},
	{id: 'gap', dur: 135, Comp: Gap, bg: 'photo-v-tablet-dashboard-site.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-laptop-dashboard-window.jpg'},
];
export const DENDA_FRAMES = totalFrames(SCENES);
export const ReelDenda: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
