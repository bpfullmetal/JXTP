/**
 * Single tutorial above UPLOAD + camera after the first image is saved (USE).
 */

import React from 'react';
import { Text, View } from 'react-native';

import { styles } from './styles';

export function AddAnotherTutorial() {
  return (
    <View style={styles.tutorialAddAnotherWrapper} pointerEvents="none">
      <View style={styles.tutorialBubbleColumn}>
        <View style={[styles.tutorialBubble, { backgroundColor: '#F1592B' }]}>
          <Text style={styles.tutorialBubbleText}>ADD ANOTHER IMAGE</Text>
        </View>
      </View>
    </View>
  );
}

export default AddAnotherTutorial;
