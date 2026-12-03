import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	Easing,
} from 'remotion';
import {C, FONT} from './theme';

// ---------- Scene timing (30 fps) ----------
export const SCENES = [
	{id: 'hook', from: 0, dur: 90},
	{id: 'chat', from: 90, dur: 150},
	{id: 'reveal', from: 240, dur: 90},
	{id: 'dashboard', from: 330, dur: 150},
	{id: 'scurve', from: 480, dur: 120},
	{id: 'modules', from: 600, dur: 120},
	{id: 'projects', from: 720, dur: 80},
	{id: 'cta', from: 800, dur: 130},
] as const;
export const TOTAL_FRAMES = 930;

// ---------- helpers ----------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useEnter = (delay = 0, damping = 14) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping}});
};

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	style,
}) => {
	const p = useEnter(delay);
	return (
		<div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, ...style}}>{children}</div>
	);
};

// Fades each scene in and out so cuts are soft.
const SceneFade: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 8, dur - 8, dur], [0, 1, 1, 0], clamp);
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

const Caption: React.FC<{children: React.ReactNode; delay?: number; size?: number; color?: string}> = ({
	children,
	delay = 0,
	size = 84,
	color = C.white,
}) => (
	<Rise delay={delay}>
		<div
			style={{
				fontSize: size,
				fontWeight: 900,
				lineHeight: 1.08,
				letterSpacing: -2,
				color,
				textAlign: 'center',
			}}
		>
			{children}
		</div>
	</Rise>
);

const Hi: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.greenBright}) => (
	<span style={{color}}>{children}</span>
);

// ---------- Scene 1: hook ----------
const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, 90], [1.15, 1.0]);
	return (
		<AbsoluteFill>
			<Img
				src={staticFile('site-frame.png')}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,17,42,0.55), rgba(6,17,42,0.92))'}} />
			<AbsoluteFill style={{justifyContent: 'center', padding: 80, gap: 40}}>
				<Caption size={56} color={C.muted}>
					Bos tanya masa meeting:
				</Caption>
				<Caption delay={10} size={112}>
					“Site dah siap <Hi color={C.orange}>berapa %?</Hi>”
				</Caption>
				<Caption delay={40} size={64}>
					Kau: <span style={{fontSize: 90}}>😅</span>
				</Caption>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Scene 2: WhatsApp chaos ----------
const Bubble: React.FC<{text: string; time: string; delay: number; me?: boolean}> = ({text, time, delay, me}) => {
	const p = useEnter(delay, 12);
	return (
		<div
			style={{
				alignSelf: me ? 'flex-end' : 'flex-start',
				maxWidth: '82%',
				background: me ? '#DCF8C6' : C.white,
				color: '#111',
				borderRadius: 28,
				padding: '22px 30px 14px',
				fontSize: 54,
				fontWeight: 500,
				boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
				opacity: p,
				transform: `scale(${0.7 + p * 0.3})`,
				transformOrigin: me ? 'right bottom' : 'left bottom',
			}}
		>
			{text}
			<div style={{fontSize: 26, color: '#667', textAlign: 'right', marginTop: 6}}>{time}</div>
		</div>
	);
};

const Chat: React.FC = () => {
	const frame = useCurrentFrame();
	const shake = frame > 95 ? Math.sin(frame * 1.7) * 6 : 0;
	return (
		<AbsoluteFill style={{background: '#0B141A', padding: '120px 60px', gap: 30}}>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 24,
					color: C.white,
					fontSize: 40,
					fontWeight: 700,
					paddingBottom: 24,
					borderBottom: `2px solid ${C.line}`,
				}}
			>
				<div
					style={{
						width: 84,
						height: 84,
						borderRadius: 42,
						background: C.green,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 44,
					}}
				>
					🏗️
				</div>
				<div>
					Team Site Blok B
					<div style={{fontSize: 28, color: C.muted, fontWeight: 500}}>12 ahli · 200+ mesej belum baca</div>
				</div>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 40, marginTop: 60, transform: `translateX(${shake}px)`}}>
				<Bubble delay={6} time="11:42 PM" text="Bang gambar block B semalam mana?" />
				<Bubble delay={26} time="11:47 PM" text="Yg dlm fail v3 ke v3_final? 😵‍💫" me />
				<Bubble delay={46} time="11:52 PM" text="Esok pagi meeting 9am ya 🙏" />
				<Bubble delay={62} time="11:58 PM" text="Progress % berapa nak letak?? 😭" me />
			</div>
			<div style={{position: 'absolute', bottom: 400, left: 0, right: 0}}>
				<Caption delay={90} size={92}>
					Kenal situasi ni? <span>😩</span>
				</Caption>
			</div>
		</AbsoluteFill>
	);
};

