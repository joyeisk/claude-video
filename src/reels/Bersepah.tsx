// Reel: "3 fail + 200 mesej" — records scattered (contoh); answering "siap berapa %?" takes hours. Feature: one workbook dashboard (demo Plan 47.3% · Actual 37.2%).
import React from 'react';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, totalFrames} from '../kit';

const RED = '#ff6b5b';

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-redline-drawings.jpg" dur={dur} boost={1} tint={0.7}>
		<Safe top gap={26}>
			<Caption size={70}>
				Bos tanya:<br /><Hi color={C.orange}>“Site siap berapa %?”</Hi>
			</Caption>
			<Pop delay={10}>
				<div style={{textAlign: 'center', fontSize: 200, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={200} delay={12} dur={16} />
				</div>
			</Pop>
			<Caption delay={32} size={58}>
				mesej WhatsApp nak scroll. 😩
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, string][] = [
	['Buku log', '1 buku'],
	['Excel', '3 fail'],
	['WhatsApp', '200 mesej'],
	['Gallery', '600 gambar'],
];

const Spread: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={62}>
			Rekod ada.<br /><Hi color={C.orange}>Tapi kat mana?</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				{ROWS.map(([d, v], i) => (
					<Rise key={d} delay={10 + i * 12}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '20px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
							<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>{d}</span>
							<span style={{fontSize: 56, color: C.orange, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
				<Pop delay={62}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 22, borderTop: `2px solid ${C.line}`}}>
						<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>Nak jawab</span>
						<span style={{fontSize: 86, color: RED, fontWeight: 900}}>
							<Count to={2} delay={64} dur={12} /> jam
						</span>
					</div>
				</Pop>
			</Card>
		</Rise>
		<Caption delay={80} size={38}>
			Contoh
		</Caption>
	</Safe>
);

const Guess: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-laptop-window.jpg" dur={dur} boost={1} tint={0.72}>
		<Safe top gap={30}>
			<Caption size={64}>
				Akhirnya jawab:<br />
				<Hi color={RED}>“Dalam 40% kot.”</Hi> 😅
			</Caption>
			<Caption delay={24} size={58}>
				Angka ikut rasa,<br />
				<Hi color={C.orange}>bukan ikut rekod.</Hi>
			</Caption>
		</Safe>
	</PhotoBg>
);

const DASH: [string, string, string][] = [
	['Plan', '47.3%', C.white],
	['Actual', '37.2%', C.greenBright],
	['Lewat', '−10.1%', RED],
];

const One: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={62}>
			Semua dalam<br />
			<Hi>satu workbook.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 38}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>DASHBOARD · DEMO</div>
				{DASH.map(([k, v, col], i) => (
					<Rise key={k} delay={14 + i * 12}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<span style={{fontSize: 46, color: C.white, fontWeight: 800}}>{k}</span>
							<span style={{fontSize: 72, color: col, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={60} size={56}>
			Daily Log, Manpower, Materials,<br />Photo Log, <Hi color={C.orange}>satu tempat.</Hi>
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Bos tanya,<br /><Hi>terus jawab</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'spread', dur: 105, Comp: Spread, bg: 'photo-v-surveyor-crane-sunrise.jpg'},
	{id: 'guess', dur: 90, Comp: Guess},
	{id: 'one', dur: 135, Comp: One, bg: 'photo-laptop-dashboard-window.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-site-aerial-crane.jpg'},
];
export const BERSEPAH_FRAMES = totalFrames(SCENES);
export const ReelBersepah: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
