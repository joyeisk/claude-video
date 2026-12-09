import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {FONT} from './theme';

// 30 s "Meeting Stress" ad. Copy is the client's script, word for word.
// Product numbers come from the demo project on the landing page.
export const MS_FRAMES = 900;

const K = {
	navy: '#0B1A3A',
	deep: '#06112A',
	card: '#12244A',
	yellow: '#F5B800',
	white: '#FFFFFF',
	muted: '#A9B7CC',
	green: '#11914A',
	greenBright: '#22C55E',
	teal: '#38BDF8',
	orange: '#F2A45D',
	paper: '#F4F1EA',
	line: 'rgba(255,255,255,0.12)',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useSpring = (delay = 0, damping = 15) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping}});
};

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({
	delay = 0,
	children,
	style,
	dist = 50,
}) => {
	const p = useSpring(delay);
	return <div style={{opacity: p, transform: `translateY(${(1 - p) * dist}px)`, ...style}}>{children}</div>;
};

const Y: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: K.yellow}}>{children}</span>;

// Headline block that always sits in the Reels-safe band (top 270px kept clear).
const Headline: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 290}) => (
	<div
		style={{
			position: 'absolute',
			top,
			left: 70,
			right: 70,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: 18,
			textAlign: 'center',
			color: K.white,
			fontWeight: 900,
			letterSpacing: -1.5,
			lineHeight: 1.08,
			textShadow: '0 6px 30px rgba(0,0,0,0.55)',
		}}
	>
		{children}
	</div>
);

const Fade: React.FC<{dur: number; inF?: number; outF?: number; children: React.ReactNode}> = ({
	dur,
	inF = 6,
	outF = 6,
	children,
}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, inF, dur - outF, dur], [0, 1, 1, 0], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

// ---------------------------------------------------------------- props
const Paper: React.FC<{x: number; y: number; w: number; h: number; r: number; lines?: number; table?: boolean; tint?: string}> = ({
	x,
	y,
	w,
	h,
	r,
	lines = 8,
	table,
	tint = K.paper,
}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			width: w,
			height: h,
			background: tint,
			transform: `rotate(${r}deg)`,
			boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
			padding: 26,
			display: 'flex',
			flexDirection: 'column',
			gap: table ? 0 : 16,
		}}
	>
		{table
			? Array.from({length: lines}).map((_, i) => (
					<div key={i} style={{display: 'flex', borderBottom: '2px solid #c9c4b8', height: (h - 52) / lines}}>
						{[0.35, 0.2, 0.2, 0.25].map((p, j) => (
							<div key={j} style={{flex: p, borderRight: j < 3 ? '2px solid #c9c4b8' : undefined}} />
						))}
					</div>
				))
			: Array.from({length: lines}).map((_, i) => (
					<div key={i} style={{height: 10, width: `${60 + ((i * 37) % 40)}%`, background: '#bdb7aa', borderRadius: 5}} />
				))}
	</div>
);

const Blueprint: React.FC<{x: number; y: number; w: number; h: number; r: number}> = ({x, y, w, h, r}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			width: w,
			height: h,
			transform: `rotate(${r}deg)`,
			background: '#2B5C9E',
			boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
			backgroundImage:
				'linear-gradient(rgba(255,255,255,0.18) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.18) 2px, transparent 2px)',
			backgroundSize: '60px 60px',
		}}
	>
		<svg width={w} height={h} style={{position: 'absolute'}}>
			<rect x={w * 0.15} y={h * 0.2} width={w * 0.5} height={h * 0.45} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />
			<rect x={w * 0.65} y={h * 0.2} width={w * 0.2} height={h * 0.25} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />
			<line x1={w * 0.15} y1={h * 0.8} x2={w * 0.85} y2={h * 0.8} stroke="#fff" strokeWidth={3} opacity={0.7} />
		</svg>
	</div>
);