// ---------- Scene 3: reveal ----------
const Reveal: React.FC = () => {
	const p = useEnter(18, 11);
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 40%, #16336a 0%, ${C.navyDeep} 70%)`,
				justifyContent: 'center',
				alignItems: 'center',
				padding: 80,
				gap: 70,
			}}
		>
			<Caption size={60} color={C.muted}>
				3 fail + 200 mesej…
			</Caption>
			<Img
				src={staticFile('logo-white.png')}
				style={{width: 860, opacity: p, transform: `scale(${0.6 + p * 0.4})`}}
			/>
			<Caption delay={34} size={84}>
				jadi <Hi>SATU dashboard.</Hi>
			</Caption>
		</AbsoluteFill>
	);
};

// ---------- Scene 4: dashboard ----------
const Count: React.FC<{to: number; delay: number; suffix?: string; decimals?: number}> = ({
	to,
	delay,
	suffix = '%',
	decimals = 1,
}) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [delay, delay + 40], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<>
			{v.toFixed(decimals).replace('-', '−')}
			{suffix}
		</>
	);
};

const Kpi: React.FC<{label: string; value: number; color: string; delay: number}> = ({label, value, color, delay}) => (
	<Rise delay={delay} style={{flex: 1}}>
		<div
			style={{
				background: C.navyCard,
				borderRadius: 28,
				padding: '30px 26px',
				borderTop: `8px solid ${color}`,
			}}
		>
			<div style={{fontSize: 28, fontWeight: 700, color: C.muted, letterSpacing: 2}}>{label}</div>
			<div style={{fontSize: 76, fontWeight: 900, color, marginTop: 8}}>
				<Count to={value} delay={delay + 6} />
			</div>
		</div>
	</Rise>
);

const Dashboard: React.FC = () => {
	const frame = useCurrentFrame();
	const bar = (to: number, delay: number) => interpolate(frame, [delay, delay + 40], [0, to], clamp);
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '110px 60px', gap: 34}}>
			<Caption size={80}>
				Buka. Tunjuk. <Hi>Settle.</Hi>
			</Caption>
			<Rise delay={4}>
				<div
					style={{
						background: '#0E1F38',
						border: `2px solid ${C.line}`,
						borderRadius: 36,
						padding: 40,
						display: 'flex',
						flexDirection: 'column',
						gap: 30,
					}}
				>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<div style={{color: C.white, fontWeight: 800, fontSize: 34}}>
							DASHBOARD
							<div style={{fontSize: 24, color: C.muted, fontWeight: 500}}>Projek demo · Sekolah multi-blok</div>
						</div>
						<div
							style={{
								background: 'rgba(34,197,94,0.15)',
								color: C.greenBright,
								fontWeight: 800,
								fontSize: 26,
								padding: '10px 20px',
								borderRadius: 999,
							}}
						>
							DATA QC PASS ✓
						</div>
					</div>
					<div style={{display: 'flex', gap: 20}}>
						<Kpi label="PLAN" value={47.3} color={C.teal} delay={14} />
						<Kpi label="ACTUAL" value={37.2} color={C.greenBright} delay={22} />
					</div>
					<Kpi label="LEWAT DARI PLAN" value={-10.1} color={C.orange} delay={34} />
					<div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
						{[
							['Plan', 47.3, C.teal],
							['Actual', 37.2, C.greenBright],
						].map(([l, v, col], i) => (
							<div key={l as string} style={{display: 'flex', alignItems: 'center', gap: 20}}>
								<div style={{width: 130, color: C.muted, fontSize: 28, fontWeight: 700}}>{l}</div>
								<div style={{flex: 1, height: 30, background: 'rgba(255,255,255,0.08)', borderRadius: 15}}>
									<div
										style={{
											width: `${bar(v as number, 30 + i * 8)}%`,
											height: '100%',
											background: col as string,
											borderRadius: 15,
										}}
									/>
								</div>
							</div>
						))}
					</div>
					<div style={{display: 'flex', gap: 16}}>
						{[
							['RFI', '2'],
							['NCR / Defect', '2'],
							['Serahan', '0'],
						].map(([l, v], i) => (
							<Rise key={l} delay={60 + i * 6} style={{flex: 1}}>
								<div
									style={{
										background: C.navyCard,
										borderRadius: 20,
										padding: '18px 20px',
										color: C.white,
										fontSize: 26,
										fontWeight: 700,
									}}
								>
									<div style={{color: C.muted}}>{l}</div>
									<div style={{fontSize: 48, fontWeight: 900}}>{v}</div>
								</div>
							</Rise>
						))}
					</div>
				</div>
			</Rise>
			<Caption delay={80} size={56} color={C.orange}>
				Nampak lewat sebelum bos tanya.
			</Caption>
		</AbsoluteFill>
	);
};

