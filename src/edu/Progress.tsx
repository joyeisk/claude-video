import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {
	Bg,
	Caption,
	Card,
	Count,
	Hi,
	HookBanner,
	NumHeader,
	Outro,
	PhotoBg,
	Pop,
	Rise,
	Row,
	SceneDef,
	Video,
	clamp,
	totalFrames,
	useEnter,
} from './kit';

// VIDEO 2 — "Projek Kau Lewat Ke Tak? Cara Baca Plan vs Actual" (~78 s)
// Example numbers (not real project data): Plan 62%, Actual 55%.
const PLAN_NOW = 62;
const ACT_NOW = 55;

// ---------- S-curve maths (52-week example project) ----------
const WEEKS = 52;
const K = 6;
const raw = (t: number) => 1 / (1 + Math.exp(-K * (t - 0.5)));
const planAt = (w: number) => ((raw(w / WEEKS) - raw(0)) / (raw(1) - raw(0))) * 100;
const weekWhere = (pct: number) => {
	let lo = 0;
	let hi = WEEKS;
	for (let i = 0; i < 40; i++) {
		const mid = (lo + hi) / 2;
		if (planAt(mid) < pct) lo = mid;
		else hi = mid;
	}
	return lo;
};
const W_NOW = weekWhere(PLAN_NOW); // "today" in the example
const W_LAG = weekWhere(ACT_NOW); // when the plan was at today's actual
const LAG_WEEKS = Math.round(W_NOW - W_LAG);
// Actual follows the plan with a growing lag, landing exactly on ACT_NOW today.
const actualAt = (w: number) => planAt(w - (W_NOW - W_LAG) * (w / W_NOW));

const SW = 900;
const SH = 720;
const sx = (w: number) => (w / WEEKS) * SW;
const sy = (v: number) => SH - (v / 100) * SH;
const curve = (f: (w: number) => number, to: number) => {
	const pts: string[] = [];
	for (let w = 0; w <= to + 0.001; w += 0.5) pts.push(`${pts.length ? 'L' : 'M'}${sx(w).toFixed(1)},${sy(f(w)).toFixed(1)}`);
	return pts.join(' ');
};

const Axes: React.FC = () => (
	<>
		{[0, 25, 50, 75, 100].map((g) => (
			<g key={g}>
				<line x1={0} x2={SW} y1={sy(g)} y2={sy(g)} stroke={C.line} strokeWidth={2} />
				<text x={-14} y={sy(g) + 10} fill={C.muted} fontSize={28} textAnchor="end" fontFamily={FONT}>
					{g}%
				</text>
			</g>
		))}
		<text x={0} y={SH + 48} fill={C.muted} fontSize={28} fontFamily={FONT}>
			Minggu 0
		</text>
		<text x={SW} y={SH + 48} fill={C.muted} fontSize={28} textAnchor="end" fontFamily={FONT}>
			Minggu {WEEKS}
		</text>
	</>
);

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{display: 'flex', justifyContent: 'center'}}>
		<svg width={SW + 110} height={SH + 80} viewBox={`-90 -20 ${SW + 110} ${SH + 80}`}>
			{children}
		</svg>
	</div>
);

const draw = (frame: number, a: number, b: number) =>
	interpolate(frame, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

// ---------- Scenes ----------
const Hook: React.FC<{dur: number}> = ({dur}) => {
	const stamp = useEnter(40, 9);
	const bubble = (text: string, me: boolean, delay: number) => (
		<Pop delay={delay} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '85%'}}>
			<div
				style={{
					background: me ? '#DCF8C6' : C.white,
					color: '#111',
					borderRadius: 30,
					padding: '24px 32px',
					fontSize: 58,
					fontWeight: 600,
				}}
			>
				{text}
			</div>
		</Pop>
	);
	return (
		<PhotoBg src="site-frame.png" dur={dur}>
			<HookBanner>📊 Cara kira progress yang BETUL ↓</HookBanner>
			<div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
				<div style={{color: C.muted, fontSize: 36, fontWeight: 700}}>👔 Boss</div>
				{bubble('Site dah berapa % ?', false, -30)}
				{bubble('Dalam 60% kot… 😅', true, 14)}
			</div>
			<div style={{display: 'flex', justifyContent: 'center', marginTop: 30}}>
				<div
					style={{
						border: `8px solid ${C.orange}`,
						color: C.orange,
						fontSize: 70,
						fontWeight: 900,
						padding: '16px 36px',
						borderRadius: 24,
						opacity: stamp,
						transform: `scale(${2 - stamp}) rotate(-6deg)`,
					}}
				>
					“Kot” bukan jawapan.
				</div>
			</div>
		</PhotoBg>
	);
};

