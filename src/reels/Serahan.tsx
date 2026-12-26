// Reel: "Serahan bahan 14 hari tak berjawab" — site overhead grows while waiting (contoh). Feature: RFI · NCR · Serahan log, item terbuka sentiasa nampak.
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
	<PhotoBg src="photo-meeting-drawings.jpg" dur={dur} boost={1}>
		<Safe top gap={26}>
			<Caption size={68}>
				Serahan bahan dah hantar.<br /><Hi color={C.orange}>Consultant belum jawab:</Hi>
			</Caption>
			<Pop delay={10}>
				<div style={{textAlign: 'center', fontSize: 210, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={14} delay={12} dur={14} /> hari
				</div>
			</Pop>
			<Caption delay={32} size={58}>
				Kerja tak boleh mula. ⛔
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, number][] = [
	['Sehari', 1500],
	['Seminggu', 10500],
	['14 hari', 21000],
];

const Grow: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={60}>
			Kos site jalan terus:<br />
			<Hi color={C.orange}>staf, sewa, jentera.</Hi>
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
			Contoh kiraan · RM1,500/hari
		</Caption>
	</Safe>
);

const Lost: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-engineer-drawing-crane.jpg" dur={dur} boost={1} tint={0.72}>
		<Safe top gap={30}>
			<Caption size={62}>
				Bila tanya, consultant cakap:
			</Caption>
			<Caption delay={20} size={62}>
				“<Hi color={RED}>Tak terima pun.</Hi>”<br />
				Tarikh hantar? <Hi color={C.orange}>Tak ingat.</Hi> 🤷
			</Caption>
		</Safe>
	</PhotoBg>
);

const LOG: [string, string, string, string][] = [
	['SR-07', 'Jubin lantai', '14 hari', RED],
	['SR-08', 'Paip uPVC', '3 hari', C.orange],
	['RFI-12', 'Aras slab', 'Dijawab', C.greenBright],
];

const Log: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={56}>
			RFI · NCR · Serahan:<br />
			<Hi>item terbuka sentiasa nampak.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 38}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>CONTOH REKOD</div>
				{LOG.map(([id, item, st, col], i) => (
					<Rise key={id} delay={14 + i * 12}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<div>
								<div style={{fontSize: 34, color: C.greenBright, fontWeight: 900}}>{id}</div>
								<div style={{fontSize: 42, color: C.white, fontWeight: 700}}>{item}</div>
							</div>
							<span style={{fontSize: 52, color: col, fontWeight: 900}}>{st}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={64} size={56}>
			Ada tarikh hantar.<br /><Hi color={C.orange}>Follow up ikut bukti.</Hi>
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Tahu apa tertunggak,<br /><Hi>sebelum jadi kos</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'grow', dur: 105, Comp: Grow, bg: 'photo-rain-mud-engineer.jpg'},
	{id: 'lost', dur: 90, Comp: Lost},
	{id: 'log', dur: 135, Comp: Log, bg: 'photo-laptop-scurve-desk.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-tablet-dashboard-site.jpg'},
];
export const SERAHAN_FRAMES = totalFrames(SCENES);
export const ReelSerahan: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
