// Reel: "11:42 malam, esok meeting 9 pagi" — the night-before-meeting scramble adds up to days a year. Feature: one workbook + dashboard.
import React from 'react';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, totalFrames} from '../kit';

const RED = '#ff6b5b';

const MSGS: [string, string][] = [
	['Bang gambar block B semalam mana?', '11:42 PM'],
	['Yg dlm fail v3 ke v3_final?', '11:47 PM'],
	['Esok pagi meeting 9am ya 🙏', '11:52 PM'],
];

const Chat: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={70}>
			11:42 malam.<br />
			<Hi color={C.orange}>Esok meeting 9 pagi.</Hi> 😩
		</Caption>
		{MSGS.map(([m, t], i) => (
			<Rise key={t} delay={14 + i * 16} style={{alignSelf: i === 1 ? 'flex-end' : 'flex-start'}}>
				<div
					style={{
						background: i === 1 ? '#1f6b4a' : 'rgba(16,38,62,0.92)',
						border: `2px solid ${C.line}`,
						borderRadius: 28,
						padding: '24px 32px',
						maxWidth: 800,
						boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
					}}
				>
					<div style={{fontSize: 46, fontWeight: 700, color: C.white, lineHeight: 1.2}}>{m}</div>
					<div style={{fontSize: 30, color: C.muted, textAlign: 'right', marginTop: 8}}>{t}</div>
				</div>
			</Rise>
		))}
	</Safe>
);

const Pile: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-engineer-redline-drawings.jpg" dur={dur} boost={1} pos="40% 50%">
		<Safe top gap={30}>
			<Caption size={62}>Nak siapkan report meeting:</Caption>
			<Pop delay={6}>
				<div style={{textAlign: 'center', color: C.orange, fontWeight: 900, fontSize: 170, letterSpacing: -5, lineHeight: 1.05, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={3} delay={8} dur={12} /> fail
					<br />
					<span style={{color: C.white, fontSize: 120}}>
						+<Count to={200} delay={16} dur={22} /> mesej
					</span>
				</div>
			</Pop>
			<Caption delay={40} size={66}>
				Cari. Salin. Susun. 🔁
			</Caption>
		</Safe>
	</PhotoBg>
);

const Grow: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-meeting-drawings.jpg" dur={dur} boost={1}>
		<Safe top gap={26}>
			<Caption size={58}>
				2 jam tiap malam<br />sebelum meeting
			</Caption>
			<Caption delay={10} size={50}>
				× 4 meeting sebulan × 12 bulan
			</Caption>
			<Pop delay={22}>
				<div style={{textAlign: 'center', fontSize: 220, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={96} delay={24} dur={24} /> jam
				</div>
			</Pop>
			<Caption delay={50} size={66}>
				= <Hi color={C.orange}>12 hari kerja</Hi> hilang 😰
			</Caption>
			<Caption delay={56} size={40}>
				Contoh kiraan
			</Caption>
		</Safe>
	</PhotoBg>
);

const STATS: [string, string, string][] = [
	['Plan', '47.3%', C.teal],
	['Actual', '37.2%', C.orange],
	['Lewat', '−10.1%', RED],
	['Item terbuka', '2 RFI · 2 NCR', C.white],
];

const Dash: React.FC<{dur: number}> = () => (
	<Safe gap={36}>
		<Caption size={64}>
			Satu workbook.<br />
			<Hi>Buka dashboard, tunjuk.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>DASHBOARD · DATA PROJEK DEMO</div>
				{STATS.map(([k, v, c], i) => (
					<Rise key={k} delay={14 + i * 9}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<span style={{fontSize: 42, color: C.white, fontWeight: 700}}>{k}</span>
							<span style={{fontSize: 52, color: c, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={56} size={66}>
			Report siap. <Hi color={C.orange}>Tidur awal.</Hi> 😴
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Bawa angka ke meeting,<br />bukan 200 mesej</>} />;

const SCENES: Scene[] = [
	{id: 'chat', dur: 90, Comp: Chat, bg: 'photo-v-site-sunset-lights.jpg'},
	{id: 'pile', dur: 90, Comp: Pile},
	{id: 'grow', dur: 105, Comp: Grow},
	{id: 'dash', dur: 120, Comp: Dash, bg: 'photo-laptop-scurve-desk.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-engineer-pointing-site.jpg'},
];
export const MALAM_FRAMES = totalFrames(SCENES);
export const ReelMalam: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