const Problem: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const run = interpolate(frame, [20, 90], [0, 1], clamp);
	const marker = (pct: number, label: string, color: string, top: boolean) => (
		<div
			style={{
				position: 'absolute',
				left: `${pct}%`,
				[top ? 'bottom' : 'top']: 70,
				transform: 'translateX(-50%)',
				textAlign: 'center',
				opacity: run * 100 >= pct ? 1 : 0,
				width: 380,
			}}
		>
			<div style={{fontSize: 36, fontWeight: 800, color}}>{label}</div>
		</div>
	);
	return (
		<Bg style={{justifyContent: 'center', gap: 80}}>
			<Caption size={80}>
				Progress ikut <Hi color={C.orange}>rasa</Hi>…
			</Caption>
			<div style={{position: 'relative', height: 360, margin: '0 30px'}}>
				<div style={{position: 'absolute', top: 160, left: 0, right: 0, height: 40, background: 'rgba(255,255,255,0.1)', borderRadius: 20}}>
					<div
						style={{
							width: `${run * 100}%`,
							height: '100%',
							borderRadius: 20,
							background: `linear-gradient(90deg, ${C.greenBright} 0%, ${C.greenBright} 30%, ${C.orange} 45%, #EF4444 85%)`,
						}}
					/>
				</div>
				{[30, 82].map((p) => (
					<div
						key={p}
						style={{
							position: 'absolute',
							left: `${p}%`,
							top: 140,
							width: 80,
							height: 80,
							marginLeft: -40,
							borderRadius: 40,
							background: p === 30 ? C.orange : '#EF4444',
							border: `6px solid ${C.navyDeep}`,
							opacity: run * 100 >= p ? 1 : 0,
						}}
					/>
				))}
				{marker(30, 'Lewat sebenarnya bermula', C.orange, true)}
				{marker(82, 'Baru perasan 😱', '#EF4444', false)}
			</div>
			<Caption delay={95} size={64}>
				= lewat dikesan bila
				<br />
				<Hi color={C.orange}>dah terlambat.</Hi>
			</Caption>
		</Bg>
	);
};

const PlanActual: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const bar = (to: number, d: number) => interpolate(frame, [d, d + 45], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<Bg style={{justifyContent: 'center', gap: 36}}>
			<Caption size={76}>Kenal 2 nombor ni dulu</Caption>
			<Rise delay={8}>
				<Card accent={C.teal}>
					<div style={{fontSize: 56, fontWeight: 900, color: C.teal}}>PLAN %</div>
					<div style={{fontSize: 42, fontWeight: 700}}>Patut siap hari ni ikut jadual</div>
				</Card>
			</Rise>
			<Rise delay={20}>
				<Card accent={C.greenBright}>
					<div style={{fontSize: 56, fontWeight: 900, color: C.greenBright}}>ACTUAL %</div>
					<div style={{fontSize: 42, fontWeight: 700}}>Betul-betul dah siap kat site</div>
				</Card>
			</Rise>
			<Rise delay={40}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 10}}>
					{(
						[
							['Plan', PLAN_NOW, C.teal, 50],
							['Actual', ACT_NOW, C.greenBright, 58],
						] as const
					).map(([l, v, col, d]) => (
						<div key={l} style={{display: 'flex', alignItems: 'center', gap: 20}}>
							<div style={{width: 150, color: C.white, fontSize: 40, fontWeight: 800}}>{l}</div>
							<div style={{flex: 1, height: 64, background: 'rgba(255,255,255,0.08)', borderRadius: 18}}>
								<div style={{width: `${bar(v, d)}%`, height: '100%', background: col, borderRadius: 18}} />
							</div>
							<div style={{width: 150, color: col, fontSize: 56, fontWeight: 900, textAlign: 'right'}}>
								<Count to={v} delay={d} dur={45} suffix="%" />
							</div>
						</div>
					))}
				</div>
			</Rise>
			<Caption delay={110} size={40} color={C.muted} weight={700}>
				(contoh pengiraan)
			</Caption>
		</Bg>
	);
};

