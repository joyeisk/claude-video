import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';
import {EduRekod, REKOD_FRAMES} from './edu/Rekod';
import {EduProgress, PROGRESS_FRAMES} from './edu/Progress';

const vertical = {fps: 30, width: 1080, height: 1920} as const;

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="NaailPromo" component={NaailPromo} durationInFrames={TOTAL_FRAMES} {...vertical} />
			<Composition id="EduRekod" component={EduRekod} durationInFrames={REKOD_FRAMES} {...vertical} />
			<Composition id="EduProgress" component={EduProgress} durationInFrames={PROGRESS_FRAMES} {...vertical} />
		</>
	);
};
