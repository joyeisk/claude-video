// Reel: "10 orang tunggu rebar 3 jam" — idle crew cost grows (contoh); no record = can't backcharge. Feature: Daily Site Log + Materials.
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
	<PhotoBg src="photo-v-engineer-drawing-crane.jpg" dur={dur} boost={1}>
		<Safe top gap={26}>
			<Caption size={70}>
				<Hi color={C.orange}>10 orang</Hi> tunggu rebar<br />sampai. ⏳
			</Caption>
			<Pop delay={10}>
				<div style={{textAlign: 'center', fontSize: 220, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={3} delay={12} dur={14} /> jam
				</div>
			</Pop>
			<Caption delay={32} size={58}>
				Upah tetap jalan. 💸
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, number][] = [
	['Sekali', 600],
	['4 kali sebulan', 2400],
	['Setahun', 28800],
];

const Grow: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-site-sunset-lights.jpg" dur={dur} boost={1} tint={0.7}>
		<Safe gap={30}>
			<Caption size={58}>
				10 orang × 3 jam × RM20
			</Caption>
			<Rise delay={6}>
				<Card style={{padding: 40}}>
					{ROWS.map(([d, rm], i) => (
						<Rise key={d} delay={10 + i * 18}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
								<span style={{fontSize: 50, color: C.white, fontWeight: 800}}>{d}</span>
								<span style={{fontSize: i === 2 ? 88 : 62, color: i === 2 ? RED : C.orange, fontWeight: 900}}>
									<Money to={rm} delay={12 + i * 18} dur={18} />
								</span>
							</div>
						</Rise>
					))}
				</Card>
			</Rise>
			<Caption delay={72} size={38}>
				Contoh kiraan
			</Caption>
		</Safe>
	</PhotoBg>
);

const NoRecord: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-materials-tablet.jpg" dur={dur} boost={1} pos="75% 50%" tint={0.75}>
		<Safe top gap={30}>
			<Caption size={64}>
				Nak claim balik dari supplier?
			</Caption>
			<Caption delay={22} size={62}>
				“Mana rekod lori <Hi color={RED}>lambat?</Hi>”<br />
				<Hi color={C.orange}>Tak ada.</Hi> 🤷
			</Caption>
		</Safe>
	</PhotoBg>
);

const LOG: [string, string][] = [
	['Daily Site Log', 'Kerja tergendala: tunggu rebar, 3 jam'],
	['Manpower', '10 orang · trade besi'],
	['Materials', 'Rebar masuk pukul 11:00'],
];

const Log: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={64}>
			Rekod hari tu juga.<br />
			<Hi>Satu workbook.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 38}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>CONTOH REKOD</div>
				{LOG.map(([k, v], i) => (
					<Rise key={k} delay={14 + i * 12}>
						<div style={{padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<div style={{fontSize: 36, color: C.greenBright, fontWeight: 900}}>{k}</div>
							<div style={{fontSize: 44, color: C.white, fontWeight: 700}}>{v}</div>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={70} size={60}>
			Ada bukti, <Hi color={C.orange}>boleh claim.</Hi> ✅
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Rekod hari ni,<br /><Hi>bukti untuk esok</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'grow', dur: 105, Comp: Grow},
	{id: 'norec', dur: 90, Comp: NoRecord},
	{id: 'log', dur: 135, Comp: Log, bg: 'photo-engineer-laptop-window.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-laptop-dashboard-window.jpg'},
];
export const TUNGGU_FRAMES = totalFrames(SCENES);
export const ReelTunggu: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