const Helmet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`}}>
		<div
			style={{
				width: 250,
				height: 250,
				borderRadius: '50%',
				background: 'radial-gradient(circle at 35% 30%, #FFE27A, #F5B800 45%, #B98500)',
				boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
			}}
		/>
		<div style={{position: 'absolute', left: 112, top: 10, width: 26, height: 230, borderRadius: 13, background: 'rgba(0,0,0,0.12)'}} />
	</div>
);

const Mug: React.FC<{x: number; y: number}> = ({x, y}) => (
	<div style={{position: 'absolute', left: x, top: y}}>
		<div style={{width: 150, height: 150, borderRadius: '50%', background: '#e9e9e9', boxShadow: '0 12px 26px rgba(0,0,0,0.5)'}} />
		<div style={{position: 'absolute', left: 18, top: 18, width: 114, height: 114, borderRadius: '50%', background: '#4a2c17'}} />
		<div style={{position: 'absolute', left: 140, top: 55, width: 50, height: 40, borderRadius: 20, border: '12px solid #e9e9e9'}} />
	</div>
);

const Sticky: React.FC<{x: number; y: number; r: number; text: string; delay?: number}> = ({x, y, r, text, delay = 0}) => {
	const p = useSpring(delay, 11);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: 230,
				height: 200,
				background: '#FFE066',
				transform: `rotate(${r}deg) scale(${p})`,
				boxShadow: '0 10px 22px rgba(0,0,0,0.4)',
				padding: 22,
				fontSize: 40,
				fontWeight: 800,
				color: '#3a3000',
				lineHeight: 1.1,
				fontFamily: FONT,
				whiteSpace: 'pre-line',
			}}
		>
			{text}
		</div>
	);
};

const Grid: React.FC<{rows?: number; cols?: number; red?: number[]}> = ({rows = 9, cols = 6, red = []}) => (
	<div style={{display: 'grid', gridTemplateColumns: `60px repeat(${cols}, 1fr)`, width: '100%', height: '100%'}}>
		{Array.from({length: rows * (cols + 1)}).map((_, i) => {
			const c = i % (cols + 1);
			const r = Math.floor(i / (cols + 1));
			const hdr = r === 0 || c === 0;
			return (
				<div
					key={i}
					style={{
						border: '1px solid #d7dde5',
						background: hdr ? '#eef1f5' : red.indexOf(i) >= 0 ? '#FDE2E2' : '#fff',
						display: 'flex',
						alignItems: 'center',
						padding: '0 8px',
					}}
				>
					{!hdr && c < 3 ? <div style={{height: 8, width: `${40 + ((i * 29) % 50)}%`, background: '#c8d0da', borderRadius: 4}} /> : null}
				</div>
			);
		})}
	</div>
);

// ---------------------------------------------------------------- 1. Desk (0–4s)
const Desk: React.FC = () => {
	const f = useCurrentFrame();
	const push = interpolate(f, [0, 120], [1.0, 1.1]);
	const buzz = (t: number) => (f > t && f < t + 10 ? Math.sin(f * 3) * 6 : 0);
	const shake = buzz(30) + buzz(70);
	const badge = Math.min(47, 12 + Math.floor(Math.max(0, f - 30) / 2));
	return (
		<AbsoluteFill style={{background: '#1B2433'}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 72%'}}>
				{/* desk surface */}
				<AbsoluteFill
					style={{
						background:
							'radial-gradient(ellipse at 30% 55%, #3a4458 0%, #232c3c 55%, #141a25 100%)',
					}}
				/>
				<Blueprint x={-120} y={760} w={760} h={520} r={-8} />
				<Paper x={560} y={700} w={420} h={560} r={9} lines={10} table />
				<Paper x={80} y={1150} w={400} h={520} r={-14} lines={9} />
				<Paper x={620} y={1220} w={380} h={480} r={6} lines={8} table tint="#FFFDF7" />
				{/* laptop (flat lay) */}
				<div style={{position: 'absolute', left: 230, top: 1000, width: 620, transform: 'rotate(-3deg)'}}>
					<div style={{height: 380, background: '#0d0f14', borderRadius: '18px 18px 0 0', padding: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
						<div style={{width: '100%', height: '100%', background: '#fff', overflow: 'hidden'}}>
							<div style={{height: 26, background: '#1f6f43'}} />
							<div style={{height: 'calc(100% - 26px)'}}>
								<Grid rows={10} cols={6} red={[16, 31, 45]} />
							</div>
						</div>
					</div>
					<div style={{height: 300, background: 'linear-gradient(#9aa1ab, #7d848e)', borderRadius: '0 0 22px 22px', padding: 24}}>
						<div style={{width: '100%', height: 170, background: 'repeating-linear-gradient(90deg,#6b717a 0 40px,#848a93 40px 46px)', borderRadius: 8}} />
					</div>
				</div>
				{/* phone buzzing */}
				<div
					style={{
						position: 'absolute',
						left: 730,
						top: 1480,
						width: 230,
						height: 440,
						borderRadius: 36,
						background: '#0b0b0d',
						border: '6px solid #2a2d33',
						transform: `rotate(${12 + shake * 0.4}deg) translateX(${shake}px)`,
						boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
						padding: 14,
					}}
				>
					<div style={{width: '100%', height: '100%', borderRadius: 26, background: '#15202b', padding: 12, display: 'flex', flexDirection: 'column', gap: 10}}>
						{[0, 1, 2].map((i) => (
							<div key={i} style={{opacity: f > 30 + i * 20 ? 1 : 0, height: 54, borderRadius: 12, background: '#22313f', display: 'flex', alignItems: 'center', gap: 8, padding: 8}}>
								<div style={{width: 26, height: 26, borderRadius: 13, background: K.greenBright}} />
								<div style={{flex: 1, height: 8, borderRadius: 4, background: '#55677a'}} />
							</div>
						))}
					</div>
					<div style={{position: 'absolute', right: -16, top: -16, minWidth: 64, height: 64, borderRadius: 32, background: '#E5484D', color: '#fff', fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 10px'}}>
						{badge}
					</div>
				</div>
				<Helmet x={-60} y={1500} />
				<Mug x={470} y={1680} />
				<Sticky x={20} y={940} r={-6} text={'MEETING\n9:00 AM'} delay={8} />
			</AbsoluteFill>
			{/* top shade so headline reads */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.96) 0%, rgba(6,17,42,0.85) 33%, rgba(6,17,42,0.1) 55%, rgba(6,17,42,0) 100%)'}} />
			<Headline>
				<Rise delay={6}>
					<div style={{fontSize: 78}}>Esok progress meeting,</div>
				</Rise>
				<Rise delay={40}>
					<div style={{fontSize: 78}}>tapi report masih</div>
					<div style={{fontSize: 120, marginTop: 6}}>
						<Y>tak siap?</Y>
					</div>
				</Rise>
				<Rise delay={46}>
					<div style={{width: interpolate(f, [50, 75], [0, 420], clamp), height: 10, background: K.yellow, borderRadius: 5, margin: '0 auto'}} />
				</Rise>
			</Headline>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2. Chaos (4–9s), three fast cuts
const XL_FILES = [
	{name: 'Progress_Blok_A.xlsx', pct: '35%'},
	{name: 'Progress_v3_final.xlsx', pct: '38%'},
	{name: 'Progress_v3_FINAL2.xlsx', pct: '41%'},
];

const ExcelCut: React.FC = () => {
	const f = useCurrentFrame();
	const front = Math.floor(f / 11) % 3;
	return (
		<AbsoluteFill style={{background: '#101826'}}>
			{XL_FILES.map((x, i) => {
				const order = (i - front + 3) % 3; // 0 = front
				return (
					<div
						key={x.name}
						style={{
							position: 'absolute',
							left: 90 + order * 40,
							top: 760 - order * 70,
							width: 860,
							height: 760,
							background: '#fff',
							borderRadius: 14,
							overflow: 'hidden',
							zIndex: 3 - order,
							boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
							filter: order ? 'brightness(0.7)' : undefined,
						}}
					>
						<div style={{height: 70, background: '#1f6f43', color: '#fff', fontSize: 30, fontWeight: 700, display: 'flex', alignItems: 'center', padding: '0 24px'}}>
							{x.name}
						</div>
						<div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '16px 24px', fontSize: 34, fontWeight: 800, color: '#223'}}>
							Progress keseluruhan:
							<span style={{background: '#FDE2E2', padding: '4px 16px', borderRadius: 8, color: '#b42318'}}>{x.pct}</span>
						</div>
						<div style={{height: 600}}>
							<Grid rows={12} cols={5} red={[9 + i * 6, 22, 40 - i * 4]} />
						</div>
					</div>
				);
			})}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.97) 0%, rgba(6,17,42,0.9) 30%, rgba(6,17,42,0) 42%)'}} />
			<Headline>
				<Rise dist={30}>
					<div style={{fontSize: 96}}>
						Progress dekat <Y>Excel.</Y>
					</div>
				</Rise>
			</Headline>
		</AbsoluteFill>
	);
};

const PhoneCut: React.FC = () => {
	const f = useCurrentFrame();
	const scroll = interpolate(f, [0, 50], [0, -900], {...clamp, easing: Easing.inOut(Easing.quad)});
	const photos = ['site-frame.png', 'site-earthworks.png'];
	return (
		<AbsoluteFill style={{background: '#0e1520', alignItems: 'center'}}>
			<div
				style={{
					position: 'absolute',
					top: 640,
					width: 700,
					height: 1400,
					borderRadius: 80,
					background: '#000',
					border: '10px solid #2a2d33',
					overflow: 'hidden',
					boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
				}}
			>
				<div style={{height: 120, background: '#1f2c34', display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px', zIndex: 2, position: 'relative'}}>
					<div style={{width: 70, height: 70, borderRadius: 35, background: K.yellow, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40}}>🏗️</div>
					<div style={{color: '#fff', fontSize: 34, fontWeight: 700}}>
						Site Team
						<div style={{fontSize: 24, color: '#8fa1ad', fontWeight: 500}}>24 ahli · 186 media</div>
					</div>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, transform: `translateY(${scroll}px)`}}>
					{Array.from({length: 36}).map((_, i) => (
						<div key={i} style={{height: 226, overflow: 'hidden', background: '#223'}}>
							<Img
								src={staticFile(photos[i % 2])}
								style={{
									width: '100%',
									height: '100%',
									objectFit: 'cover',
									objectPosition: `${(i * 37) % 100}% ${(i * 53) % 100}%`,
									transform: `scale(${1.6 + (i % 3) * 0.5})`,
									filter: `brightness(${0.75 + (i % 4) * 0.08}) saturate(0.85)`,
								}}
							/>
						</div>
					))}
				</div>
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.97) 0%, rgba(6,17,42,0.9) 28%, rgba(6,17,42,0) 40%)'}} />
			<Headline>
				<Rise dist={30}>
					<div style={{fontSize: 96}}>
						Gambar dalam <Y>WhatsApp.</Y>
					</div>
				</Rise>
			</Headline>
		</AbsoluteFill>
	);
};

const PaperCut: React.FC = () => {
	const f = useCurrentFrame();
	const fly = (i: number) => spring({frame: f - i * 3, fps: 30, config: {damping: 13}});
	const items = [
		{x: 60, y: 760, r: -12, t: false},
		{x: 480, y: 700, r: 10, t: true},
		{x: 200, y: 1100, r: 5, t: true},
		{x: 560, y: 1180, r: -9, t: false},
	];
	return (
		<AbsoluteFill style={{background: '#1B2433'}}>
			{items.map((it, i) => {
				const p = fly(i);
				return (
					<div key={i} style={{opacity: p, transform: `translate(${(1 - p) * (i % 2 ? 600 : -600)}px, ${(1 - p) * 200}px)`}}>
						<Paper x={it.x} y={it.y} w={440} h={560} r={it.r} table={it.t} lines={it.t ? 9 : 10} />
					</div>
				);
			})}
			<Sticky x={120} y={1000} r={-8} text={'Pekerja\nhari ni?'} delay={10} />
			<Sticky x={700} y={960} r={7} text={'Bahan\nmasuk?'} delay={16} />
			<Sticky x={420} y={1420} r={-3} text={'RFI\nno. berapa?'} delay={22} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.97) 0%, rgba(6,17,42,0.9) 28%, rgba(6,17,42,0) 40%)'}} />
			<Headline>
				<Rise dist={30}>
					<div style={{fontSize: 88}}>
						Rekod kerja pula <Y>bersepah.</Y>
					</div>
				</Rise>
			</Headline>
		</AbsoluteFill>
	);
};

const Flash: React.FC = () => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 3], [0.8, 0], clamp)}} />;
};

const Chaos: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={50}>
			<ExcelCut />
		</Sequence>
		<Sequence from={50} durationInFrames={50}>
			<PhoneCut />
			<Flash />
		</Sequence>
		<Sequence from={100} durationInFrames={50}>
			<PaperCut />
			<Flash />
		</Sequence>
	</AbsoluteFill>
);

// ---------------------------------------------------------------- 3. Clock (9–13s)
const DAYS = ['ISNIN', 'SELASA', 'RABU', 'KHAMIS', 'JUMAAT', 'SABTU'];
const Clock: React.FC = () => {
	const f = useCurrentFrame();
	const speed = interpolate(f, [0, 100], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
	const minute = f * 6 + speed * f * 40;
	const hour = minute / 12;
	const day = DAYS[Math.min(DAYS.length - 1, Math.floor(minute / 720))];
	const dim = interpolate(f, [100, 120], [0, 0.85], clamp);
	const R = 300;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #1d2a44 0%, #0a1224 70%)'}}>
			<div style={{position: 'absolute', left: 540 - R, top: 1080 - R, width: R * 2, height: R * 2}}>
				<svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`}>
					<circle r={R - 6} fill="#F7F5F0" stroke="#0B1A3A" strokeWidth={16} />
					{Array.from({length: 60}).map((_, i) => {
						const a = (i / 60) * Math.PI * 2;
						const big = i % 5 === 0;
						return (
							<line
								key={i}
								x1={Math.sin(a) * (R - 30)}
								y1={-Math.cos(a) * (R - 30)}
								x2={Math.sin(a) * (R - (big ? 70 : 45))}
								y2={-Math.cos(a) * (R - (big ? 70 : 45))}
								stroke="#0B1A3A"
								strokeWidth={big ? 8 : 3}
							/>
						);
					})}
					<line x1={0} y1={0} x2={0} y2={-150} stroke="#0B1A3A" strokeWidth={16} strokeLinecap="round" transform={`rotate(${hour + 330})`} />
					<line x1={0} y1={30} x2={0} y2={-230} stroke="#0B1A3A" strokeWidth={10} strokeLinecap="round" transform={`rotate(${minute + 240})`} />
					<line x1={0} y1={40} x2={0} y2={-250} stroke="#E5484D" strokeWidth={4} transform={`rotate(${f * 24})`} />
					<circle r={16} fill="#E5484D" />
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, top: R + 110, textAlign: 'center', color: K.yellow, fontSize: 44, fontWeight: 900, letterSpacing: 6}}>{day}</div>
			</div>
			<AbsoluteFill style={{background: '#000', opacity: dim}} />
			<Headline>
				<Rise delay={2}>
					<div style={{fontSize: 66}}>
						Berapa banyak masa habis
						<br />
						setiap minggu
					</div>
				</Rise>
				<Rise delay={36}>
					<div style={{fontSize: 66}}>
						semata-mata nak
						<br />
						<Y>kumpulkan data?</Y>
					</div>
				</Rise>
			</Headline>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4. Solution (13–23s)
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3, 57.4, 64.2, 73.2, 80.9, 88.9, 95.0, 98.5, 100];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];
const TABS = ['Dashboard', 'Work Progress', 'S-Curve', 'Daily Site Log', 'Photo Report'];

