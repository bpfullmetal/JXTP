/**
 * Tutorial on camera step with multiple images: add another or finish and blend.
 * Centered cluster (not aligned to footer columns) so labels stay ambiguous.
 */

import React from 'react';
import { Text, View } from 'react-native';

import { styles } from './styles';

function TutorialBlock({ lines, bubbleColor, showTail = true }) {
  return (
    <View style={styles.tutorialBubbleColumn}>
      <View style={[styles.tutorialBubble, { backgroundColor: bubbleColor }]}>
        {lines.map((line) => (
          <Text key={line} style={styles.tutorialBubbleText}>
            {line}
          </Text>
        ))}
      </View>
      {showTail && <View style={[styles.tutorialBubbleTail, { borderTopColor: bubbleColor }]} />}
    </View>
  );
}

export function PreviewTutorial() {
  return (
    <View style={styles.tutorialClusterWrapper} pointerEvents="none">
      <View style={styles.tutorialClusterRow}>
        <TutorialBlock lines={['ADD ANOTHER IMAGE']} bubbleColor="#F1592B" showTail={false} />
        <View style={styles.tutorialClusterOr}>
          <View style={[styles.tutorialOrCircle, { backgroundColor: '#12A89F' }]}>
            <Text style={styles.tutorialOrText}>-OR-</Text>
          </View>
        </View>
        <TutorialBlock lines={['FINISH &', 'BLEND IT']} bubbleColor="#F1592B" showTail />
      </View>
    </View>
  );
}

export default PreviewTutorial;
