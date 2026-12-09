import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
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
	TipBox,
	Video,
	clamp,
	totalFrames,
	useEnter,
} from './kit';

// VIDEO 1 — "7 Rekod Site Yang Selamatkan Duit Kau" (~71 s)

const Hook: React.FC<{dur: number}> = ({dur}) => {
	const stamp = useEnter(30, 9);
	return (
		<PhotoBg src="site-frame.png" dur={dur}>
			<HookBanner>⚠️ Ramai kontraktor rugi sebab ni</HookBanner>
			<Caption size={96} delay={-30}>
				Projek lewat
				<br />
				<Hi color={C.orange}>2 bulan.</Hi>
			</Caption>
			<Caption delay={6} size={68}>
				Client nak caj LAD 💸
			</Caption>
			<div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>
				<div
					style={{
						border: `8px solid ${C.orange}`,
						color: C.orange,
						fontSize: 72,
						fontWeight: 900,
						padding: '18px 40px',
						borderRadius: 24,
						opacity: stamp,
						transform: `scale(${2 - stamp}) rotate(-6deg)`,
					}}
				>
					Kau ada bukti tak?
				</div>
			</div>
		</PhotoBg>
	);
};

const Versus: React.FC<{dur: number}> = () => (
	<Bg style={{justifyContent: 'center', gap: 40}}>
		<Caption size={58} color={C.muted} weight={800}>
			Bila gaduh pasal masa & duit…
		</Caption>
		<Rise delay={10}>
			<Card accent={C.orange} style={{display: 'flex', alignItems: 'center', gap: 24}}>
				<span style={{fontSize: 80}}>🧠</span>
				<div style={{flex: 1, fontSize: 44, fontWeight: 700, fontStyle: 'italic'}}>“Saya ingat hari tu hujan…”</div>
				<span style={{fontSize: 70}}>❌</span>
			</Card>
		</Rise>
		<Rise delay={30}>
			<Card accent={C.greenBright} style={{display: 'flex', alignItems: 'center', gap: 24}}>
				<span style={{fontSize: 80}}>📄</span>
				<div style={{flex: 1, fontSize: 42, fontWeight: 700}}>
					Diary 12/3: hujan 9–12 pagi, kerja konkrit ditangguh
				</div>
				<span style={{fontSize: 70}}>✅</span>
			</Card>
		</Rise>
		<Caption delay={60} size={76}>
			Yang menang =
			<br />
			<Hi>yang ada REKOD.</Hi>
		</Caption>
	</Bg>
);

const SEVEN = [
	['📝', 'Site Diary'],
	['👷', 'Manpower & Jentera'],
	['🌧️', 'Cuaca & Hujan'],
	['📦', 'Material Masuk'],
	['📋', 'Arahan Tapak (SI)'],
	['📷', 'Progress + Foto'],
	['🦺', 'Keselamatan'],
];

const Title: React.FC<{dur: number}> = () => (
	<Bg style={{justifyContent: 'center', alignItems: 'center', gap: 60}}>
		<Caption size={150}>
			<Hi>7</Hi> REKOD
			<br />
			WAJIB
			<br />
			DI SITE
		</Caption>
		<div style={{display: 'flex', gap: 18}}>
			{SEVEN.map(([icon], i) => (
				<Pop key={icon} delay={20 + i * 4}>
					<div
						style={{
							width: 116,
							height: 116,
							borderRadius: 30,
							background: C.navyCard,
							border: `2px solid ${C.line}`,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: 64,
						}}
					>
						{icon}
					</div>
				</Pop>
			))}
		</div>
	</Bg>
);