const Num: React.FC<{to: number; at: number}> = ({to, at}) => {
	const f = useCurrentFrame();
	const v = interpolate(f, [at, at + 30], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return <>{v.toFixed(1).replace('-', '−')}%</>;
};

const ViewDashboard: React.FC = () => {
	const f = useCurrentFrame();
	const bar = (to: number, at: number) => interpolate(f, [at, at + 30], [0, to], clamp);
	const tile = (label: string, v: number, col: string, at: number) => (
		<div style={{flex: 1, background: '#F3F6FA', borderRadius: 14, padding: '16px 18px', borderTop: `8px solid ${col}`}}>
			<div style={{fontSize: 20, fontWeight: 800, color: '#5b6b80', letterSpacing: 1}}>{label}</div>
			<div style={{fontSize: 54, fontWeight: 900, color: col}}>
				<Num to={v} at={at} />
			</div>
		</div>
	);
	return (
		<div style={{padding: 26, display: 'flex', flexDirection: 'column', gap: 18, height: '100%'}}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				<div style={{fontSize: 28, fontWeight: 900, color: K.navy}}>
					DASHBOARD
					<span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600, marginLeft: 12}}>Projek demo · Sekolah</span>
				</div>
				<div style={{fontSize: 18, fontWeight: 800, color: K.green, background: '#E3F5EA', padding: '6px 14px', borderRadius: 999}}>Plan vs Actual</div>
			</div>
			<div style={{display: 'flex', gap: 14}}>
				{tile('PLAN', 47.3, '#2563EB', 4)}
				{tile('ACTUAL', 37.2, K.green, 10)}
				{tile('LEWAT', -10.1, '#D97706', 18)}
			</div>
			{[
				['Plan', 47.3, '#2563EB'],
				['Actual', 37.2, K.green],
			].map(([l, v, c], i) => (
				<div key={l as string} style={{display: 'flex', alignItems: 'center', gap: 14}}>
					<div style={{width: 80, fontSize: 20, fontWeight: 700, color: '#5b6b80'}}>{l}</div>
					<div style={{flex: 1, height: 22, background: '#E6EBF2', borderRadius: 11}}>
						<div style={{width: `${bar(v as number, 12 + i * 6)}%`, height: '100%', background: c as string, borderRadius: 11}} />
					</div>
				</div>
			))}
			<div style={{display: 'flex', gap: 12}}>
				{[
					['RFI', '2'],
					['NCR / Kecacatan', '2'],
					['Serahan', '0'],
				].map(([l, v]) => (
					<div key={l} style={{flex: 1, background: '#F3F6FA', borderRadius: 12, padding: '10px 14px', fontSize: 18, fontWeight: 700, color: '#5b6b80'}}>
						{l}
						<div style={{fontSize: 34, fontWeight: 900, color: K.navy}}>{v}</div>
					</div>
				))}
			</div>
		</div>
	);
};

