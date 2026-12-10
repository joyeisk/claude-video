// Reel: "Gambar defect ni ambil kat mana?" — Photo Log: ID, aras & zon.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from '../theme';
import {Caption, Card, Cta, Hi, PhotoBg, Pop, Reel, Rise, Safe, Scene, totalFrames} from '../kit';

// A deliberately anonymous close-up of one wall/column, so every thumbnail looks alike.
const Thumb: React.FC<{w: number; h: number; pos: string; zoom?: number}> = ({w, h, pos, zoom = 3.2}) => (
	<div style={{width: w, height: h, overflow: 'hidden', borderRadius: 18, position: 'relative'}}>
		<Img
			src={staticFile('bg-structure.png')}
			style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: pos, filter: 'brightness(1.5) saturate(0.8)'}}
		/>
	</div>
);

const Bubble: React.FC<{me?: boolean; who: string; children: React.ReactNode}> = ({me, who, children}) => (
	<div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 760, background: me ? '#14543A' : C.navyCard, border: `2px solid ${C.line}`, borderRadius: 30, padding: '24px 30px'}}>
		<div style={{fontSize: 40, fontWeight: 800, color: me ? C.greenBright : C.orange, marginBottom: 10}}>{who}</div>
		{children}
	</div>
);

const Ask: React.FC<{dur: number}> = () => (
	<Safe gap={34}>
		<Caption size={84}>
			Gambar defect ni…<br /><Hi color={C.orange}>ambil kat mana?</Hi>
		</Caption>
		<div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
			<Rise delay={8}>
				<div style={{display: 'flex', flexDirection: 'column'}}>
					<Bubble who="Foreman">
						<div style={{position: 'relative', width: 560, height: 380}}>
							<Thumb w={560} h={380} pos="22% 42%" />
							<svg width="560" height="380" viewBox="0 0 560 380" style={{position: 'absolute', left: 0, top: 0}}>
								<path d="M286 120 L276 150 L292 172 L280 204 L296 228 L286 262" fill="none" stroke="#1b1410" strokeWidth="5" strokeLinejoin="round" />
								<ellipse cx="286" cy="190" rx="58" ry="102" fill="none" stroke="#ff4d3d" strokeWidth="8" />
							</svg>
						</div>
						<div style={{fontSize: 48, color: C.white, fontWeight: 700, marginTop: 14}}>Bos, ada retak kat sini</div>
					</Bubble>
				</div>
			</Rise>
			<Pop delay={36}>
				<div style={{display: 'flex', flexDirection: 'column'}}>
					<Bubble me who="Bos">
						<div style={{fontSize: 56, color: C.white, fontWeight: 900}}>Kat mana ni?? 🤨</div>
					</Bubble>
				</div>
			</Pop>
		</div>
	</Safe>
);

const SHOTS = ['18% 40%', '24% 46%', '15% 52%', '28% 38%', '20% 56%', '26% 50%'];

const Same: React.FC<{dur: number}> = () => (
	<Safe gap={36}>
		<Caption size={68}>
			Dalam phone,<br /><Hi>semua gambar<br />rupa sama</Hi> 😅
		</Caption>
		<div style={{display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center'}}>
			{SHOTS.map((pos, i) => (
				<Pop key={pos} delay={10 + i * 5}>
					<Card style={{padding: 14, borderRadius: 26}}>
						<Thumb w={262} h={200} pos={pos} />
						<div style={{fontSize: 40, color: C.muted, fontWeight: 800, textAlign: 'center', marginTop: 8}}>IMG_{4821 + i}</div>
					</Card>
				</Pop>
			))}
		</div>
		<Caption delay={50} size={60} color={C.orange}>
			Blok mana? Aras berapa?
		</Caption>
	</Safe>
);

const Walk: React.FC<{dur: number}> = ({dur}) => (
	<PhotoBg src="photo-v-engineer-drawing-crane.jpg" dur={dur} boost={1} tint={0.6}>
		<AbsoluteFill style={{padding: '210px 70px 0'}}>
			<Caption size={80}>
				Last-last kena<br />jalan satu bangunan
			</Caption>
		</AbsoluteFill>
		<AbsoluteFill style={{padding: '0 70px', top: 1050}}>
			<Caption delay={20} size={104}>
				cari <Hi color={C.orange}>satu retak.</Hi> 🚶
			</Caption>
		</AbsoluteFill>
	</PhotoBg>
);

const LOG = [
	{id: 'PH-0001', t: 'Setting out', loc: 'Aras GF · Zon East'},
	{id: 'PH-0002', t: 'Retak tiang', loc: 'Aras 1 · Zon West'},
	{id: 'PH-0003', t: 'Honeycomb slab', loc: 'Aras 2 · Zon East'},
];

const Log: React.FC<{dur: number}> = () => (
	<Safe gap={34}>
		<Caption size={70}>
			Rekod ikut <Hi>ID, aras & zon.</Hi>
		</Caption>
		<Rise delay={6}>
			<Card style={{padding: 34}}>
				<div style={{fontSize: 40, color: C.muted, fontWeight: 800, marginBottom: 12}}>PHOTO LOG · contoh data</div>
				{LOG.map((r, i) => (
					<Rise key={r.id} delay={14 + i * 12}>
						<div style={{display: 'flex', gap: 28, alignItems: 'center', padding: '22px 0', borderTop: `2px solid ${C.line}`}}>
							<Thumb w={150} h={130} pos={SHOTS[i]} />
							<div>
								<div style={{fontSize: 40, color: C.greenBright, fontWeight: 900}}>{r.id}</div>
								<div style={{fontSize: 46, color: C.white, fontWeight: 800}}>{r.t}</div>
								<div style={{fontSize: 40, color: C.muted, fontWeight: 700}}>📍 {r.loc}</div>
							</div>
						</div>
					</Rise>
				))}
			</Card>
		</Rise>
		<Caption delay={56} size={58}>
			Cari semula senang —<br /><Hi color={C.orange}>tak payah teka.</Hi>
		</Caption>
	</Safe>
);

const CtaScene: React.FC<{dur: number}> = () => <Cta line={<>Siap 4 panel gambar<br />untuk report meeting</>} />;

const SCENES: Scene[] = [
	{id: 'ask', dur: 105, Comp: Ask, bg: 'photo-engineer-pointing-site.jpg'},
	{id: 'same', dur: 105, Comp: Same, bg: 'bg-structure.png'},
	{id: 'walk', dur: 75, Comp: Walk},
	{id: 'log', dur: 120, Comp: Log, bg: 'photo-phone-photo-column.jpg'},
	{id: 'cta', dur: 105, Comp: CtaScene, bg: 'photo-v-tablet-dashboard-site.jpg'},
];
export const DEFECT_FRAMES = totalFrames(SCENES);
export const ReelDefect: React.FC = () => <Reel scenes={SCENES} music="music-reel.mp3" />;