// Generic layout for each of the 7 records.
const RecordScene: React.FC<{
	n: number;
	icon: string;
	title: React.ReactNode;
	rows: [string, React.ReactNode][];
	extra?: React.ReactNode;
	tip?: React.ReactNode;
	tipLabel?: string;
	tipColor?: string;
}> = ({n, icon, title, rows, extra, tip, tipLabel, tipColor}) => (
	<Bg style={{justifyContent: 'center', gap: 40}}>
		<NumHeader n={n} icon={icon} title={title} total={7} />
		<div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: 10}}>
			{rows.map(([i, t], k) => (
				<Row key={k} icon={i} delay={14 + k * 10}>
					{t}
				</Row>
			))}
		</div>
		{extra}
		{tip ? (
			<TipBox delay={14 + rows.length * 10 + (extra ? 20 : 6)} label={tipLabel} color={tipColor}>
				{tip}
			</TipBox>
		) : null}
	</Bg>
);

const Diary: React.FC<{dur: number}> = () => (
	<RecordScene
		n={1}
		icon="📝"
		title={
			<>
				Site Diary
				<br />
				Harian
			</>
		}
		rows={[
			['📅', 'Tarikh + cuaca pagi / petang'],
			['🔨', 'Kerja yang dibuat hari ni'],
			['⚠️', 'Isu & punca kelewatan'],
			['🧑‍💼', 'Pelawat, inspection, mesyuarat'],
		]}
		tip={
			<>
				Tulis <Hi>HARI ITU juga</Hi> — SS / PM sign. Diary yang ditulis minggu depan, orang tak percaya.
			</>
		}
	/>
);

const Manpower: React.FC<{dur: number}> = () => (
	<RecordScene
		n={2}
		icon="👷"
		title={
			<>
				Manpower
				<br />& Jentera
			</>
		}
		rows={[
			['👷', 'Bil. pekerja ikut trade'],
			['🚜', 'Jentera: aktif / idle / rosak'],
			['📈', 'Bukti resource cukup + kira produktiviti'],
		]}
		extra={
			<Rise delay={46}>
				<Card style={{textAlign: 'center'}}>
					<div style={{fontSize: 38, color: C.muted, fontWeight: 700}}>Contoh: 6 tukang · 3,000 bata sehari</div>
					<div style={{fontSize: 92, fontWeight: 900, color: C.greenBright, marginTop: 6}}>
						<Count to={500} delay={56} /> <span style={{fontSize: 44, color: C.white}}>bata / orang / hari</span>
					</div>
				</Card>
			</Rise>
		}
		tip={<>Produktiviti jatuh? Rekod ni tunjuk <Hi>kenapa</Hi> — bukan teka.</>}
	/>
);

// A working day 7am–5pm with a rain block 9–12.
const RainDay: React.FC = () => {
	const frame = useCurrentFrame();
	const fill = interpolate(frame, [50, 80], [0, 1], clamp);
	const hours = [7, 9, 12, 17];
	const pos = (h: number) => ((h - 7) / 10) * 100;
	return (
		<Rise delay={44}>
			<Card>
				<div style={{fontSize: 34, color: C.muted, fontWeight: 700, marginBottom: 18}}>Contoh rekod 12 Mac</div>
				<div style={{position: 'relative', height: 70, background: 'rgba(34,197,94,0.25)', borderRadius: 16}}>
					<div
						style={{
							position: 'absolute',
							left: `${pos(9)}%`,
							width: `${(pos(12) - pos(9)) * fill}%`,
							top: 0,
							bottom: 0,
							background: C.orange,
							borderRadius: 12,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: 34,
							fontWeight: 900,
							color: C.navyDeep,
							overflow: 'hidden',
							whiteSpace: 'nowrap',
						}}
					>
						🌧️ 3 jam
					</div>
				</div>
				<div style={{position: 'relative', height: 44, marginTop: 8}}>
					{hours.map((h) => (
						<span
							key={h}
							style={{
								position: 'absolute',
								left: `${pos(h)}%`,
								transform: 'translateX(-50%)',
								fontSize: 30,
								color: C.muted,
								fontWeight: 700,
							}}
						>
							{h > 12 ? `${h - 12}pm` : h === 12 ? '12pm' : `${h}am`}
						</span>
					))}
				</div>
				<div style={{fontSize: 40, fontWeight: 800, marginTop: 6, opacity: fill}}>
					Konkrit slab L2 <Hi color={C.orange}>ditangguh</Hi>
				</div>
			</Card>
		</Rise>
	);
};

