import {Composition} from 'remotion';
import {NaailPromo, TOTAL_FRAMES} from './NaailPromo';
import {SebelumLepas, SL_TOTAL} from './SebelumLepas';
import {TigaSoalan, TS_TOTAL} from './TigaSoalan';
import {BiasaAdvanced, BA_TOTAL} from './BiasaAdvanced';
import {ApaKauDapat, AD_TOTAL} from './ApaKauDapat';

const common = {fps: 30, width: 1080, height: 1920} as const;

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="NaailPromo" component={NaailPromo} durationInFrames={TOTAL_FRAMES} {...common} />
			<Composition id="SebelumLepas" component={SebelumLepas} durationInFrames={SL_TOTAL} {...common} />
			<Composition id="TigaSoalan" component={TigaSoalan} durationInFrames={TS_TOTAL} {...common} />
			<Composition id="BiasaAdvanced" component={BiasaAdvanced} durationInFrames={BA_TOTAL} {...common} />
			<Composition id="ApaKauDapat" component={ApaKauDapat} durationInFrames={AD_TOTAL} {...common} />
		</>
	);
};
