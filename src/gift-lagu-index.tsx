import {Composition, registerRoot, Still} from 'remotion';
import {Cover, GiftLagu, TOTAL} from './GiftLagu';

// Own entry point, so rendering it does not load NaailPromo's web fonts.
registerRoot(() => (
	<>
		<Composition id="GiftLagu" component={GiftLagu} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
		<Still id="Cover" component={Cover} width={1080} height={1920} />
	</>
));