const Weather: React.FC<{dur: number}> = () => (
	<RecordScene
		n={3}
		icon="🌧️"
		title={
			<>
				Cuaca &
				<br />
				Hari Hujan
			</>
		}
		rows={[
			['⏱️', 'Jam hujan mula & berhenti'],
			['🛑', 'Kerja apa yang TERHENTI'],
			['📄', <>Asas tuntutan <Hi>EOT</Hi> (lanjutan masa)</>],
		]}
		extra={<RainDay />}
		tip={<>Rekod <Hi>KESAN</Hi> hujan, bukan hujan je.</>}
	/>
);

const Material: React.FC<{dur: number}> = () => (
	<RecordScene
		n={4}
		icon="📦"
		title={
			<>
				Material
				<br />
				Masuk
			</>
		}
		rows={[
			['🧾', 'DO / GRN — kuantiti & gred'],
			['❌', 'Yang ditolak (reject) + sebab'],
			['🧪', 'Foto slump test & sampel kiub konkrit'],
			['📍', 'Disimpan kat mana'],
		]}
		tip={
			<>
				<Hi>Semak dulu, baru sign DO.</Hi> Dah sign = kau terima barang tu.
			</>
		}
	/>
);

const SiScene: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	const morph = interpolate(frame, [40, 55], [0, 1], clamp);
	return (
		<Bg style={{justifyContent: 'center', gap: 34}}>
			<NumHeader n={5} icon="📋" title={<>Arahan Tapak<br />(SI)</>} total={7} />
			<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 10}}>
				<Rise delay={12} style={{flex: 1}}>
					<div
						style={{
							background: C.white,
							color: '#111',
							borderRadius: 28,
							padding: '22px 26px',
							fontSize: 38,
							fontWeight: 600,
							filter: `grayscale(${morph})`,
							opacity: 1 - morph * 0.25,
						}}
					>
						🗣️ “Tambah 1 tiang kat situ ya.”
						<div style={{fontSize: 26, color: '#667', marginTop: 6}}>— Konsultan, lisan</div>
					</div>
				</Rise>
				<span style={{fontSize: 70, color: C.greenBright, opacity: morph}}>➜</span>
				<div style={{flex: 1, opacity: morph, transform: `scale(${0.7 + morph * 0.3})`}}>
					<Card accent={C.greenBright} style={{padding: '20px 24px'}}>
						<div style={{fontSize: 34, fontWeight: 900}}>SI No. 014</div>
						<div style={{fontSize: 30, color: C.muted, fontWeight: 600}}>Tambah tiang C4</div>
						<div style={{fontSize: 32, color: C.greenBright, fontWeight: 800, marginTop: 6}}>✅ Disahkan bertulis</div>
					</Card>
				</div>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
				<Row icon="✍️" delay={60}>
					Arahan lisan → tulis dalam borang SI
				</Row>
				<Row icon="✅" delay={70}>
					Minta pengesahan bertulis
				</Row>
				<Row icon="💰" delay={80}>
					Asas <Hi>VO</Hi> — kerja tambahan dibayar
				</Row>
			</div>
			<TipBox delay={96} label="INGAT" color={C.orange}>
				<span style={{fontSize: 58}}>Arahan lisan = kerja FREE.</span>
			</TipBox>
		</Bg>
	);
};