const Variance: React.FC<{dur: number}> = () => {
	const zones = [
		['🟢', 'Positif', 'Lebih laju dari plan', C.greenBright],
		['🟡', '0 hingga −5%', 'Pantau rapat', '#FACC15'],
		['🔴', 'Bawah −5%', 'Ambil tindakan SEKARANG', '#EF4444'],
	] as const;
	const frame = useCurrentFrame();
	const glow = frame > 90 ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
	return (
		<Bg style={{justifyContent: 'center', gap: 34}}>
			<NumHeader n={1} icon="➖" title={<>Variance</>} />
			<Rise delay={10}>
				<Card style={{textAlign: 'center'}}>
					<div style={{fontSize: 48, fontWeight: 800}}>
						<Hi color={C.greenBright}>Actual</Hi> − <Hi color={C.teal}>Plan</Hi>
					</div>
					<div style={{fontSize: 46, fontWeight: 700, color: C.muted, marginTop: 10}}>
						{ACT_NOW} − {PLAN_NOW} =
					</div>
					<div style={{fontSize: 150, fontWeight: 900, color: C.orange, lineHeight: 1}}>
						<Count from={0} to={ACT_NOW - PLAN_NOW} delay={30} suffix="%" />
					</div>
				</Card>
			</Rise>
			<div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
				{zones.map(([i, a, b, col], k) => (
					<Rise key={a} delay={56 + k * 10}>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 20,
								background: C.navyCard,
								borderRadius: 22,
								padding: '18px 24px',
								border: `3px solid ${k === 2 ? `rgba(239,68,68,${0.3 + glow * 0.7})` : C.line}`,
							}}
						>
							<span style={{fontSize: 48}}>{i}</span>
							<span style={{fontSize: 40, fontWeight: 900, color: col, width: 320}}>{a}</span>
							<span style={{fontSize: 36, fontWeight: 700, color: C.white}}>{b}</span>
						</div>
					</Rise>
				))}
			</div>
			<Caption delay={100} size={32} color={C.muted} weight={600}>
				*Had −5% ni panduan biasa — boleh ubah ikut syarikat
			</Caption>
		</Bg>
	);
};

