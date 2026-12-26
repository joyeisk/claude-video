import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';
import {ReelExcavator, EXCAVATOR_FRAMES} from './reels/Excavator';
import {ReelLambat, LAMBAT_FRAMES} from './reels/Lambat';
import {ReelRfi, RFI_FRAMES} from './reels/Rfi';
import {ReelDefect, DEFECT_FRAMES} from './reels/Defect';
import {ReelManpower, MANPOWER_FRAMES} from './reels/Manpower';
import {ReelMalam, MALAM_FRAMES} from './reels/Malam';
import {ReelDenda, DENDA_FRAMES} from './reels/Denda';
import {ReelNcr, NCR_FRAMES} from './reels/Ncr';
import {ReelSubcon, SUBCON_FRAMES} from './reels/Subcon';
import {ReelBlok, BLOK_FRAMES} from './reels/Blok';
import {ReelTunggu, TUNGGU_FRAMES} from './reels/Tunggu';
import {ReelKonkrit, KONKRIT_FRAMES} from './reels/Konkrit';
import {ReelGambar, GAMBAR_FRAMES} from './reels/Gambar';
import {ReelBersepah, BERSEPAH_FRAMES} from './reels/Bersepah';
import {ReelSerahan, SERAHAN_FRAMES} from './reels/Serahan';

const v = {fps: 30, width: 1080, height: 1920} as const;

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="NaailPromo" component={NaailPromo} durationInFrames={TOTAL_FRAMES} {...v} />
			<Composition id="ReelExcavator" component={ReelExcavator} durationInFrames={EXCAVATOR_FRAMES} {...v} />
			<Composition id="ReelLambat" component={ReelLambat} durationInFrames={LAMBAT_FRAMES} {...v} />
			<Composition id="ReelRfi" component={ReelRfi} durationInFrames={RFI_FRAMES} {...v} />
			<Composition id="ReelDefect" component={ReelDefect} durationInFrames={DEFECT_FRAMES} {...v} />
			<Composition id="ReelManpower" component={ReelManpower} durationInFrames={MANPOWER_FRAMES} {...v} />
			<Composition id="ReelMalam" component={ReelMalam} durationInFrames={MALAM_FRAMES} {...v} />
			<Composition id="ReelDenda" component={ReelDenda} durationInFrames={DENDA_FRAMES} {...v} />
			<Composition id="ReelNcr" component={ReelNcr} durationInFrames={NCR_FRAMES} {...v} />
			<Composition id="ReelSubcon" component={ReelSubcon} durationInFrames={SUBCON_FRAMES} {...v} />
			<Composition id="ReelBlok" component={ReelBlok} durationInFrames={BLOK_FRAMES} {...v} />
			<Composition id="ReelTunggu" component={ReelTunggu} durationInFrames={TUNGGU_FRAMES} {...v} />
			<Composition id="ReelKonkrit" component={ReelKonkrit} durationInFrames={KONKRIT_FRAMES} {...v} />
			<Composition id="ReelGambar" component={ReelGambar} durationInFrames={GAMBAR_FRAMES} {...v} />
			<Composition id="ReelBersepah" component={ReelBersepah} durationInFrames={BERSEPAH_FRAMES} {...v} />
			<Composition id="ReelSerahan" component={ReelSerahan} durationInFrames={SERAHAN_FRAMES} {...v} />
		</>
	);
};
