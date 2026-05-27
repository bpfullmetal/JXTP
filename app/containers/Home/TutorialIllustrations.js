/**
 * Onboarding illustrations — camera & layered frames in app brand colors.
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BRAND_ORANGE, BRAND_TEAL, TUTORIAL_CAMERA_COLOR, TUTORIAL_UPPER_LAYER_OPACITY } from './tutorialTheme';

/** Photo frame aspect used in the mountain scene artwork. */
export const FRAME_ASPECT = 56 / 86;
export const CAMERA_ASPECT = 54 / 74;

const MOUNTAIN_PATH =
  'M8 52 L28 28 L44 40 L58 22 L78 52 Z M52 18 A8 8 0 1 1 52 17.99 Z';

function FrameWithScene({ width, height, color }) {
  return (
    <View style={{ width, height, backgroundColor: color, overflow: 'hidden' }}>
      <Svg width={width} height={height} viewBox="0 0 86 56" preserveAspectRatio="xMidYMid meet">
        <Path d={MOUNTAIN_PATH} fill="#FFFFFF" opacity={0.95} />
      </Svg>
    </View>
  );
}

export function getLayerStackDimensions(count, frameWidth) {
  const frameHeight = frameWidth * FRAME_ASPECT;
  const stackOffset = count === 2 ? 12 : 10;
  const width = frameWidth + (count === 4 ? 24 : 8);
  const height = frameHeight + stackOffset * (count - 1);

  return { width, height, frameWidth, frameHeight, stackOffset };
}

export function TutorialColorBar({ width }) {
  const segment = width / 3;
  return (
    <View style={{ width, height: 6, flexDirection: 'row' }}>
      <View style={{ width: segment, height: 6, backgroundColor: BRAND_TEAL }} />
      <View style={{ width: segment, height: 6, backgroundColor: '#0E9B92' }} />
      <View style={{ width: segment, height: 6, backgroundColor: BRAND_ORANGE }} />
    </View>
  );
}

export function getCameraDimensions(width) {
  return {
    width,
    height: width * CAMERA_ASPECT,
  };
}

export function TutorialCameraIcon({ width = 74 }) {
  const height = width * CAMERA_ASPECT;

  return (
    <Svg width={width} height={height} viewBox="0 0 74 54" fill="none">
      <Path
        d="M58 11.5H69.5C71 11.6667 74 13.1 74 17.5V47C74 48.5981 73.1 52.0354 69.5 53C65.9 53.9646 25.6667 53.4019 6 53C4 52.8333 0 51.4 0 47V17.5C0.166667 15.5 1.6 11.5 6 11.5H16.5L23 0H51L58 11.5ZM37 16.5C28.1634 16.5 21 23.6634 21 32.5C21 41.3366 28.1634 48.5 37 48.5C45.8366 48.5 53 41.3366 53 32.5C53 23.6634 45.8366 16.5 37 16.5ZM28 5.5V10.5H46V5.5H28Z"
        fill={TUTORIAL_CAMERA_COLOR}
      />
      <Path
        d="M37 20.5C43.6274 20.5 49 25.8726 49 32.5C49 39.1274 43.6274 44.5 37 44.5C30.3726 44.5 25 39.1274 25 32.5C25 32.0336 25.0273 31.5736 25.0791 31.1211L36.5 32L32.6533 21.3154C34.0015 20.7911 35.4665 20.5 37 20.5Z"
        fill={TUTORIAL_CAMERA_COLOR}
      />
    </Svg>
  );
}

export function TutorialLayerStack({ count = 2, frameWidth = 120 }) {
  const { width, height, frameHeight, stackOffset } = getLayerStackDimensions(count, frameWidth);

  const frames =
    count === 2
      ? [
          { color: BRAND_ORANGE, left: 8, top: 0, w: frameWidth, h: frameHeight },
          { color: BRAND_TEAL, left: 0, top: stackOffset, w: frameWidth, h: frameHeight },
        ]
      : [
          { color: BRAND_ORANGE, left: 24, top: 0, w: frameWidth, h: frameHeight },
          { color: BRAND_TEAL, left: 16, top: stackOffset, w: frameWidth, h: frameHeight },
          { color: BRAND_ORANGE, left: 8, top: stackOffset * 2, w: frameWidth, h: frameHeight },
          { color: BRAND_TEAL, left: 0, top: stackOffset * 3, w: frameWidth, h: frameHeight },
        ];

  return (
    <View style={{ width, height }}>
      {frames.map((frame, index) => (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: frame.left,
            top: frame.top,
            width: frame.w,
            height: frame.h,
            opacity: index === 0 ? 1 : TUTORIAL_UPPER_LAYER_OPACITY,
          }}
        >
          <FrameWithScene width={frame.w} height={frame.h} color={frame.color} />
        </View>
      ))}
    </View>
  );
}