// ---------- Scene 5: S-curve ----------
// Monthly values from the demo workbook's S-Curve sheet (Jan 26 → Jun 27).
const PLAN = [4.5, 10.6, 16.8, 22.7, 25.6, 28.4, 31.3, 36.0, 41.5, 47.3, 57.4, 64.2, 73.2, 80.9, 88.9, 95.0, 98.5, 100];
const ACTUAL = [1.2, 6.4, 8.4, 13.5, 18.0, 18.5, 19.8, 27.2, 29.2, 37.2];

const SCurve: React.FC = () => {
	const frame = useCurrentFrame();
	const W = 900;
	const H = 760;
	const x = (i: number) => (i / (PLAN.length - 1)) * W;
	const y = (v: number) => H - (v / 100) * H;
	const path = (arr: number[]) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
	const planP = interpolate(frame, [10, 60], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const actP = interpolate(frame, [35, 80], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const tag = useEnter(78);
	return (
		<AbsoluteFill style={{background: C.navyDeep, padding: '120px 60px', gap: 50}}>
			<Caption size={80}>
				S-Curve <Hi>naik sendiri.</Hi>
			</Caption>
			<Caption delay={6} size={48} color={C.muted}>
				Isi kuantiti je. Tak payah lukis manual.
			</Caption>
			<div style={{display: 'flex', justifyContent: 'center', marginTop: 30}}>
				<svg width={W + 40} height={H + 80} viewBox={`-20 -20 ${W + 40} ${H + 80}`}>
					{[0, 25, 50, 75, 100].map((g) => (
						<g key={g}>
							<line x1={0} x2={W} y1={y(g)} y2={y(g)} stroke={C.line} strokeWidth={2} />
						</g>
					))}
					<path
						d={path(PLAN)}
						fill="none"
						stroke={C.teal}
						strokeWidth={10}
						strokeLinecap="round"
						pathLength={1}
						strokeDasharray={1}
						strokeDashoffset={1 - planP}
					/>
					<path
						d={path(ACTUAL)}
						fill="none"
						stroke={C.orange}
						strokeWidth={12}
						strokeLinecap="round"
						pathLength={1}
						strokeDasharray={1}
						strokeDashoffset={1 - actP}
					/>
					<line x1={x(9)} x2={x(9)} y1={y(47.3)} y2={y(37.2)} stroke={C.white} strokeWidth={4} strokeDasharray="10 8" opacity={tag} />
					<circle cx={x(9)} cy={y(37.2)} r={16} fill={C.orange} opacity={interpolate(actP, [0.95, 1], [0, 1], clamp)} />
					<text x={20} y={H + 50} fill={C.muted} fontSize={30} fontFamily={FONT}>
						Jan 2026
					</text>
					<text x={W - 20} y={H + 50} fill={C.muted} fontSize={30} textAnchor="end" fontFamily={FONT}>
						Jun 2027
					</text>
				</svg>
			</div>
			<div style={{display: 'flex', justifyContent: 'center', gap: 40, color: C.white, fontSize: 34, fontWeight: 700}}>
				<span>
					<span style={{color: C.teal}}>━</span> Plan
				</span>
				<span>
					<span style={{color: C.orange}}>━</span> Actual
				</span>
				<span style={{opacity: tag, color: C.orange}}>Hari ni: −10.1%</span>
			</div>
		</AbsoluteFill>
	);
};

// ---------- Scene 6: modules ----------
const MODULES = [
	['📝', 'Daily Site Log'],
	['👷', 'Manpower'],
	['🚜', 'Equipment'],
	['📦', 'Materials'],
	['📷', 'Photo Report'],
	['🔎', 'RFI'],
	['⚠️', 'NCR & Defect'],
	['✅', 'Serahan (T&C)'],
];

const Modules: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, padding: '130px 60px', gap: 50}}>
		<Caption size={80}>
			Semua rekod site.
			<br />
			<Hi>Satu fail je.</Hi>
		</Caption>
		<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 20}}>
			{MODULES.map(([icon, label], i) => (
				<Rise key={label} delay={10 + i * 6}>
					<div
						style={{
							background: C.navyCard,
							border: `2px solid ${C.line}`,
							borderRadius: 28,
							padding: '34px 28px',
							display: 'flex',
							alignItems: 'center',
							gap: 22,
							color: C.white,
							fontSize: 38,
							fontWeight: 800,
						}}
					>
						<span style={{fontSize: 56}}>{icon}</span>
						{label}
					</div>
				</Rise>
			))}
		</div>
		<Caption delay={70} size={46} color={C.muted}>
			Sampai 3,000 rekod progress.
		</Caption>
	</AbsoluteFill>
);