const Weighted: React.FC<{dur: number}> = () => {
	const rows = [
		['Piling', 10, 100],
		['Struktur', 40, 50],
		['Finishing', 50, 0],
	] as const;
	const frame = useCurrentFrame();
	const strike = interpolate(frame, [150, 165], [0, 100], clamp);
	const cell: React.CSSProperties = {fontSize: 40, fontWeight: 800, padding: '16px 10px', textAlign: 'center'};
	return (
		<Bg style={{justifyContent: 'center', gap: 32}}>
			<NumHeader n={2} icon="⚖️" title={<>Guna<br />WAJARAN</>} />
			<Caption delay={6} size={44} color={C.muted} weight={700} align="left">
				Jangan purata biasa. Tiap kerja ada nilai berbeza.
			</Caption>
			<Rise delay={14}>
				<Card style={{padding: '10px 16px'}}>
					<div style={{display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', color: C.muted}}>
						<div style={{...cell, fontSize: 30, textAlign: 'left'}}>Kerja</div>
						<div style={{...cell, fontSize: 30}}>Nilai</div>
						<div style={{...cell, fontSize: 30}}>Siap</div>
						<div style={{...cell, fontSize: 30}}>Sumbang</div>
					</div>
					{rows.map(([n, w, p], i) => (
						<Rise key={n} delay={24 + i * 12}>
							<div
								style={{
									display: 'grid',
									gridTemplateColumns: '1.4fr 1fr 1fr 1fr',
									borderTop: `2px solid ${C.line}`,
								}}
							>
								<div style={{...cell, textAlign: 'left'}}>{n}</div>
								<div style={{...cell, color: C.teal}}>{w}%</div>
								<div style={{...cell}}>{p}%</div>
								<div style={{...cell, color: C.greenBright}}>{(w * p) / 100}%</div>
							</div>
						</Rise>
					))}
				</Card>
			</Rise>
			<div style={{display: 'flex', gap: 20}}>
				<Pop delay={80} style={{flex: 1}}>
					<Card accent={C.orange} style={{textAlign: 'center', position: 'relative'}}>
						<div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>Purata biasa</div>
						<div style={{fontSize: 92, fontWeight: 900, position: 'relative', display: 'inline-block'}}>
							50%
							<span
								style={{position: 'absolute', left: 0, top: '50%', height: 10, width: `${strike}%`, background: C.orange}}
							/>
						</div>
						<div style={{fontSize: 34, fontWeight: 800}}>❌ Menipu</div>
					</Card>
				</Pop>
				<Pop delay={110} style={{flex: 1}}>
					<Card accent={C.greenBright} style={{textAlign: 'center'}}>
						<div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>10 + 20 + 0</div>
						<div style={{fontSize: 92, fontWeight: 900, color: C.greenBright}}>30%</div>
						<div style={{fontSize: 34, fontWeight: 800}}>✅ Sebenar</div>
					</Card>
				</Pop>
			</div>
		</Bg>
	);
};

const SCurveShape: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const p = draw(frame, 10, 110);
	const phases = [
		// week, title, detail, reveal-at, dx, dy, anchor
		[5, 'Perlahan', 'mobilisasi, piling', 0.12, 0, -240, 'start'],
		[26, 'LAJU', 'struktur', 0.5, 40, 80, 'start'],
		[47, 'Perlahan', 'finishing, T&C', 0.92, 40, 170, 'end'],
	] as const;
	return (
		<Bg style={{justifyContent: 'center', gap: 30}}>
			<NumHeader n={3} icon="📈" title={<>Kenapa bentuk<br />“S”?</>} />
			<Svg>
				<Axes />
				<path
					d={curve(planAt, WEEKS)}
					fill="none"
					stroke={C.teal}
					strokeWidth={12}
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray={1}
					strokeDashoffset={1 - p}
				/>
				{phases.map(([w, a, b, at, dx, dy, anchor]) => {
					const o = interpolate(p, [at, at + 0.08], [0, 1], clamp);
					const yy = sy(planAt(w));
					return (
						<g key={a + b} opacity={o}>
							<circle cx={sx(w)} cy={yy} r={14} fill={C.white} />
							{Math.abs(dy) > 100 ? (
								<line x1={sx(w)} y1={yy} x2={sx(w) + (dx > 0 ? dx - 60 : dx)} y2={yy + dy + (dy > 0 ? -46 : 60)} stroke={C.white} strokeWidth={3} strokeDasharray="6 8" />
							) : null}
							<text x={sx(w) + dx} y={yy + dy} fill={C.white} fontSize={46} fontWeight={900} textAnchor={anchor} fontFamily={FONT}>
								{a}
							</text>
							<text x={sx(w) + dx} y={yy + dy + 42} fill={C.muted} fontSize={34} fontWeight={700} textAnchor={anchor} fontFamily={FONT}>
								{b}
							</text>
						</g>
					);
				})}
			</Svg>
			<Caption delay={140} size={44} weight={800} color={C.muted}>
				Plan sebenar memang ikut bentuk ni.
			</Caption>
		</Bg>
	);
};

// Zoomed window around "today" so both gaps are big enough to see on a phone.
const ZW0 = Math.floor(W_NOW - 8);
const ZW1 = Math.ceil(W_NOW + 4);
const ZY0 = 40;
const ZY1 = 75;
const zx = (w: number) => ((w - ZW0) / (ZW1 - ZW0)) * SW;
const zy = (v: number) => SH - ((v - ZY0) / (ZY1 - ZY0)) * SH;
const zcurve = (f: (w: number) => number, from: number, to: number) => {
	const pts: string[] = [];
	for (let w = from; w <= to + 0.001; w += 0.25) pts.push(`${pts.length ? 'L' : 'M'}${zx(w).toFixed(1)},${zy(f(w)).toFixed(1)}`);
	return pts.join(' ');
};

const ReadGap: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const pp = draw(frame, 0, 40);
	const ap = draw(frame, 30, 75);
	const v = interpolate(frame, [85, 100], [0, 1], clamp);
	const h = interpolate(frame, [125, 140], [0, 1], clamp);
	const xNow = zx(W_NOW);
	const xLag = zx(W_LAG);
	return (
		<Bg style={{justifyContent: 'center', gap: 24}}>
			<Caption size={64}>
				<Hi color={C.orange}>Actual</Hi> bawah <Hi color={C.teal}>Plan</Hi> = lewat
			</Caption>
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<svg width={SW + 110} height={SH + 80} viewBox={`-90 -20 ${SW + 110} ${SH + 80}`}>
					<defs>
						<clipPath id="zoom">
							<rect x={0} y={-20} width={SW} height={SH + 20} />
						</clipPath>
					</defs>
					{[40, 50, 60, 70].map((g) => (
						<g key={g}>
							<line x1={0} x2={SW} y1={zy(g)} y2={zy(g)} stroke={C.line} strokeWidth={2} />
							<text x={-14} y={zy(g) + 10} fill={C.muted} fontSize={28} textAnchor="end" fontFamily={FONT}>
								{g}%
							</text>
						</g>
					))}
					<text x={0} y={SH + 48} fill={C.muted} fontSize={28} fontFamily={FONT}>
						Minggu {ZW0}
					</text>
					<text x={SW} y={SH + 48} fill={C.muted} fontSize={28} textAnchor="end" fontFamily={FONT}>
						Minggu {ZW1}
					</text>
					<g clipPath="url(#zoom)">
						<path d={zcurve(planAt, ZW0, ZW1)} fill="none" stroke={C.teal} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pp} />
						<path d={zcurve(actualAt, ZW0, W_NOW)} fill="none" stroke={C.orange} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ap} />
					</g>
					<line x1={xNow} x2={xNow} y1={-10} y2={SH} stroke={C.white} strokeWidth={3} strokeDasharray="8 10" opacity={ap} />
					<text x={xNow + 14} y={SH - 20} fill={C.white} fontSize={32} fontWeight={800} fontFamily={FONT} opacity={ap}>
						Hari ni
					</text>
					<g opacity={v}>
						<line x1={xNow} x2={xNow} y1={zy(PLAN_NOW)} y2={zy(ACT_NOW)} stroke={C.white} strokeWidth={10} />
						<circle cx={xNow} cy={zy(PLAN_NOW)} r={16} fill={C.teal} />
						<circle cx={xNow} cy={zy(ACT_NOW)} r={16} fill={C.orange} />
						<text x={xNow + 30} y={zy((PLAN_NOW + ACT_NOW) / 2) + 16} fill={C.orange} fontSize={52} fontWeight={900} fontFamily={FONT}>
							−{PLAN_NOW - ACT_NOW}%
						</text>
					</g>
					<g opacity={h}>
						<line x1={xLag} x2={xNow} y1={zy(ACT_NOW)} y2={zy(ACT_NOW)} stroke={C.greenBright} strokeWidth={10} />
						<circle cx={xLag} cy={zy(ACT_NOW)} r={16} fill={C.teal} />
						<text x={xLag - 30} y={zy(ACT_NOW) + 16} fill={C.greenBright} fontSize={48} fontWeight={900} textAnchor="end" fontFamily={FONT}>
							≈{LAG_WEEKS} minggu
						</text>
					</g>
				</svg>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
				<Row icon="↕️" delay={95} size={42}>
					Jurang <b>menegak</b> = berapa <Hi color={C.orange}>%</Hi> lewat
				</Row>
				<Row icon="↔️" delay={135} size={42}>
					Jurang <b>mendatar</b> = berapa <Hi>minggu</Hi> lewat
				</Row>
			</div>
		</Bg>
	);
};

