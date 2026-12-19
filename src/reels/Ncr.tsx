// Reel: "1 NCR tak tutup = RM4,500 buat semula (contoh)" — rework cost grows the later it is found. Feature: QC / Action open items.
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

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-engineer-drawing-crane.jpg" dur={dur} boost={1}>
		<Safe top gap={30}>
			<Caption size={76}>
				1 NCR <Hi color={C.orange}>tak tutup.</Hi>
			</Caption>
			<Pop delay={8}>
				<div style={{textAlign: 'center', fontSize: 200, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Money to={4500} delay={10} dur={20} />
				</div>
			</Pop>
			<Caption delay={30} size={58}>
				kos pecah & buat semula 🔨
			</Caption>
			<Caption delay={36} size={38}>
				Contoh kos
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, number][] = [
	['Jumpa minggu ni', 4500],
	['Lepas tiles & siling', 9000],
	['Masa serahan', 18000],
];

const Grow: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={64}>
			Lagi lambat jumpa,<br />
			<Hi color={C.orange}>lagi mahal.</Hi> 😰
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				{ROWS.map(([d, rm], i) => (
					<Rise key={d} delay={10 + i * 18}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
							<span style={{fontSize: 46, color: C.white, fontWeight: 800}}>{d}</span>
							<span style={{fontSize: i === 2 ? 80 : 60, color: i === 2 ? RED : C.orange, fontWeight: 900}}>
								<Money to={rm} delay={12 + i * 18} dur={18} />
							</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={70} size={38}>
			Contoh kiraan · satu kerja yang sama
		</Caption>
	</Safe>
);

const Lost: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-meeting-drawings.jpg" dur={dur} boost={1}>
		<Safe top gap={30}>
			<Caption size={64}>
				NCR dilapor dalam group.<br />
				<Hi color={C.orange}>Tenggelam bawah 200 mesej.</Hi>
			</Caption>
			<Caption delay={30} size={60}>
				Semua ingat orang lain<br />
				<Hi color={RED}>dah follow up.</Hi> 🤷
			</Caption>
		</Safe>
	</PhotoBg>
);

const ITEMS: [string, string, string][] = [
	['RFI terbuka', '2', C.orange],
	['NCR / kecacatan', '2', RED],
	['Item serahan', '0', C.greenBright],
];

const List: React.FC<{dur: number}> = () => (
	<Safe gap={34}>
		<Caption size={64}>
			Satu senarai.<br />
			<Hi>Item terbuka<br />sentiasa nampak.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>QC / ACTION · DATA PROJEK DEMO</div>
				{ITEMS.map(([k, v, c], i) => (
					<Rise key={k} delay={16 + i * 12}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 4px', borderTop: `2px solid ${C.line}`}}>
							<span style={{fontSize: 46, color: C.white, fontWeight: 700}}>{k}</span>
							<span style={{fontSize: 72, color: c, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={70} size={60}>
			Tutup awal, <Hi color={C.orange}>kos kecil.</Hi> ✅
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Tutup NCR<br /><Hi>sebelum jadi mahal</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'grow', dur: 105, Comp: Grow, bg: 'bg-structure.png'},
	{id: 'lost', dur: 90, Comp: Lost},
	{id: 'list', dur: 135, Comp: List, bg: 'photo-engineer-redline-drawings.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-laptop-scurve-desk.jpg'},
];
export const NCR_FRAMES = totalFrames(SCENES);
export const ReelNcr: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
