import {Composition, registerRoot} from 'remotion';
import {GELAK_FRAMES, JanganGelak} from './JanganGelak';

// Own entry point, so rendering it does not load NaailPromo's web fonts.
registerRoot(() => (
	<Composition id="JanganGelak" component={JanganGelak} durationInFrames={GELAK_FRAMES} fps={30} width={1080} height={1920} />
));
