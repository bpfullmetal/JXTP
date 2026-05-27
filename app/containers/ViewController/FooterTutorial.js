/**
 * Footer-aligned tutorial callouts (up to three columns with -OR- between).
 */

import React from 'react';
import { Dimensions, Text, View } from 'react-native';

import { styles } from './styles';

const deviceWidth = Dimensions.get('window').width;
const isSmallDevice = Dimensions.get('window').height < 800;

function SpeechBubble({ lines, bubbleColor }) {
  return (
    <View style={styles.tutorialBubbleColumn}>
      <View style={[styles.tutorialBubble, { backgroundColor: bubbleColor }]}>
        {lines.map((line) => (
          <Text key={line} style={styles.tutorialBubbleText}>
            {line}
          </Text>
        ))}
      </View>
      <View style={[styles.tutorialBubbleTail, { borderTopColor: bubbleColor }]} />
    </View>
  );
}

export function FooterTutorial({
  leftLines,
  centerLines,
  rightLines,
  bubbleColor,
  orColor,
  orBetween = 'centerRight',
}) {
  const showOr =
    (leftLines?.length && centerLines?.length) ||
    (centerLines?.length && rightLines?.length) ||
    (leftLines?.length && rightLines?.length);
  const orLeft =
    orBetween === 'leftCenter'
      ? deviceWidth / 3
      : orBetween === 'leftRight'
        ? deviceWidth / 2
        : (deviceWidth * 2) / 3;

  return (
    <View style={styles.tutorialShootWrapper} pointerEvents="none">
      <View style={styles.tutorialShootRow}>
        <View style={styles.tutorialShootColumn}>
          {leftLines?.length ? <SpeechBubble lines={leftLines} bubbleColor={bubbleColor} /> : null}
        </View>
        <View style={styles.tutorialShootColumn}>
          {centerLines?.length ? <SpeechBubble lines={centerLines} bubbleColor={bubbleColor} /> : null}
        </View>
        <View style={styles.tutorialShootColumn}>
          {rightLines?.length ? <SpeechBubble lines={rightLines} bubbleColor={bubbleColor} /> : null}
        </View>
        {showOr && (
          <View
            style={[
              styles.tutorialOrAnchor,
              { left: orLeft, transform: [{ translateX: isSmallDevice ? -18 : -19 }] },
            ]}>
            <View style={[styles.tutorialOrCircle, { backgroundColor: orColor }]}>
              <Text style={styles.tutorialOrText}>-OR-</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export default FooterTutorial;
