/**
 * Gallery tips and tricks modal.
 */

import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { TipIllustration } from './GalleryTipsIllustrations';
import { styles } from './styles';

export const GALLERY_TIPS = [
  {
    id: 'black-layer',
    graphic: 'blackLayer',
    text:
      'Try taking a black picture as your second image and see how it interacts with the filters.',
  },
  {
    id: 'opacity-align',
    graphic: 'opacityAlign',
    text:
      'Use opacity to line up your shot based on another photo — for instance, if you are trying to pose like a famous painting.',
  },
  {
    id: 'png-cutout',
    graphic: 'pngCutout',
    text: 'Try uploading PNGs where blocks of the image have been removed for unexpected blends.',
  },
  {
    id: 'blend-modes',
    graphic: 'blendModes',
    text: 'On the blend screen, swipe through filters. Multiply and Invert often give the most dramatic results.',
  },
  {
    id: 'frame-shot',
    graphic: 'frameShot',
    text: 'Before tapping USE, pinch and pan to zoom, and tap the rotate control to frame your layer.',
  },
  {
    id: 'layers',
    graphic: 'layers',
    text: 'Add several layers, then hide individual ones with the eye icon while you tune opacity and blends.',
  },
];

export function GalleryTipsModal({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.tipsModalBackdrop}>
        <View style={styles.tipsModalCard}>
          <Text style={styles.tipsModalTitle}>Tips and tricks</Text>

          <ScrollView
            style={styles.tipsModalScroll}
            contentContainerStyle={styles.tipsModalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {GALLERY_TIPS.map((tip) => (
              <View key={tip.id} style={styles.tipsRow}>
                <TipIllustration type={tip.graphic} />
                <Text style={styles.tipsRowText}>{tip.text}</Text>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.tipsModalCloseButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.tipsModalCloseText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default GalleryTipsModal;
