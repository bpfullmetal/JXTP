/**
 * First-launch tutorial — live text & brand illustrations (replaces screen_home.png).
 */

import React from 'react';
import { Dimensions, ScrollView, Text, View } from 'react-native';

import {
  TutorialCameraIcon,
  TutorialColorBar,
  TutorialLayerStack,
  getCameraDimensions,
  getLayerStackDimensions,
} from './TutorialIllustrations';
import { tutorialTextStyle } from './tutorialTheme';
import { styles } from './styles';

const deviceWidth = Dimensions.get('window').width;
const CAMERA_WIDTH = deviceWidth * 0.28;
const CAMERA_SIZE = getCameraDimensions(CAMERA_WIDTH);
const FRAME_WIDTH = deviceWidth * 0.34;
const LAYERS2_SIZE = getLayerStackDimensions(2, FRAME_WIDTH);
const LAYERS4_SIZE = getLayerStackDimensions(4, FRAME_WIDTH);

const STEPS = [
  {
    key: 'photo',
    label: 'TAKE OR UPLOAD A PHOTO',
    textSide: 'right',
    illustration: 'camera',
    illustrationHeight: CAMERA_SIZE.height + 8,
  },
  {
    key: 'layer',
    label: 'JUXTAPOSE A LAYER',
    textSide: 'left',
    illustration: 'layers2',
    illustrationHeight: LAYERS2_SIZE.height + 8,
  },
  {
    key: 'again',
    label: 'JUXTAPOSE AGAIN & AGAIN',
    textSide: 'right',
    illustration: 'layers4',
    illustrationHeight: LAYERS4_SIZE.height + 8,
  },
];

function StepText({ label, align }) {
  return (
    <View style={[styles.stepTextBlock, align === 'left' ? styles.stepTextLeft : styles.stepTextRight]}>
      <Text
        style={[tutorialTextStyle, styles.stepText, align === 'left' ? styles.stepTextAlignRight : styles.stepTextAlignLeft]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.72}
      >
        {label}
      </Text>
    </View>
  );
}

function StepIllustration({ type }) {
  if (type === 'camera') {
    return <TutorialCameraIcon width={CAMERA_WIDTH} />;
  }
  if (type === 'layers2') {
    return <TutorialLayerStack count={2} frameWidth={FRAME_WIDTH} />;
  }
  return <TutorialLayerStack count={4} frameWidth={FRAME_WIDTH} />;
}

function TutorialStep({ step }) {
  const textOnLeft = step.textSide === 'left';

  return (
    <View style={styles.stepBlock}>
      <View style={styles.stepRow}>
        <View style={styles.stepSide}>
          {textOnLeft ? <StepText label={step.label} align="left" /> : null}
        </View>
        <View style={styles.stepSide}>
          {!textOnLeft ? <StepText label={step.label} align="right" /> : null}
        </View>
      </View>

      <View style={[styles.stepIllustrationRow, { minHeight: step.illustrationHeight }]}>
        <StepIllustration type={step.illustration} />
      </View>
    </View>
  );
}

export function HomeTutorial() {
  return (
    <ScrollView
      style={styles.tutorialScroll}
      contentContainerStyle={styles.tutorialScrollContent}
      showsVerticalScrollIndicator={false}
    >
      <TutorialColorBar width={deviceWidth} />

      <View style={styles.tutorialBody}>
        {STEPS.map((step) => (
          <TutorialStep key={step.key} step={step} />
        ))}
      </View>
    </ScrollView>
  );
}

export default HomeTutorial;
