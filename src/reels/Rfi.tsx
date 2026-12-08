// Reel: "RFI dah hantar tiga minggu lepas" — can you answer 3 questions in 10 seconds?
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, Pop, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const Sent: React.FC<{dur: number}> = () => (
	<Safe>
		<Rise>
			<Card style={{display: 'flex', alignItems: 'center', gap: 34}}>
				<div style={{fontSize: 110}}>📨</div>
				<div>
					<div style={{fontSize: 36, color: C.muted, fontWeight: 800}}>RFI-014 · Dihantar</div>
					<div style={{fontSize: 52, color: C.white, fontWeight: 900, marginTop: 8}}>Detail sambungan rasuk</div>
				</div>
			</Card>
		</Rise>
		<Pop delay={14}>
			<div style={{textAlign: 'center', color: C.orange, fontWeight: 900}}>
				<div style={{fontSize: 230, letterSpacing: -6, lineHeight: 1}}>
					<Count to={21} delay={16} dur={30} />
				</div>
				<div style={{fontSize: 66}}>hari tunggu jawapan</div>
			</div>
		</Pop>
		<Caption delay={46} size={70}>
			Status dia sekarang? 🤔
		</Caption>
	</Safe>
);

const QUESTIONS = ['Consultant dah jawab ke belum?', 'Siapa patut follow up?', 'Bila tarikh tutup?'];

const Questions: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const secs = Math.max(0, Math.ceil(interpolate(frame, [0, dur - 10], [10, 0], clamp)));
	const urgent = secs <= 3;
	return (
		<Safe gap={36}>
			<Rise>
				<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
					<div style={{fontSize: 56, color: C.muted, fontWeight: 800}}>Jawab dalam</div>
					<div
						style={{
							fontSize: 110,
							fontWeight: 900,
							color: urgent ? '#ff6b5b' : C.white,
							background: C.navyCard,
							border: `4px solid ${urgent ? '#ff6b5b' : C.line}`,
							borderRadius: 28,
							padding: '4px 34px',
							minWidth: 170,
							textAlign: 'center',
						}}
					>
						{secs}s
					</div>
				</div>
			</Rise>
			{QUESTIONS.map((q, i) => (
				<Rise key={q} delay={14 + i * 22}>
					<Card style={{padding: '34px 40px', display: 'flex', gap: 26, alignItems: 'center'}}>
						<div style={{fontSize: 64}}>❓</div>
						<div style={{fontSize: 52, fontWeight: 800, color: C.white, lineHeight: 1.15}}>{q}</div>
					</Card>
				</Rise>
			))}
		</Safe>
	);
};

const Stuck: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const swing = Math.sin(frame / 7) * 6;
	return (
		<Safe>
			<Caption size={70} color={C.muted}>
				Tak boleh jawab<br />dalam 10 saat?
			</Caption>
			<Pop delay={10}>
				<div style={{textAlign: 'center', fontSize: 200, transform: `rotate(${swing}deg)`, transformOrigin: 'top center'}}>
					🪝
				</div>
			</Pop>
			<Caption delay={18} size={100}>
				RFI tu tengah <Hi color={C.orange}>tergantung.</Hi>
			</Caption>
		</Safe>
	);
};

const ITEMS = [
	{id: 'RFI-012', t: 'Saiz bukaan tingkap', s: 'Ditutup', c: C.greenBright, d: '—'},
	{id: 'RFI-014', t: 'Sambungan rasuk', s: 'Terbuka', c: C.orange, d: '21 hari'},
	{id: 'NCR-007', t: 'Retak plaster Blok B', s: 'Terbuka', c: C.orange, d: '9 hari'},
];

const Tracker: React.FC<{dur: number}> = () => (
	<Safe gap={36}>
		<Caption size={70}>
			Semua item <Hi>nampak dalam satu sheet.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 34}}>
				<div style={{fontSize: 34, color: C.muted, fontWeight: 800, marginBottom: 14}}>QC / ACTION · RFI · NCR</div>
				{ITEMS.map((it, i) => (
					<Rise key={it.id} delay={14 + i * 10}>
						<div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '24px 6px', borderTop: `2px solid ${C.line}`}}>
							<div style={{flex: 1}}>
								<div style={{fontSize: 32, color: C.muted, fontWeight: 800}}>{it.id}</div>
								<div style={{fontSize: 42, color: C.white, fontWeight: 800}}>{it.t}</div>
							</div>
							<div style={{textAlign: 'right'}}>
								<div style={{fontSize: 36, color: it.c, fontWeight: 900}}>{it.s}</div>
								<div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>{it.d}</div>
							</div>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={50} size={58}>
			Status & umur setiap item —<br /><Hi color={C.orange}>terus nampak.</Hi>
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>RFI, NCR & serahan<br />takkan tercicir lagi</>} />;

const SCENES: Scene[] = [
	{id: 'sent', dur: 90, Comp: Sent, bg: 'bg-structure.png'},
	{id: 'questions', dur: 120, Comp: Questions, bg: 'bg-structure.png'},
	{id: 'stuck', dur: 75, Comp: Stuck, bg: 'bg-structure.png'},
	{id: 'tracker', dur: 120, Comp: Tracker, bg: 'bg-structure.png'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'bg-structure.png'},
];
export const RFI_FRAMES = totalFrames(SCENES);
export const ReelRfi: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