const Spi: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const spi = ACT_NOW / PLAN_NOW; // 0.887
	const val = interpolate(frame, [40, 90], [0.5, spi], {...clamp, easing: Easing.out(Easing.back(1.4))});
	// gauge 0.5 → 1.5 over a 180° arc
	const ang = (s: number) => Math.PI * (1 - (s - 0.5));
	const R = 300;
	const cx = 380;
	const cy = 340;
	const pt = (s: number, r: number) => [cx + r * Math.cos(ang(s)), cy - r * Math.sin(ang(s))];
	const arc = (a: number, b: number) => {
		const [x1, y1] = pt(a, R);
		const [x2, y2] = pt(b, R);
		return `M${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2}`;
	};
	const [nx, ny] = pt(val, R - 60);
	return (
		<Bg style={{justifyContent: 'center', gap: 30}}>
			<NumHeader n={4} icon="⏱️" title={<>SPI<br /><span style={{fontSize: 48, color: C.muted}}>kelajuan kerja</span></>} />
			<Rise delay={8}>
				<Card style={{textAlign: 'center', fontSize: 50, fontWeight: 800}}>
					<Hi color={C.greenBright}>Actual</Hi> ÷ <Hi color={C.teal}>Plan</Hi> = {ACT_NOW} ÷ {PLAN_NOW} ={' '}
					<Hi color={C.orange}>{spi.toFixed(2)}</Hi>
				</Card>
			</Rise>
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<svg width={760} height={460}>
					<path d={arc(0.5, 1.0)} stroke={C.orange} strokeWidth={50} fill="none" />
					<path d={arc(1.0, 1.5)} stroke={C.greenBright} strokeWidth={50} fill="none" />
					<line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
					<circle cx={cx} cy={cy} r={26} fill={C.white} />
					<text x={pt(0.5, R)[0]} y={cy + 60} fill={C.muted} fontSize={32} textAnchor="middle" fontFamily={FONT}>
						0.5
					</text>
					<text x={cx} y={cy - R - 40} fill={C.white} fontSize={34} fontWeight={800} textAnchor="middle" fontFamily={FONT}>
						1.0
					</text>
					<text x={pt(1.5, R)[0]} y={cy + 60} fill={C.muted} fontSize={32} textAnchor="middle" fontFamily={FONT}>
						1.5
					</text>
					<text x={cx} y={cy + 100} fill={C.orange} fontSize={64} fontWeight={900} textAnchor="middle" fontFamily={FONT}>
						{val.toFixed(2)}
					</text>
				</svg>
			</div>
			<Caption delay={95} size={46} weight={800}>
				Kerja jalan <Hi color={C.orange}>89%</Hi> dari kelajuan dirancang
			</Caption>
			<Rise delay={110}>
				<div style={{display: 'flex', justifyContent: 'center', gap: 24, fontSize: 40, fontWeight: 800}}>
					<span style={{color: C.orange}}>&lt; 1 = lewat</span>
					<span style={{color: C.muted}}>·</span>
					<span style={{color: C.greenBright}}>&gt; 1 = laju</span>
				</div>
			</Rise>
		</Bg>
	);
};

