import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';
import {GayaRujukan, GAYA_TOTAL} from './GayaRujukan';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="NaailPromo"
				component={NaailPromo}
				durationInFrames={TOTAL_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="GayaRujukan"
				component={GayaRujukan}
				durationInFrames={GAYA_TOTAL}
				fps={30}
				width={1080}
				height={1920}
			/>
		</>
	);
};