const ViewSCurve: React.FC = () => {
	const f = useCurrentFrame();
	const W = 780;
	const H = 330;
	const x = (i: number) => (i / (PLAN.length - 1)) * W;
	const y = (v: number) => H - (v / 100) * H;
	const path = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
	const p1 = interpolate(f, [2, 35], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const p2 = interpolate(f, [18, 55], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const tag = interpolate(f, [55, 62], [0, 1], clamp);
	return (
		<div style={{padding: 26, height: '100%'}}>
			<div style={{fontSize: 28, fontWeight: 900, color: K.navy, marginBottom: 14}}>
				S-CURVE <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>Plan (Baseline) vs Actual (Work Progress)</span>
			</div>
			<svg width={W + 40} height={H + 50} viewBox={`-20 -10 ${W + 40} ${H + 50}`}>
				{[0, 25, 50, 75, 100].map((g) => (
					<line key={g} x1={0} x2={W} y1={y(g)} y2={y(g)} stroke="#E1E6EE" strokeWidth={2} />
				))}
				<path d={path(PLAN)} fill="none" stroke="#2563EB" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} />
				<path d={path(ACTUAL)} fill="none" stroke={K.green} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />
				<line x1={x(9)} x2={x(9)} y1={y(47.3)} y2={y(37.2)} stroke="#D97706" strokeWidth={3} strokeDasharray="8 6" opacity={tag} />
				<circle cx={x(9)} cy={y(37.2)} r={9} fill={K.green} opacity={tag} />
				<text x={x(9) + 16} y={y(42)} fontSize={22} fontWeight={800} fill="#D97706" opacity={tag} fontFamily={FONT}>
					Hari ini · 22 Okt · −10.1%
				</text>
				<text x={0} y={H + 34} fontSize={18} fill="#6b7a90" fontFamily={FONT}>Jan 2026</text>
				<text x={W} y={H + 34} fontSize={18} fill="#6b7a90" textAnchor="end" fontFamily={FONT}>Jun 2027</text>
			</svg>
		</div>
	);
};

const ViewDailyLog: React.FC = () => {
	const f = useCurrentFrame();
	const cols = ['Tarikh', 'Cuaca', 'Aktiviti', 'Isu'];
	return (
		<div style={{padding: 26, height: '100%'}}>
			<div style={{fontSize: 28, fontWeight: 900, color: K.navy, marginBottom: 14}}>
				DAILY SITE LOG <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>Cuaca, aktiviti, isu harian</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: '0.8fr 0.7fr 1.6fr 1fr', border: '2px solid #D7DEE8'}}>
				{cols.map((c) => (
					<div key={c} style={{background: K.navy, color: '#fff', fontSize: 20, fontWeight: 800, padding: '10px 12px'}}>{c}</div>
				))}
				{Array.from({length: 24}).map((_, i) => {
					const row = Math.floor(i / 4);
					const w = interpolate(f, [row * 5, row * 5 + 8], [0, 1], clamp);
					return (
						<div key={i} style={{borderTop: '2px solid #E3E8EF', padding: '13px 12px', background: row % 2 ? '#F7F9FC' : '#fff'}}>
							<div style={{height: 10, width: `${w * (45 + ((i * 31) % 45))}%`, background: '#B9C4D3', borderRadius: 5}} />
						</div>
					);
				})}
			</div>
		</div>
	);
};