const Warning: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const signs = [
		['🚚', 'Material lambat sampai'],
		['👷', 'Manpower bawah plan 2 minggu berturut'],
		['📐', 'RFI / lukisan tertunggak'],
		['🔁', 'Banyak rework'],
		['📉', 'Variance makin besar setiap minggu'],
	];
	return (
		<Bg style={{justifyContent: 'center', gap: 36}}>
			<Caption size={80} align="left">
				<Hi color={C.orange}>5 tanda awal</Hi>
				<br />
				projek nak lewat
			</Caption>
			<div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
				{signs.map(([i, t], k) => {
					const d = 16 + k * 18;
					const on = frame > d + 8;
					const blink = on ? 0.6 + 0.4 * Math.abs(Math.sin((frame - d) / 6)) : 0;
					return (
						<Rise key={t} delay={d}>
							<Card
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 22,
									padding: '22px 26px',
									borderColor: `rgba(242,164,93,${blink})`,
									borderWidth: 3,
								}}
							>
								<span style={{fontSize: 34, opacity: on ? 1 : 0.2}}>⚠️</span>
								<span style={{fontSize: 50}}>{i}</span>
								<span style={{fontSize: 40, fontWeight: 800, lineHeight: 1.15}}>{t}</span>
							</Card>
						</Rise>
					);
				})}
			</div>
		</Bg>
	);
};

