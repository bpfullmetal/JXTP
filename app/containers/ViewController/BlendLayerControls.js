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

const SLIDER_STEP = 0.01;

const sliderOptions = {
  minimumTrackTintColor: 'lightgrey',
  maximumTrackTintColor: 'darkgrey',
  style: styles.blendLayerOpacitySlider,
  step: SLIDER_STEP,
};

/**
 * Owns drag state so parent preview updates do not re-control the Slider thumb.
 */
const BlendLayerOpacitySlider = React.memo(function BlendLayerOpacitySlider({
  layerIndex,
  storedOpacity,
  disabled,
  onPreviewRef,
  onChangeRef,
  onDragStartRef,
}) {
  const [dragValue, setDragValue] = useState(null);
  const sliderValue = dragValue != null ? dragValue : storedOpacity;

  return (
    <Slider
      value={sliderValue}
      disabled={disabled}
      onSlidingStart={() => {
        onDragStartRef.current?.();
      }}
      onValueChange={(value) => {
        setDragValue(value);
        onPreviewRef.current?.(layerIndex, value);
      }}
      onSlidingComplete={(value) => {
        onChangeRef.current?.(layerIndex, value);
        setDragValue(null);
      }}
      {...sliderOptions}
    />
  );
});

export function BlendLayerControls({
  layers,
  onOpacityDragStart,
  onOpacityPreview,
  onOpacityChange,
  onToggleHidden,
  onDeleteLayer,
}) {
  const onPreviewRef = React.useRef(onOpacityPreview);
  const onChangeRef = React.useRef(onOpacityChange);
  const onDragStartRef = React.useRef(onOpacityDragStart);

  onPreviewRef.current = onOpacityPreview;
  onChangeRef.current = onOpacityChange;
  onDragStartRef.current = onOpacityDragStart;

  if (!layers.length) {
    return null;
  }

  return (
    <View style={styles.blendLayersPanel}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.blendLayersScrollContent}>
        {layers.map((layer, index) => {
          const isBaseLayer = index === 0;
          const storedOpacity = isBaseLayer
            ? DEFAULT_FIRST_IMAGE_TRANSPARENCY
            : layer.transparency ?? DEFAULT_NEW_IMAGE_TRANSPARENCY;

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
                  <BlendLayerOpacitySlider
                    layerIndex={index}
                    storedOpacity={storedOpacity}
                    disabled={isBaseLayer}
                    onPreviewRef={onPreviewRef}
                    onChangeRef={onChangeRef}
                    onDragStartRef={onDragStartRef}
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
