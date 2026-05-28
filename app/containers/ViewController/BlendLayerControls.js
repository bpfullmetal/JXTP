/**
 * Per-layer opacity controls on the blend screen.
 */

import React, { useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Slider from '@react-native-community/slider';

import EyeOutlineIcon from './EyeOutlineIcon';
import TrashOutlineIcon from './TrashOutlineIcon';
import images from 'images';
import { DEFAULT_FIRST_IMAGE_TRANSPARENCY, DEFAULT_NEW_IMAGE_TRANSPARENCY } from './constants';
import { styles } from './styles';

export function BlendLayerControls({
  layers,
  onOpacityPreview,
  onOpacityChange,
  onToggleHidden,
  onDeleteLayer,
}) {
  const [draggingOpacity, setDraggingOpacity] = useState(null);

  if (!layers.length) {
    return null;
  }

  const sliderOptions = {
    minimumTrackTintColor: 'lightgrey',
    maximumTrackTintColor: 'darkgrey',
    style: styles.blendLayerOpacitySlider,
  };

  return (
    <View style={styles.blendLayersPanel}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.blendLayersScrollContent}>
        {layers.map((layer, index) => {
          const isBaseLayer = index === 0;
          const storedOpacity = isBaseLayer
            ? DEFAULT_FIRST_IMAGE_TRANSPARENCY
            : layer.transparency ?? DEFAULT_NEW_IMAGE_TRANSPARENCY;
          const layerOpacity =
            draggingOpacity?.index === index ? draggingOpacity.value : storedOpacity;

          return (
            <View key={layer.id} style={styles.blendLayerRow}>
              <View style={styles.blendLayerThumbnailWrap}>
                <Image
                  source={{ uri: layer.uri }}
                  resizeMode="cover"
                  style={[styles.blendLayerThumbnail, layer.hidden && styles.blendLayerThumbnailHidden]}
                />
                {layer.hidden && (
                  <View style={styles.blendLayerThumbnailHiddenBadge}>
                    <EyeOutlineIcon size={16} color="#FFFFFF" hidden />
                  </View>
                )}
              </View>
              <View style={styles.blendLayerRowBody}>
                <View style={styles.blendLayerRowHeader}>
                  <Text style={styles.blendLayerLabel}>Layer {index + 1}</Text>
                  {!isBaseLayer && (
                    <View style={styles.blendLayerActions}>
                      <TouchableOpacity
                        style={[
                          styles.blendLayerActionButton,
                          styles.blendLayerHideButton,
                          layer.hidden && styles.blendLayerHideButtonActive,
                        ]}
                        onPress={() => onToggleHidden(index)}
                        activeOpacity={0.7}>
                        <EyeOutlineIcon size={18} color="#FFFFFF" hidden={layer.hidden} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.blendLayerActionButton, styles.blendLayerDeleteButton]}
                        onPress={() => onDeleteLayer(index)}
                        activeOpacity={0.7}>
                        <TrashOutlineIcon size={18} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
                <View
                  style={[
                    styles.opacitySliderContainer,
                    isBaseLayer && styles.opacitySliderContainerDisabled,
                  ]}>
                  <Image source={images.transparent} resizeMode="contain" style={styles.transparencySliderImage} />
                  <Slider
                    value={layerOpacity}
                    disabled={isBaseLayer}
                    onValueChange={(value) => {
                      setDraggingOpacity({ index, value });
                      onOpacityPreview(index, value);
                    }}
                    onSlidingComplete={(value) => {
                      setDraggingOpacity(null);
                      onOpacityChange(index, value);
                    }}
                    {...sliderOptions}
                  />
                  <Image source={images.opaque} resizeMode="contain" style={styles.transparencySliderImage} />
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default BlendLayerControls;
