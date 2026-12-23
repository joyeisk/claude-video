// Reel: "Order 30 m³, guna 26 m³" — leftover concrete adds up (contoh). Feature: Materials vs Work Progress quantities.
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

const Hook: React.FC<{dur: number}> = () => (
	<Safe gap={26}>
		<Caption size={70}>
			Order konkrit <Hi color={C.orange}>30 m³.</Hi><br />Guna 26 m³.
		</Caption>
		<Pop delay={10}>
			<div style={{textAlign: 'center', fontSize: 230, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
				<Count to={4} delay={12} dur={14} /> m³
			</div>
		</Pop>
		<Caption delay={32} size={58}>
			lebih. Lori bawa balik. 🚛
		</Caption>
	</Safe>
);

const ROWS: [string, number][] = [
	['Sekali tuang', 1120],
	['10 kali tuang', 11200],
	['20 kali tuang', 22400],
];

const Grow: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={62}>
			4 m³ × RM280<br />
			<Hi color={C.orange}>setiap kali tuang.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				{ROWS.map(([d, rm], i) => (
					<Rise key={d} delay={10 + i * 18}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
							<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>{d}</span>
							<span style={{fontSize: i === 2 ? 86 : 62, color: i === 2 ? RED : C.orange, fontWeight: 900}}>
								<Money to={rm} delay={12 + i * 18} dur={18} />
							</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={72} size={38}>
			Contoh kiraan · RM280/m³
		</Caption>
	</Safe>
);

const Pocket: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-excavator-notes.jpg" dur={dur} boost={1} tint={0.72}>
		<Safe top gap={30}>
			<Caption size={64}>
				Slip DO masuk poket. 🧾
			</Caption>
			<Caption delay={24} size={60}>
				Tak ada siapa banding<br />
				<Hi color={C.orange}>bahan masuk</Hi> dengan<br />
				<Hi color={RED}>kerja yang siap.</Hi>
			</Caption>
		</Safe>
	</PhotoBg>
);

const REC: [string, string, string][] = [
	['Materials', 'Konkrit G30 masuk', '30 m³'],
	['Work Progress', 'Slab Aras 2 siap', '26 m³'],
];

const Compare: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={62}>
			Banding dalam<br />
			<Hi>satu workbook.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 38}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>CONTOH REKOD</div>
				{REC.map(([k, t, v], i) => (
					<Rise key={k} delay={14 + i * 14}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<div>
								<div style={{fontSize: 36, color: C.greenBright, fontWeight: 900}}>{k}</div>
								<div style={{fontSize: 42, color: C.white, fontWeight: 700}}>{t}</div>
							</div>
							<span style={{fontSize: 62, color: C.white, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
				<Pop delay={48}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 22, borderTop: `2px solid ${C.line}`}}>
						<span style={{fontSize: 46, color: C.white, fontWeight: 800}}>Beza</span>
						<span style={{fontSize: 80, color: RED, fontWeight: 900}}>4 m³</span>
					</div>
				</Pop>
			</Card>
		</Rise>
		<Caption delay={74} size={58}>
			Nampak lebih, <Hi color={C.orange}>order tepat esok.</Hi>
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Bahan masuk vs kerja siap,<br /><Hi>nampak bezanya</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook, bg: 'bg-structure.png'},
	{id: 'grow', dur: 105, Comp: Grow, bg: 'photo-v-site-aerial-crane.jpg'},
	{id: 'pocket', dur: 90, Comp: Pocket},
	{id: 'compare', dur: 135, Comp: Compare, bg: 'photo-laptop-scurve-desk.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-engineer-pointing-site.jpg'},
];
export const KONKRIT_FRAMES = totalFrames(SCENES);
export const ReelKonkrit: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