const Recovery: React.FC<{dur: number}> = () => {
	const steps: [string, React.ReactNode][] = [
		['1', <>Cari punca — <Hi>critical path</Hi> dulu</>],
		['2', <>Tambah orang / OT / shift</>],
		['3', <>Susun semula — kerja jalan <Hi>selari</Hi></>],
		['4', <>Bukan salah kau? <Hi color={C.orange}>Notis bertulis (EOT)</Hi> ikut tempoh kontrak</>],
		['5', <>Recovery plan + pantau tiap minggu</>],
	];
	return (
		<Bg style={{justifyContent: 'center', gap: 36}}>
			<Caption size={84} align="left">
				Dah lewat?
				<br />
				<Hi>Buat ni.</Hi>
			</Caption>
			<div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
				{steps.map(([n, t], k) => (
					<Rise key={n} delay={14 + k * 16}>
						<div style={{display: 'flex', alignItems: 'center', gap: 24}}>
							<div
								style={{
									width: 84,
									height: 84,
									borderRadius: 42,
									background: C.green,
									color: C.white,
									fontSize: 46,
									fontWeight: 900,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									flexShrink: 0,
								}}
							>
								{n}
							</div>
							<div style={{fontSize: 42, fontWeight: 800, color: C.white, lineHeight: 1.18}}>{t}</div>
						</div>
					</Rise>
				))}
			</div>
		</Bg>
	);
};

const Weekly: React.FC<{dur: number}> = () => (
	<Bg style={{justifyContent: 'center', gap: 40}}>
		<Caption size={84}>
			Rutin <Hi>mingguan</Hi>
		</Caption>
		{(
			[
				['📅', 'Setiap Jumaat', 'Update Actual % semua aktiviti'],
				['🔭', 'Look-ahead 3 minggu', 'Apa kerja, siapa buat, material apa'],
				['⏱️', 'Meeting 30 minit', 'Variance, isu, siapa ambil tindakan'],
			] as const
		).map(([i, a, b], k) => (
			<Pop key={a} delay={12 + k * 14}>
				<Card accent={C.greenBright} style={{display: 'flex', alignItems: 'center', gap: 26}}>
					<span style={{fontSize: 80}}>{i}</span>
					<div>
						<div style={{fontSize: 50, fontWeight: 900}}>{a}</div>
						<div style={{fontSize: 38, fontWeight: 600, color: C.muted}}>{b}</div>
					</div>
				</Card>
			</Pop>
		))}
	</Bg>
);

const End: React.FC<{dur: number}> = () => (
	<Outro
		line={
			<>
				Share kat
				<br />
				<Hi>PM / SS</Hi> kau 📊
			</>
		}
	/>
);

export const PROGRESS_SCENES: SceneDef[] = [
	{id: 'hook', dur: 120, C: Hook},
	{id: 'problem', dur: 150, C: Problem},
	{id: 'plan-actual', dur: 210, C: PlanActual},
	{id: 'variance', dur: 210, C: Variance},
	{id: 'weighted', dur: 240, C: Weighted},
	{id: 'scurve', dur: 240, C: SCurveShape},
	{id: 'gap', dur: 210, C: ReadGap},
	{id: 'spi', dur: 210, C: Spi},
	{id: 'warning', dur: 240, C: Warning},
	{id: 'recovery', dur: 210, C: Recovery},
	{id: 'weekly', dur: 150, C: Weekly},
	{id: 'outro', dur: 150, C: End},
];
export const PROGRESS_FRAMES = totalFrames(PROGRESS_SCENES);

export const EduProgress: React.FC = () => <Video scenes={PROGRESS_SCENES} music="music-progress.mp3" />;

// Exposed for the stills script and checks.
export const PROGRESS_FACTS = {W_NOW, W_LAG, LAG_WEEKS};
