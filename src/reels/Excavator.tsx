// Reel: "Invoice sewa excavator 10 jam sehari" — why daily machine records matter.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Cta, Hi, Pop, PhotoBg, Reel, Rise, Safe, Scene, clamp, totalFrames} from '../kit';

const Invoice: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const stamp = interpolate(frame, [38, 46], [2.2, 1], clamp);
	const stampO = interpolate(frame, [38, 42], [0, 1], clamp);
	return (
		<Safe>
			<Caption size={64}>
				Invoice sewa masuk 📄
			</Caption>
			<Rise delay={6}>
				<div style={{position: 'relative', background: C.white, borderRadius: 24, padding: 52, color: C.navy}}>
					<div style={{fontSize: 34, fontWeight: 800, color: '#6b7a90', letterSpacing: 2}}>INVOIS SEWA JENTERA</div>
					<div style={{fontSize: 54, fontWeight: 900, marginTop: 16}}>Excavator 20 tan</div>
					<div style={{height: 3, background: '#e2e8f0', margin: '30px 0'}} />
					{[
						['Tarikh', '12 Nov'],
						['Jam kerja', '10 jam'],
					].map(([k, v]) => (
						<div key={k} style={{display: 'flex', justifyContent: 'space-between', fontSize: 50, fontWeight: 700, margin: '14px 0'}}>
							<span style={{color: '#6b7a90'}}>{k}</span>
							<span style={{fontWeight: 900}}>{v}</span>
						</div>
					))}
					<div
						style={{
							position: 'absolute',
							right: 30,
							top: 40,
							border: `8px solid ${C.orange}`,
							color: C.orange,
							fontSize: 62,
							fontWeight: 900,
							padding: '8px 24px',
							borderRadius: 16,
							transform: `rotate(-12deg) scale(${stamp})`,
							opacity: stampO,
						}}
					>
						10 JAM
					</div>
				</div>
			</Rise>
			<Caption delay={50} size={78}>
				Betul ke <Hi color={C.orange}>10 jam?</Hi> 🤔
			</Caption>
		</Safe>
	);
};

const Rain: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const drops = Array.from({length: 70}, (_, i) => {
		const x = (i * 157) % 1080;
		const speed = 38 + (i % 7) * 6;
		const y = ((frame * speed + i * 263) % 2100) - 150;
		return <div key={i} style={{position: 'absolute', left: x, top: y, width: 4, height: 90, background: 'rgba(180,210,255,0.45)', transform: 'rotate(12deg)'}} />;
	});
	return (
		<PhotoBg src="photo-rain-mud-engineer.jpg" dur={dur} boost={1} pos="35% 50%">
			<AbsoluteFill>{drops}</AbsoluteFill>
			<Safe top>
				<Caption size={60}>
					Dalam kepala engineer:
				</Caption>
				<Caption delay={8} size={96}>
					“Hari tu <Hi color="#7cc4ff">hujan petang</Hi> 🌧️
				</Caption>
				<Caption delay={22} size={96}>
					kerja berhenti awal.”
				</Caption>
			</Safe>
		</PhotoBg>
	);
};

const Empty: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const blink = Math.floor(frame / 12) % 2 === 0 ? 1 : 0;
	return (
		<Safe>
			<Caption size={66}>
				Dalam rekod?
			</Caption>
			<Rise delay={6}>
				<Card>
					<div style={{fontSize: 38, fontWeight: 800, color: C.muted}}>REKOD JENTERA · 12 NOV</div>
					<div style={{display: 'flex', gap: 24, marginTop: 30}}>
						{['Mesin', 'Jam', 'Catatan'].map((h) => (
							<div key={h} style={{flex: 1}}>
								<div style={{fontSize: 36, color: C.muted, fontWeight: 700}}>{h}</div>
								<div style={{height: 84, marginTop: 12, borderBottom: `4px dashed ${C.line}`, fontSize: 56, color: C.white}}>
									{h === 'Mesin' ? <span style={{opacity: blink}}>|</span> : null}
								</div>
							</div>
						))}
					</div>
				</Card>
			</Rise>
			<Pop delay={24}>
				<div style={{textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.orange, letterSpacing: -4}}>KOSONG.</div>
			</Pop>
			<Caption delay={40} size={60}>
				Takde catatan = <Hi color={C.orange}>susah nak pertikai.</Hi>
			</Caption>
		</Safe>
	);
};

const ROWS = [
	['12 Nov', 'Excavator', '6.5', 'Hujan 3PM, stop'],
	['13 Nov', 'Excavator', '9.0', '—'],
	['14 Nov', 'Excavator', '8.0', 'Tunggu lori'],
];

const Log: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const ring = interpolate(frame, [60, 72], [0, 1], clamp);
	return (
		<Safe gap={40}>
			<Caption size={74}>
				Catat <Hi>tiap hari</Hi>. 5 minit je.
			</Caption>
			<Rise delay={6}>
				<Card style={{padding: 36}}>
					<div style={{fontSize: 34, fontWeight: 800, color: C.muted, marginBottom: 18}}>EQUIPMENT LOG</div>
					{ROWS.map((r, i) => (
						<Rise key={r[0]} delay={14 + i * 10}>
							<div
								style={{
									display: 'grid',
									gridTemplateColumns: '1.1fr 1.5fr 0.8fr 2fr',
									gap: 12,
									fontSize: 38,
									fontWeight: 700,
									color: C.white,
									padding: '22px 14px',
									borderTop: `2px solid ${C.line}`,
									borderRadius: 14,
									outline: i === 0 ? `5px solid rgba(242,164,93,${ring})` : 'none',
								}}
							>
								<span style={{color: C.muted}}>{r[0]}</span>
								<span>{r[1]}</span>
								<span style={{color: i === 0 ? C.orange : C.greenBright, fontWeight: 900}}>{r[2]}j</span>
								<span style={{color: C.muted}}>{r[3]}</span>
							</div>
						</Rise>
					))}
				</Card>
			</Rise>
			<Caption delay={66} size={66}>
				Invoice cakap 10 jam.<br />
				Rekod kau: <Hi color={C.orange}>6.5 jam</Hi> ✅
			</Caption>
		</Safe>
	);
};

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Rekod mesin & manpower<br />dalam satu Excel</>} />;

const SCENES: Scene[] = [
	{id: 'invoice', dur: 90, Comp: Invoice, bg: 'photo-meeting-drawings.jpg'},
	{id: 'rain', dur: 90, Comp: Rain},
	{id: 'empty', dur: 105, Comp: Empty, bg: 'photo-engineer-excavator-notes.jpg'},
	{id: 'log', dur: 120, Comp: Log, bg: 'photo-engineer-laptop-window.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-tablet-dashboard-site.jpg'},
];
export const EXCAVATOR_FRAMES = totalFrames(SCENES);
export const ReelExcavator: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
