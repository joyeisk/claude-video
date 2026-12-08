// Reel: "Lambat 2% minggu ni, takde siapa risau" — small slips add up; compare with plan.
import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, Pop, PhotoBg, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const Week: React.FC<{label: string; from: number; to: number; tail: React.ReactNode; photo?: string}> = ({
	label,
	from,
	to,
	tail,
}) => (
	<Safe top>
		<Caption size={60}>
			{label}
		</Caption>
		<Pop delay={4}>
			<div style={{textAlign: 'center', fontSize: 260, fontWeight: 900, color: C.orange, letterSpacing: -8}}>
				<Count from={from} to={to} delay={6} dur={20} suffix="%" />
			</div>
		</Pop>
		<Caption delay={20} size={70}>
			{tail}
		</Caption>
	</Safe>
);

const Week1: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-site-aerial-crane.jpg" dur={dur} boost={1}>
		<Week label="Minggu ni progress lambat" from={0} to={-2} tail={<>Takde siapa risau. 🤷</>} />
	</PhotoBg>
);

const Week2: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-engineer-drawing-crane.jpg" dur={dur} boost={1} pos="30% 50%">
		<Week label="Minggu depan, lambat lagi" from={-2} to={-4} tail={<>Pun takde siapa risau. 😴</>} />
	</PhotoBg>
);

const Later: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const shake = frame > 30 && frame < 50 ? Math.sin(frame * 2.1) * 10 : 0;
	return (
		<PhotoBg src="photo-v-site-sunset-lights.jpg" dur={dur} boost={1}>
		<Safe top>
			<Caption size={64}>
				Dua bulan kemudian…
			</Caption>
			<div style={{transform: `translateX(${shake}px)`}}>
				<Pop delay={8}>
					<div style={{textAlign: 'center', fontSize: 280, fontWeight: 900, color: '#ff6b5b', letterSpacing: -8}}>
						<Count from={-4} to={-10.1} delay={10} dur={22} suffix="%" decimals={1} />
					</div>
				</Pop>
			</div>
			<Caption delay={36} size={74}>
				Baru perasan. <Hi color={C.orange}>Nak kejar dah payah.</Hi> 😰
			</Caption>
		</Safe>
		</PhotoBg>
	);
};

// Monthly demo data from the workbook (school project sample).
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];

const Curve: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const W = 860;
	const H = 620;
	const max = 50;
	const x = (i: number) => (i / (PLAN.length - 1)) * W;
	const y = (v: number) => H - (v / max) * H;
	const path = (arr: number[]) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
	const ease = {...clamp, easing: Easing.inOut(Easing.cubic)};
	const planP = interpolate(frame, [8, 45], [0, 1], ease);
	const actP = interpolate(frame, [25, 65], [0, 1], ease);
	const gapO = interpolate(frame, [66, 76], [0, 1], clamp);
	const last = PLAN.length - 1;
	return (
		<Safe gap={36}>
			<Caption size={62}>
				Yang bahaya bukan angka.<br />
				Yang bahaya bila <Hi>tak banding dengan plan.</Hi>
			</Caption>
			<Rise delay={4}>
				<Card style={{padding: 40}}>
					<svg width={W} height={H + 20} viewBox={`-10 -10 ${W + 20} ${H + 20}`} style={{overflow: 'visible'}}>
						{[0, 25, 50].map((g) => (
							<line key={g} x1={0} x2={W} y1={y(g)} y2={y(g)} stroke={C.line} strokeWidth={2} />
						))}
						<path d={path(PLAN)} fill="none" stroke={C.teal} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - planP} />
						<path d={path(ACTUAL)} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - actP} />
						<line x1={x(last)} x2={x(last)} y1={y(PLAN[last])} y2={y(ACTUAL[last])} stroke="#ff6b5b" strokeWidth={6} strokeDasharray="12 10" opacity={gapO} />
					</svg>
					<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 24, fontSize: 40, fontWeight: 800}}>
						<span style={{color: C.teal}}>Plan 47.3%</span>
						<span style={{color: C.orange}}>Actual 37.2%</span>
						<span style={{color: '#ff6b5b', opacity: gapO}}>−10.1%</span>
					</div>
				</Card>
			</Rise>
			<Caption delay={70} size={36}>
				S-Curve dari workbook · data projek demo
			</Caption>
		</Safe>
	);
};

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Nampak lambat <Hi>sebelum</Hi><br />bos tanya</>} />;

const SCENES: Scene[] = [
	{id: 'week1', dur: 75, Comp: Week1},
	{id: 'week2', dur: 75, Comp: Week2},
	{id: 'later', dur: 90, Comp: Later},
	{id: 'curve', dur: 165, Comp: Curve, bg: 'photo-laptop-scurve-desk.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-surveyor-crane-sunrise.jpg'},
];
export const LAMBAT_FRAMES = totalFrames(SCENES);
export const ReelLambat: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
