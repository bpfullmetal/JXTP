/**
 * Outline trash icon for layer delete control.
 */

import React from 'react';
import Svg, { Line, Path } from 'react-native-svg';

import { VECTOR_ICON_VIEWBOX, vectorStrokeProps } from './vectorIconStroke';

export function TrashOutlineIcon({ size = 22, color = '#FFFFFF' }) {
  const stroke = vectorStrokeProps(color);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VECTOR_ICON_VIEWBOX} ${VECTOR_ICON_VIEWBOX}`}>
      <Line x1="216" y1="56" x2="40" y2="56" {...stroke} />
      <Line x1="104" y1="104" x2="104" y2="168" {...stroke} />
      <Line x1="152" y1="104" x2="152" y2="168" {...stroke} />
      <Path d="M200,56V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V56" {...stroke} />
      <Path d="M168,56V40a16,16,0,0,0-16-16H104A16,16,0,0,0,88,40V56" {...stroke} />
    </Svg>
  );
}

export default TrashOutlineIcon;