const ViewPhoto: React.FC = () => {
	const f = useCurrentFrame();
	const crops = [
		['site-frame.png', '30% 40%'],
		['site-earthworks.png', '50% 60%'],
		['site-frame.png', '80% 30%'],
		['site-earthworks.png', '20% 30%'],
	];
	return (
		<div style={{padding: 26, height: '100%'}}>
			<div style={{fontSize: 28, fontWeight: 900, color: K.navy, marginBottom: 14}}>
				PHOTO REPORT <span style={{fontSize: 18, color: '#6b7a90', fontWeight: 600}}>4 panel · sedia cetak</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
				{crops.map(([src, pos], i) => {
					const p = spring({frame: f - i * 4, fps: 30, config: {damping: 14}});
					return (
						<div key={i} style={{border: '2px solid #D7DEE8', borderRadius: 8, overflow: 'hidden', opacity: p, transform: `scale(${0.9 + p * 0.1})`}}>
							<Img src={staticFile(src)} style={{width: '100%', height: 118, objectFit: 'cover', objectPosition: pos}} />
							<div style={{fontSize: 16, fontWeight: 700, color: '#4a5a70', padding: '6px 10px'}}>
								{i === 0 ? 'PH-0001 · GF · East · Setting out' : `PH-000${i + 1}`}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

const VIEWS = [
	{from: 60, dur: 75, tab: 0, C: ViewDashboard},
	{from: 135, dur: 75, tab: 2, C: ViewSCurve},
	{from: 210, dur: 45, tab: 3, C: ViewDailyLog},
	{from: 255, dur: 45, tab: 4, C: ViewPhoto},
];

const Wipe: React.FC = () => {
	const f = useCurrentFrame();
	const bars = [K.green, K.yellow, K.navy, K.paper];
	return (
		<AbsoluteFill style={{flexDirection: 'row'}}>
			{bars.map((c, i) => {
				const up = interpolate(f, [i * 2, i * 2 + 10], [100, 0], {...clamp, easing: Easing.out(Easing.cubic)});
				const out = interpolate(f, [16 + i * 2, 26 + i * 2], [0, -100], {...clamp, easing: Easing.in(Easing.cubic)});
				return <div key={c} style={{flex: 1, background: c, transform: `translateY(${up + out}%)`}} />;
			})}
		</AbsoluteFill>
	);
};

const Solution: React.FC = () => {
	const f = useCurrentFrame();
	const logoIn = useSpring(18, 13);
	const logoUp = interpolate(f, [52, 70], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const laptopIn = useSpring(56, 16);
	const active = VIEWS.filter((v) => f >= v.from).pop();
	const head2 = f >= 135;
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #17305f 0%, ${K.deep} 72%)`}}>
			{/* logo: big centre, then shrinks to the top */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: interpolate(logoUp, [0, 1], [760, 290]),
					display: 'flex',
					justifyContent: 'center',
					opacity: logoIn * interpolate(f, [130, 140], [1, 0], clamp),
					transform: `scale(${interpolate(logoUp, [0, 1], [1, 0.62]) * (0.8 + 0.2 * logoIn)})`,
				}}
			>
				<Img src={staticFile('logo-white.png')} style={{width: 860}} />
			</div>
			{/* headlines */}
			<div style={{position: 'absolute', top: interpolate(logoUp, [0, 1], [1080, 535]), left: 60, right: 60, textAlign: 'center', color: K.white, fontWeight: 900, opacity: interpolate(f, [24, 32, 128, 136], [0, 1, 1, 0], clamp)}}>
				<div style={{fontSize: 64, lineHeight: 1.1}}>
					Dengan <Y>NAAIL Site Control</Y>
					<br />
					<Y>Advanced,</Y>
				</div>
			</div>
			{head2 && (
				<Headline top={280}>
					<Rise delay={137} dist={30}>
						<div style={{fontSize: 60, lineHeight: 1.12}}>
							urus progress, rekod kerja
							<br />
							dan monitoring projek
						</div>
					</Rise>
					<Rise delay={150} dist={30}>
						<div style={{fontSize: 74}}>
							dalam <Y>satu workbook Excel.</Y>
						</div>
					</Rise>
				</Headline>
			)}
			{/* laptop with workbook views */}
			<div
				style={{
					position: 'absolute',
					left: 50,
					right: 50,
					top: interpolate(f, [130, 150], [770, 740], clamp),
					opacity: laptopIn,
					transform: `translateY(${(1 - laptopIn) * 300}px) scale(${interpolate(f, [60, 300], [1, 1.03], clamp)})`,
				}}
			>
				<div style={{background: '#0d0f14', borderRadius: '28px 28px 0 0', padding: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.6)'}}>
					<div style={{background: '#fff', height: 560, borderRadius: 6, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
						<div style={{height: 36, background: '#1f6f43', color: '#fff', fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', padding: '0 16px'}}>
							NAAIL Site Control Advanced v0.23.1.xlsm
						</div>
						<div style={{flex: 1, position: 'relative'}}>
							{VIEWS.map((v) => (
								<Sequence key={v.tab} from={v.from} durationInFrames={v.dur} layout="none">
									<div style={{position: 'absolute', inset: 0, opacity: interpolate(f, [v.from, v.from + 6], [0, 1], clamp)}}>
										<v.C />
									</div>
								</Sequence>
							))}
						</div>
						<div style={{height: 44, background: '#E9EDF2', display: 'flex', alignItems: 'flex-end', gap: 4, padding: '0 10px', borderTop: '1px solid #cfd6df'}}>
							{TABS.map((t, i) => {
								const on = active?.tab === i;
								return (
									<div
										key={t}
										style={{
											fontSize: 16,
											fontWeight: on ? 800 : 600,
											color: on ? K.green : '#56657a',
											background: on ? '#fff' : 'transparent',
											borderBottom: on ? `4px solid ${K.green}` : '4px solid transparent',
											padding: '8px 12px',
										}}
									>
										{t}
									</div>
								);
							})}
						</div>
					</div>
				</div>
				<div style={{height: 34, background: 'linear-gradient(#a3aab4,#7c838d)', borderRadius: '0 0 30px 30px', margin: '0 -30px'}} />
			</div>
			{/* big label of current view, under laptop */}
			{active && (
				<div style={{position: 'absolute', top: 1400, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
					<div
						key={active.tab}
						style={{
							background: K.yellow,
							color: K.navy,
							fontSize: 40,
							fontWeight: 900,
							padding: '14px 34px',
							borderRadius: 999,
							transform: `scale(${spring({frame: f - active.from, fps: 30, config: {damping: 12}})})`,
						}}
					>
						{active.tab === 0 ? 'Dashboard · Plan vs Actual' : TABS[active.tab]}
					</div>
				</div>
			)}
			<Sequence durationInFrames={30}>
				<Wipe />
			</Sequence>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5. Calm (23–27s)
const WORDS = ['Rekod', 'Semak', 'Lapor', 'Siap'];
const Calm: React.FC = () => {
	const f = useCurrentFrame();
	const pos = interpolate(f, [20, 40, 50, 70, 80, 100], [0, 1, 1, 2, 2, 3], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const done = f > 100;
	const ROW = 120;
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, #17305f 0%, ${K.deep} 72%)`}}>
			<Headline>
				<Rise delay={2}>
					<div style={{fontSize: 84}}>
						Kurangkan kerja
						<br />
						berulang.
					</div>
				</Rise>
				<Rise delay={40}>
					<div style={{fontSize: 84}}>
						Lebih fokus pada <Y>projek.</Y>
					</div>
				</Rise>
			</Headline>
			<div style={{position: 'absolute', top: 820, left: 0, right: 0, height: ROW * 3, overflow: 'hidden', maskImage: 'linear-gradient(transparent, #000 35%, #000 65%, transparent)'}}>
				<div style={{transform: `translateY(${ROW - pos * ROW}px)`}}>
					{WORDS.map((w, i) => (
						<div key={w} style={{height: ROW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: Math.round(pos) === i ? K.white : 'rgba(255,255,255,0.35)'}}>
							{w}
							{w === 'Siap' ? '!' : ''}
						</div>
					))}
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					top: 820 + ROW - 10,
					left: 220,
					right: 220,
					height: ROW + 20,
					borderRadius: 999,
					border: `5px solid ${done ? K.greenBright : 'rgba(255,255,255,0.5)'}`,
					boxShadow: done ? '0 0 60px rgba(34,197,94,0.55)' : undefined,
				}}
			>
				<div style={{position: 'absolute', left: 30, top: '50%', transform: 'translateY(-50%)', width: 70, height: 70, borderRadius: 35, background: done ? K.greenBright : 'rgba(255,255,255,0.2)', color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					✓
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6. End card (27–30s)
const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const strike = interpolate(f, [26, 36], [0, 100], clamp);
	const pulse = 1 + Math.max(0, Math.sin((f - 40) / 5)) * 0.03;
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, #17305f 0%, ${K.deep} 75%)`, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: '100%'}}>
				<Rise>
					<Img src={staticFile('logo-white.png')} style={{width: 620}} />
				</Rise>
				<Rise delay={4}>
					<div style={{display: 'flex', alignItems: 'center', gap: 18, color: K.white, fontSize: 56, fontWeight: 900}}>
						Site Control Advanced
						<span style={{fontSize: 26, fontWeight: 800, color: K.yellow, border: `3px solid ${K.yellow}`, borderRadius: 10, padding: '4px 10px'}}>v0.23.1</span>
					</div>
				</Rise>
				<Rise delay={10}>
					<div style={{color: K.white, fontSize: 52, fontWeight: 800, marginTop: 20}}>Dapatkan NAAIL Advanced sekarang.</div>
				</Rise>
				<Rise delay={16}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 26, color: K.white}}>
						<span style={{fontSize: 54, fontWeight: 800}}>Hanya</span>
						<span style={{fontSize: 160, fontWeight: 900, color: K.yellow, letterSpacing: -4, lineHeight: 1}}>RM88</span>
						<span style={{position: 'relative', fontSize: 56, fontWeight: 700, color: K.muted}}>
							RM111
							<span style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: '#E5484D'}} />
						</span>
					</div>
				</Rise>
				<Rise delay={24}>
					<div style={{fontSize: 34, color: K.muted, fontWeight: 600}}>harga 100 pembeli pertama</div>
				</Rise>
				<Rise delay={32}>
					<div style={{marginTop: 18, background: K.yellow, color: K.navy, fontSize: 48, fontWeight: 900, padding: '26px 64px', borderRadius: 999, transform: `scale(${pulse})`, boxShadow: '0 14px 44px rgba(245,184,0,0.45)'}}>
						Beli sekarang →
					</div>
				</Rise>
				<Rise delay={38}>
					<div style={{fontSize: 30, color: K.white, fontWeight: 700, opacity: 0.9}}>naail-building-advanced.pages.dev</div>
				</Rise>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- timeline
export const MS_SCENES = [
	{id: 'desk', from: 0, dur: 120, C: Desk, fade: [0, 0]},
	{id: 'chaos', from: 120, dur: 150, C: Chaos, fade: [0, 0]},
	{id: 'clock', from: 270, dur: 120, C: Clock, fade: [0, 0]},
	{id: 'solution', from: 390, dur: 300, C: Solution, fade: [0, 8]},
	{id: 'calm', from: 690, dur: 120, C: Calm, fade: [8, 8]},
	{id: 'end', from: 810, dur: 90, C: EndCard, fade: [8, 1]},
] as const;

export const MeetingStress: React.FC = () => (
	<AbsoluteFill style={{background: K.deep, fontFamily: FONT}}>
		<Audio src={staticFile('meeting-stress-audio.mp3')} />
		{MS_SCENES.map((s) => (
			<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
				<Fade dur={s.dur} inF={s.fade[0] || 0.001} outF={s.fade[1] || 0.001}>
					<s.C />
				</Fade>
			</Sequence>
		))}
	</AbsoluteFill>
);