const Photos: React.FC<{dur: number}> = () => {
	const frame = useCurrentFrame();
	return (
		<RecordScene
			n={6}
			icon="📷"
			title={
				<>
					Progress
					<br />+ Foto
				</>
			}
			rows={[
				['📊', '% siap ikut aktiviti'],
				['📸', 'Foto bertarikh, SUDUT SAMA tiap minggu'],
				['💵', 'Asas claim bayaran interim & S-Curve'],
			]}
			extra={
				<div style={{display: 'flex', gap: 16}}>
					{[1, 2, 3, 4].map((w, i) => {
						const h = interpolate(frame, [50 + i * 8, 64 + i * 8], [0, 30 + i * 30], clamp);
						return (
							<Pop key={w} delay={46 + i * 8} style={{flex: 1}}>
								<div
									style={{
										height: 220,
										borderRadius: 20,
										background: 'linear-gradient(180deg,#2b4b7a,#1a2f4f)',
										border: `2px solid ${C.line}`,
										position: 'relative',
										overflow: 'hidden',
									}}
								>
									<div
										style={{
											position: 'absolute',
											left: '20%',
											right: '20%',
											bottom: 30,
											height: `${h}%`,
											background: `repeating-linear-gradient(180deg, ${C.muted} 0 14px, #6b7f95 14px 28px)`,
										}}
									/>
									<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 30, background: '#6b4f2e'}} />
									<div
										style={{
											position: 'absolute',
											top: 8,
											right: 10,
											fontSize: 24,
											fontWeight: 800,
											color: C.orange,
											fontFamily: 'monospace',
										}}
									>
										M{w}
									</div>
								</div>
							</Pop>
						);
					})}
				</div>
			}
			tip={<>Berdiri kat <Hi>titik sama</Hi> setiap minggu — beza progress terus nampak.</>}
		/>
	);
};

const Safety: React.FC<{dur: number}> = () => (
	<RecordScene
		n={7}
		icon="🦺"
		title={<>Keselamatan</>}
		rows={[
			['🗣️', 'Toolbox talk + kehadiran'],
			['⛑️', 'Semakan PPE harian'],
			['👀', 'Near miss (nyaris kemalangan)'],
			['🚑', 'Kemalangan + tindakan diambil'],
		]}
		tipLabel="FAKTA"
		tipColor={C.orange}
		tip={
			<>
				Kemalangan & kejadian berbahaya <Hi color={C.orange}>wajib dilapor ke JKKP</Hi> (NADOPOD).
			</>
		}
	/>
);

const Recap: React.FC<{dur: number}> = () => (
	<Bg style={{justifyContent: 'center', gap: 50}}>
		<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20}}>
			{SEVEN.map(([icon, label], i) => (
				<Pop key={label} delay={i * 4} style={i === 6 ? {gridColumn: '1 / span 2'} : undefined}>
					<Card style={{display: 'flex', alignItems: 'center', gap: 18, padding: '22px 24px', justifyContent: i === 6 ? 'center' : 'flex-start'}}>
						<span style={{fontSize: 52}}>{icon}</span>
						<span style={{fontSize: 36, fontWeight: 800}}>{label}</span>
					</Card>
				</Pop>
			))}
		</div>
		<Caption delay={40} size={80}>
			Rekod hari ni =
			<br />
			<Hi>perisai kau esok.</Hi> 🛡️
		</Caption>
	</Bg>
);

const End: React.FC<{dur: number}> = () => (
	<Outro
		line={
			<>
				Share kat
				<br />
				<Hi>team site</Hi> kau 👷
			</>
		}
	/>
);

// Scene lengths in frames (30 fps) — all on multiples of 15 so cuts land on the 120 BPM beat.
export const REKOD_SCENES: SceneDef[] = [
	{id: 'hook', dur: 120, C: Hook},
	{id: 'versus', dur: 150, C: Versus},
	{id: 'title', dur: 90, C: Title},
	{id: 'diary', dur: 210, C: Diary},
	{id: 'manpower', dur: 210, C: Manpower},
	{id: 'weather', dur: 210, C: Weather},
	{id: 'material', dur: 210, C: Material},
	{id: 'si', dur: 210, C: SiScene},
	{id: 'photos', dur: 210, C: Photos},
	{id: 'safety', dur: 210, C: Safety},
	{id: 'recap', dur: 150, C: Recap},
	{id: 'outro', dur: 150, C: End},
];
export const REKOD_FRAMES = totalFrames(REKOD_SCENES);

export const EduRekod: React.FC = () => <Video scenes={REKOD_SCENES} music="music-rekod.mp3" />;

