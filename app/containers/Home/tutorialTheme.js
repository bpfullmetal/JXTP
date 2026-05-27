import { Platform } from 'react-native';

export const BRAND_TEAL = '#12A89F';
export const BRAND_ORANGE = '#F1592B';
export const BRAND_GREEN = '#0E9B92';
export const TUTORIAL_INK = '#4A4A4A';
export const TUTORIAL_CAMERA_COLOR = '#464746';
export const TUTORIAL_BG = '#F7F7F7';

/** Upper layers in tutorial graphics — visible overlap while still suggesting transparency. */
export const TUTORIAL_UPPER_LAYER_OPACITY = 0.88;

export const tutorialTextStyle = {
  color: TUTORIAL_INK,
  fontSize: 14,
  letterSpacing: 0.4,
  lineHeight: 18,
  ...(Platform.OS === 'ios'
    ? { fontFamily: 'AvenirNextCondensed-Medium' }
    : { fontFamily: 'sans-serif-condensed', fontWeight: '500' }),
};
