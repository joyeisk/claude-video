// Reel: "600 gambar, semua IMG_xxxx" — photos pile up (contoh), report takes hours. Feature: Photo Log & Report (ID, aras, zon; 4 panel sedia cetak).
import React from 'react';
import {C} from '../theme';
import {Caption, Card, Count, Cta, Hi, PhotoBg, Pop, Rise, Reel, Safe, Scene, totalFrames} from '../kit';

const RED = '#ff6b5b';

const Hook: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-phone-photo-column.jpg" dur={dur} boost={1} tint={0.75}>
		<Safe top gap={26}>
			<Caption size={70}>
				Hujung bulan.<br /><Hi color={C.orange}>Gambar progress:</Hi>
			</Caption>
			<Pop delay={8}>
				<div style={{textAlign: 'center', fontSize: 230, fontWeight: 900, color: RED, letterSpacing: -6, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
					<Count to={600} delay={10} dur={18} />
				</div>
			</Pop>
			<Caption delay={32} size={58}>
				Semua nama IMG_4821. 📱
			</Caption>
		</Safe>
	</PhotoBg>
);

const ROWS: [string, string][] = [
	['Sehari', '20 gambar'],
	['Sebulan', '600 gambar'],
	['Cari 1 gambar', '± 1 minit'],
];

const Grow: React.FC<{dur: number}> = () => (
	<Safe gap={30}>
		<Caption size={62}>
			Bos minta laporan gambar<br />
			<Hi color={C.orange}>Slab Aras 2, Zon B.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 40}}>
				{ROWS.map(([d, v], i) => (
					<Rise key={d} delay={10 + i * 16}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '22px 4px', borderTop: i ? `2px solid ${C.line}` : 'none'}}>
							<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>{d}</span>
							<span style={{fontSize: 56, color: C.orange, fontWeight: 900}}>{v}</span>
						</div>
					</Rise>
				))}
				<Pop delay={62}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 22, borderTop: `2px solid ${C.line}`}}>
						<span style={{fontSize: 48, color: C.white, fontWeight: 800}}>Scroll semua</span>
						<span style={{fontSize: 86, color: RED, fontWeight: 900}}>
							<Count to={10} delay={64} dur={14} /> jam
						</span>
					</div>
				</Pop>
			</Card>
		</Rise>
		<Caption delay={80} size={38}>
			Contoh kiraan
		</Caption>
	</Safe>
);

const Scroll: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-site-sunset-lights.jpg" dur={dur} boost={1} tint={0.7}>
		<Safe top gap={30}>
			<Caption size={64}>
				11 malam, masih scroll<br />gallery phone. 😵
			</Caption>
			<Caption delay={24} size={60}>
				“Gambar ni <Hi color={RED}>aras berapa?</Hi>”<br />
				<Hi color={C.orange}>Tak ingat.</Hi>
			</Caption>
		</Safe>
	</PhotoBg>
);

const LOG: [string, string][] = [
	['ID', 'PH-024'],
	['Aras · Zon', 'Aras 2 · Zon B'],
	['Kerja', 'Slab konkrit siap tuang'],
];

const PhotoLog: React.FC<{dur: number}> = () => (
	<Safe gap={32}>
		<Caption size={62}>
			Photo Log:<br />
			<Hi>gambar ikut ID, aras & zon.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 38}}>
				<div style={{fontSize: 32, color: C.muted, fontWeight: 800, marginBottom: 10}}>CONTOH REKOD</div>
				{LOG.map(([k, v], i) => (
					<Rise key={k} delay={14 + i * 12}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 4px', borderTop: `2px solid ${C.line}`}}>
							<span style={{fontSize: 38, color: C.greenBright, fontWeight: 900}}>{k}</span>
							<span style={{fontSize: 44, color: C.white, fontWeight: 700}}>{v}</span>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={60} size={58}>
			Report <Hi color={C.orange}>4 panel gambar</Hi><br />sedia cetak.
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Gambar tersusun,<br /><Hi>report siap cepat</Hi></>} />;

const SCENES: Scene[] = [
	{id: 'hook', dur: 75, Comp: Hook},
	{id: 'grow', dur: 105, Comp: Grow, bg: 'photo-v-engineer-drawing-crane.jpg'},
	{id: 'scroll', dur: 90, Comp: Scroll},
	{id: 'log', dur: 135, Comp: PhotoLog, bg: 'photo-v-tablet-dashboard-site.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-meeting-drawings.jpg'},
];
export const GAMBAR_FRAMES = totalFrames(SCENES);
export const ReelGambar: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
