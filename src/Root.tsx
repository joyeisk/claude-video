import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';
import {MeetingStress, MS_FRAMES} from './MeetingStress';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="NaailPromo" component={NaailPromo} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="MeetingStress" component={MeetingStress} durationInFrames={MS_FRAMES} fps={30} width={1080} height={1920} />
		</>
	);
};
