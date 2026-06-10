/**
 * Thumbnail strip + opacity slider for stacked image layers.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';

import EyeOutlineIcon from './EyeOutlineIcon';
import images from 'images';
import { SEEN_ADJUST_OPACITY_HINT_KEY } from './constants';
import { styles } from './styles';

function LayerThumbnailList({ layers, selectedLayerId, onSelectLayer, vertical = false, scrollHeight }) {
  return (
    <ScrollView
      horizontal={!vertical}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={vertical && scrollHeight ? { maxHeight: scrollHeight } : null}
      contentContainerStyle={
        vertical ? styles.layerThumbnailScrollVertical : styles.layerThumbnailScroll
      }>
      {layers.map((layer, index) => {
        const isSelectable = index > 0;
        const isSelected = isSelectable && layer.id === selectedLayerId;

        return (
          <TouchableOpacity
            key={layer.id}
            onPress={isSelectable ? () => onSelectLayer(layer.id) : undefined}
            disabled={!isSelectable}
            activeOpacity={isSelectable ? 0.7 : 1}
            style={[
              styles.layerThumbnail,
              vertical && styles.layerThumbnailVertical,
              isSelected && styles.layerThumbnailSelected,
              !isSelectable && styles.layerThumbnailBase,
              layer.hidden && styles.layerThumbnailHidden,
            ]}>
            <Image
              source={{ uri: layer.uri }}
              resizeMode="cover"
              style={[styles.layerThumbnailImage, layer.hidden && styles.layerThumbnailImageHidden]}
            />
            {layer.hidden && (
              <View style={styles.layerThumbnailHiddenBadge}>
                <EyeOutlineIcon size={vertical ? 14 : 18} color="#FFFFFF" hidden />
                <Text style={styles.layerThumbnailHiddenLabel}>Hidden</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function ImageLayerControls({
  layers = [],
  selectedLayerId,
  onSelectLayer,
  transparency,
  onTransparencyChange,
  opacitySliderDisabled = false,
  showThumbnails = true,
  showOpacitySlider = true,
  opacityHintEnabled = false,
  thumbnailPlacement = 'below',
  previewHeight,
}) {
  const showThumbnailStrip = showThumbnails && layers.length > 1;

  const hintEligible = opacityHintEnabled && showOpacitySlider && !opacitySliderDisabled;
  const [showOpacityHint, setShowOpacityHint] = useState(false);

  useEffect(() => {
    if (!hintEligible) {
      setShowOpacityHint(false);
      return undefined;
    }

    let cancelled = false;

    AsyncStorage.getItem(SEEN_ADJUST_OPACITY_HINT_KEY)
      .then((seen) => {
        if (!cancelled && seen !== '1') {
          setShowOpacityHint(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setShowOpacityHint(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hintEligible]);

  const dismissOpacityHint = useCallback(() => {
    setShowOpacityHint(false);
    AsyncStorage.setItem(SEEN_ADJUST_OPACITY_HINT_KEY, '1').catch(() => {});
  }, []);

  const handleSlidingStart = useCallback(() => {
    if (showOpacityHint) {
      dismissOpacityHint();
    }
  }, [showOpacityHint, dismissOpacityHint]);

  if (thumbnailPlacement === 'right' && showThumbnailStrip) {
    return (
      <View style={[styles.layerThumbnailColumn, previewHeight ? { height: previewHeight } : null]}>
        <LayerThumbnailList
          layers={layers}
          selectedLayerId={selectedLayerId}
          onSelectLayer={onSelectLayer}
          vertical
          scrollHeight={previewHeight}
        />
      </View>
    );
  }

  if (!showThumbnailStrip && !showOpacitySlider) {
    return null;
  }

  const sliderOptions = {
    minimumTrackTintColor: 'lightgrey',
    maximumTrackTintColor: 'darkgrey',
    style: styles.layerOpacitySlider,
  };

  return (
    <View style={styles.layerControlsWrapper}>
      {showThumbnailStrip && (
        <LayerThumbnailList
          layers={layers}
          selectedLayerId={selectedLayerId}
          onSelectLayer={onSelectLayer}
        />
      )}

      {showOpacitySlider && (
        <View style={styles.opacitySliderWrapper}>
          {showOpacityHint && (
            <Image
              source={images.adjustTrans}
              resizeMode="contain"
              style={styles.adjustTransTip}
              pointerEvents="none"
            />
          )}
          <View
            style={[
              styles.opacitySliderContainer,
              opacitySliderDisabled && styles.opacitySliderContainerDisabled,
            ]}>
            <Image source={images.transparent} resizeMode="contain" style={styles.transparencySliderImage} />
            <Slider
              value={transparency}
              disabled={opacitySliderDisabled}
              onSlidingStart={handleSlidingStart}
              onValueChange={onTransparencyChange}
              {...sliderOptions}
            />
            <Image source={images.opaque} resizeMode="contain" style={styles.transparencySliderImage} />
          </View>
        </View>
      )}
    </View>
  );
}

export default ImageLayerControls;
