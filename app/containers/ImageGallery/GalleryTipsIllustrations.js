/**
 * Simple tip graphics for the gallery tips modal.
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { BRAND_ORANGE, BRAND_TEAL, TUTORIAL_INK } from '../Home/tutorialTheme';

const W = 72;
const H = 56;

function Frame({ children, x = 8, y = 6, w = 40, h = 44 }) {
  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Rect x={x} y={y} width={w} height={h} rx={2} fill={BRAND_ORANGE} opacity={0.35} />
        <Rect
          x={x + 2}
          y={y + 2}
          width={w - 4}
          height={h - 4}
          rx={1}
          fill="#FFFFFF"
          stroke={BRAND_TEAL}
          strokeWidth={1.5}
        />
        {children}
      </Svg>
    </View>
  );
}

/** First tip art (user SVG). RN has no CSS mix-blend-mode; black layer approximates color-burn. */
const TIP_BLACK_VIEW_W = 72;
const TIP_BLACK_VIEW_H = Math.round((107 / 150) * TIP_BLACK_VIEW_W);

export function TipGraphicBlackLayer() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg
        width={TIP_BLACK_VIEW_W}
        height={TIP_BLACK_VIEW_H}
        viewBox="0 0 150 107"
        preserveAspectRatio="xMidYMid meet"
      >
        <Rect y={18} width={133} height={89} fill="#F1592A" />
        <Path d="M59 57.5L10 98H121L89 72L73.5 82L59 57.5Z" fill="white" />
        <Circle cx={22.5} cy={41.5} r={12.5} fill="white" />
        {/* Original: fill black + mix-blend-mode:color-burn */}
        <Rect x={16} width={134} height={90} fill="#000000" opacity={0.58} />
      </Svg>
    </View>
  );
}

export function TipGraphicOpacityAlign() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg
        width={W}
        height={Math.round((89 / 133) * W)}
        viewBox="0 0 133 89"
        preserveAspectRatio="xMidYMid meet"
      >
        <Rect width={133} height={89} fill="#13A89E" />
        <Path d="M59 39.5L10 80H121L89 54L73.5 64L59 39.5Z" fill="white" />
        <Circle cx={22.5} cy={23.5} r={12.5} fill="white" />
        <Path d="M62 32.5L13 73H124L92 47L76.5 57L62 32.5Z" fill="white" opacity={0.38} />
        <Circle cx={25.5} cy={16.5} r={12.5} fill="white" opacity={0.38} />
      </Svg>
    </View>
  );
}

export function TipGraphicPngCutout() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg
        width={W}
        height={Math.round((99 / 143) * W)}
        viewBox="0 0 143 99"
        preserveAspectRatio="xMidYMid meet"
      >
        <Rect y={10} width={133} height={89} fill={BRAND_ORANGE} />
        {/* Original uses mix-blend-mode:multiply; RN SVG doesn't support it.
            Approximate "multiply" by drawing the path in a much darker teal instead of using opacity. */}
        <Path
          d="M143 89H10V0H143V89ZM20 80H131L99 54L83.5 64L69 39.5L20 80ZM32.5 11C25.5964 11 20 16.5964 20 23.5C20 30.4036 25.5964 36 32.5 36C39.4036 36 45 30.4036 45 23.5C45 16.5964 39.4036 11 32.5 11Z"
          fill="#123B1A"
          opacity={1}
        />
      </Svg>
    </View>
  );
}

export function TipGraphicBlendModes() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg width={W} height={H} viewBox="0 0 118 102" preserveAspectRatio="xMidYMid meet">
        <Rect width={118} height={79} fill={BRAND_TEAL} />

        <Path
          d="M52.2613 35L9 71H107L78.7477 47.8889L65.0631 56.7778L52.2613 35Z"
          fill="white"
        />
        <Circle cx={20} cy={21} r={11} fill="white" />

        {/* RN SVG doesn't support mix-blend-mode; use baked result colors per mode. */}
        <Circle cx={19.5} cy={92.5} r={9.5} fill={BRAND_TEAL} />
        <Circle cx={27.5} cy={92.5} r={9.5} fill="#123B1A" />
        <Circle cx={53.5} cy={92.5} r={9.5} fill={BRAND_TEAL} />
        <Circle cx={61.5} cy={92.5} r={9.5} fill="#DE4F74" />
        <Circle cx={87.5} cy={92.5} r={9.5} fill={BRAND_TEAL} />
        <Circle cx={95.5} cy={92.5} r={9.5} fill="#E57534" />
      </Svg>
    </View>
  );
}

export function TipGraphicFrameShot() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg width={W} height={Math.round((84 / 126) * W)} viewBox="0 0 126 84" preserveAspectRatio="xMidYMid meet">
        {/* Original SVG used a mask; in our case the mask is just a full-size rect, so we can flatten it. */}
        <Rect width={126} height={84} fill={BRAND_ORANGE} />

        <Path
          d="M51.7063 24.7749L-24.5391 88.0109H148.18L98.3871 47.4149L74.2687 63.0288L51.7063 24.7749Z"
          fill="white"
        />
        <Circle cx={9.43828} cy={10.3821} r={23.5955} fill="white" />
      </Svg>
    </View>
  );
}

export function TipGraphicLayers() {
  return (
    <View style={{ width: W, height: H, justifyContent: 'center' }}>
      <Svg width={W} height={Math.round((109 / 153) * W)} viewBox="0 0 153 109" preserveAspectRatio="xMidYMid meet">
        <Rect y={20} width={133} height={89} fill={BRAND_TEAL} />
        <Path d="M59 59.5L10 100H121L89 74L73.5 84L59 59.5Z" fill="white" />
        <Circle cx={22.5} cy={43.5} r={12.5} fill="white" />

        <Rect x={10} y={10} width={133} height={89} fill={BRAND_ORANGE} />
        <Path d="M69 49.5L20 90H131L99 64L83.5 74L69 49.5Z" fill="white" />
        <Circle cx={32.5} cy={33.5} r={12.5} fill="white" />

        <Rect
          x={21.5}
          y={1.5}
          width={130}
          height={86}
          fill="none"
          stroke="black"
          strokeWidth={3}
          strokeDasharray="10 12"
        />
      </Svg>
    </View>
  );
}

const GRAPHICS = {
  blackLayer: TipGraphicBlackLayer,
  opacityAlign: TipGraphicOpacityAlign,
  pngCutout: TipGraphicPngCutout,
  blendModes: TipGraphicBlendModes,
  frameShot: TipGraphicFrameShot,
  layers: TipGraphicLayers,
};

export function TipIllustration({ type }) {
  const Graphic = GRAPHICS[type];
  if (!Graphic) {
    return <View style={{ width: W, height: H }} />;
  }
  return <Graphic />;
}
