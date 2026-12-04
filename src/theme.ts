import {loadFont} from '@remotion/google-fonts/Inter';

const {fontFamily} = loadFont('normal', {
	weights: ['500', '700', '800', '900'],
	subsets: ['latin'],
});

export const FONT = `${fontFamily}, "Noto Color Emoji", sans-serif`;

// Colours taken from the NAAIL logo and the workbook's own styles.
export const C = {
	navy: '#0B1A3A',
	navyDeep: '#06112A',
	navyCard: '#10263E',
	green: '#11914A',
	greenBright: '#22C55E',
	teal: '#00A6A7',
	orange: '#F2A45D',
	red: '#EF4444',
	white: '#FFFFFF',
	muted: '#9FB3C8',
	line: 'rgba(255,255,255,0.12)',
};