// ---------- Scene 7: project types ----------
const TYPES = ['🏫 Bangunan', '🛣️ Infra', '🛠️ Renovation', '⚡ M&E', '🌳 Landskap'];

const Projects: React.FC = () => {
	const frame = useCurrentFrame();
	const zoom = interpolate(frame, [0, 80], [1.0, 1.12]);
	return (
		<AbsoluteFill>
			<Img
				src={staticFile('site-earthworks.png')}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}}
			/>
			<AbsoluteFill style={{background: 'rgba(6,17,42,0.82)'}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 70, gap: 50}}>
				<Caption size={84}>
					Bukan untuk
					<br />
					<Hi>bangunan</Hi> je.
				</Caption>
				<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22}}>
					{TYPES.map((t, i) => (
						<Rise key={t} delay={10 + i * 5}>
							<div
								style={{
									background: C.white,
									color: C.navy,
									fontWeight: 800,
									fontSize: 44,
									padding: '20px 34px',
									borderRadius: 999,
								}}
							>
								{t}
							</div>
						</Rise>
					))}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Scene 8: CTA ----------
const Cta: React.FC = () => {
	const frame = useCurrentFrame();
	const pulse = 1 + Math.sin(frame / 6) * 0.025;
	const strike = interpolate(frame, [30, 45], [0, 100], clamp);
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at 50% 35%, #16336a 0%, ${C.navyDeep} 75%)`,
				alignItems: 'center',
				justifyContent: 'center',
				padding: 70,
				gap: 40,
			}}
		>
			<Rise>
				<div style={{background: C.white, borderRadius: 36, padding: '36px 48px'}}>
					<Img src={staticFile('logo.png')} style={{width: 700}} />
				</div>
			</Rise>
			<Caption delay={8} size={52} color={C.muted}>
				Site Control Advanced
			</Caption>
			<Rise delay={16}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 30, color: C.white}}>
					<span style={{fontSize: 170, fontWeight: 900, letterSpacing: -4}}>RM88</span>
					<span style={{position: 'relative', fontSize: 64, fontWeight: 700, color: C.muted}}>
						RM111
						<span
							style={{
								position: 'absolute',
								left: 0,
								top: '52%',
								height: 6,
								width: `${strike}%`,
								background: C.orange,
							}}
						/>
					</span>
				</div>
			</Rise>
			<Caption delay={40} size={44} color={C.orange}>
				Harga 100 pembeli pertama je 🔥
			</Caption>
			<Rise delay={52}>
				<div
					style={{
						background: C.green,
						color: C.white,
						fontSize: 42,
						fontWeight: 800,
						padding: '30px 44px',
						borderRadius: 999,
						transform: `scale(${pulse})`,
						boxShadow: '0 12px 40px rgba(17,145,74,0.5)',
					}}
				>
					naail-building-advanced.pages.dev
				</div>
			</Rise>
			<Caption delay={62} size={34} color={C.muted}>
				Fail sampai dalam 5 minit · FPX / QR
			</Caption>
		</AbsoluteFill>
	);
};

const COMPONENTS: Record<(typeof SCENES)[number]['id'], React.FC> = {
	hook: Hook,
	chat: Chat,
	reveal: Reveal,
	dashboard: Dashboard,
	scurve: SCurve,
	modules: Modules,
	projects: Projects,
	cta: Cta,
};

export const NaailPromo: React.FC = () => (
	<AbsoluteFill style={{background: C.navyDeep, fontFamily: FONT}}>
		{/* Royalty-free beat generated by scripts/make-beat.py (120 BPM, cuts land on beats). */}
		<Audio src={staticFile('music.mp3')} />
		{SCENES.map((s) => {
			const Comp = COMPONENTS[s.id];
			return (
				<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
					<SceneFade dur={s.dur}>
						<Comp />
					</SceneFade>
				</Sequence>
			);
		})}
	</AbsoluteFill>
);
