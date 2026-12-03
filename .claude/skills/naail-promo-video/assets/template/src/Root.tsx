import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';

export const RemotionRoot: React.FC = () => {
	return (
		<Composition
			id="NaailPromo"
			component={NaailPromo}
			durationInFrames={TOTAL_FRAMES}
			fps={30}
			width={1080}
			height={1920}
		/>
	);
};
