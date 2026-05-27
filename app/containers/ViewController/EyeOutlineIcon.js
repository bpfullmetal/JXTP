/**
 * Outline eye icons for layer visibility toggle (open / hidden).
 */

import React from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { VECTOR_ICON_VIEWBOX, vectorStrokeProps } from './vectorIconStroke';

function EyeOpenIcon({ size, color }) {
  const stroke = vectorStrokeProps(color);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VECTOR_ICON_VIEWBOX} ${VECTOR_ICON_VIEWBOX}`}>
      <Path
        d="M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Z"
        {...stroke}
      />
      <Circle cx="128" cy="128" r="40" {...stroke} />
    </Svg>
  );
}

function EyeClosedIcon({ size, color }) {
  const stroke = vectorStrokeProps(color);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VECTOR_ICON_VIEWBOX} ${VECTOR_ICON_VIEWBOX}`}>
      <Line x1="48" y1="40" x2="208" y2="216" {...stroke} />
      <Path d="M154.91,157.6a40,40,0,0,1-53.82-59.2" {...stroke} />
      <Path d="M135.53,88.71a40,40,0,0,1,32.3,35.53" {...stroke} />
      <Path
        d="M208.61,169.1C230.41,149.58,240,128,240,128S208,56,128,56a126,126,0,0,0-20.68,1.68"
        {...stroke}
      />
      <Path
        d="M74,68.6C33.23,89.24,16,128,16,128s32,72,112,72a118.05,118.05,0,0,0,54-12.6"
        {...stroke}
      />
    </Svg>
  );
}

export function EyeOutlineIcon({ size = 22, color = '#FFFFFF', hidden = false }) {
  if (hidden) {
    return <EyeClosedIcon size={size} color={color} />;
  }

  return <EyeOpenIcon size={size} color={color} />;
}

export default EyeOutlineIcon;
