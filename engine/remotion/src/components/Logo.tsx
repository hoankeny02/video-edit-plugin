import {Img, staticFile} from 'remotion';
import type {Brand} from '../types';

export const Logo: React.FC<{logo: NonNullable<Brand['logo']>}> = ({logo}) => {
	const [v, h] = logo.position.split('-');
	return (
		<Img
			src={staticFile(logo.file)}
			style={{
				position: 'absolute',
				width: logo.width,
				opacity: logo.opacity,
				[v]: logo.margin + (v === 'top' ? 40 : 0),
				[h]: logo.margin,
			}}
		/>
	);
};
