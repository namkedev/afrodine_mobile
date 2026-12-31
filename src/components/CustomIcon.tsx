import React from 'react';
import {papillon} from './papillon';

// require() défensif : tant que l'app native n'a pas été rebuild avec react-native-svg,
// IconWrapper retombe sur Ionicons au lieu de faire planter le bundle.
let Svg: any = null;
let Path: any = null;
try {
  const svgLib = require('react-native-svg');
  Svg = svgLib.default ?? svgLib.Svg;
  Path = svgLib.Path;
} catch (_) {
  Svg = null;
}

/** Dessin Papillon correspondant au nom Ionicons, ou null s'il n'existe pas. */
export const renderPapillon = (name: string, size: number, color: string, style?: any) => {
  const icon = Svg && Path ? papillon(name) : undefined;
  if (!icon) return null;
  return (
    <Svg width={size} height={size} viewBox={icon.viewBox} style={style}>
      {icon.paths.map(p => (
        <Path key={p.d} d={p.d} fill={color} fillRule={p.evenodd ? 'evenodd' : 'nonzero'} clipRule={p.evenodd ? 'evenodd' : 'nonzero'} />
      ))}
    </Svg>
  );
};
