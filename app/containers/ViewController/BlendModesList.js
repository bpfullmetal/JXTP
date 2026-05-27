/**
 *
 * Blend Modes List
 *
 */

import React, { useCallback, useRef } from 'react';
import { Animated, Image, Text, TouchableWithoutFeedback, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import images from 'images';
import { styles } from './styles';

export const BLEND_MODE_TYPES = {
  BLEND_NORMAL: 'normal',
  BLEND_MULTIPLY: 'multiply',
  BLEND_COLOR_BURN: 'color-burn',
  BLEND_DARKEN: 'darken',
  BLEND_LIGHTEN: 'lighten',
  BLEND_INVERT: 'invert',
  BLEND_EXCLUSION: 'exclusion',
  BLEND_OVERLAY: 'overlay',
  BLEND_SCREEN: 'screen',
  BLEND_SHARP: 'sharp',
  BLEND_STEEP: 'steep',
  BLEND_EMBER: 'ember',
  BLEND_GLEAM: 'gleam',
  BLEND_DOWN: 'down',
  BLEND_HUE: 'hue',
  BLEND_COLOR: 'color',
};

/** Display names for each mode (edit here to change labels under icons). */
export const BLEND_MODE_LABELS = {
  [BLEND_MODE_TYPES.BLEND_NORMAL]: 'Normal',
  [BLEND_MODE_TYPES.BLEND_MULTIPLY]: 'Multiply',
  [BLEND_MODE_TYPES.BLEND_COLOR_BURN]: 'Color Burn',
  [BLEND_MODE_TYPES.BLEND_DARKEN]: 'Darken',
  [BLEND_MODE_TYPES.BLEND_LIGHTEN]: 'Lighten',
  [BLEND_MODE_TYPES.BLEND_INVERT]: 'Invert',
  [BLEND_MODE_TYPES.BLEND_EXCLUSION]: 'Exclusion',
  [BLEND_MODE_TYPES.BLEND_OVERLAY]: 'Overlay',
  [BLEND_MODE_TYPES.BLEND_SCREEN]: 'Screen',
  [BLEND_MODE_TYPES.BLEND_SHARP]: 'Luminosity',
  [BLEND_MODE_TYPES.BLEND_STEEP]: 'Saturation',
  [BLEND_MODE_TYPES.BLEND_EMBER]: 'Hard Light',
  [BLEND_MODE_TYPES.BLEND_GLEAM]: 'Plus',
  [BLEND_MODE_TYPES.BLEND_DOWN]: 'Difference',
  [BLEND_MODE_TYPES.BLEND_HUE]: 'Hue',
  [BLEND_MODE_TYPES.BLEND_COLOR]: 'Color',
};

export const MIX_BLEND_MODES = [
  {
    mode: BLEND_MODE_TYPES.BLEND_NORMAL,
    image: images.blendNormal,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_NORMAL],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_MULTIPLY,
    image: images.blendMultiply,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_MULTIPLY],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_COLOR_BURN,
    image: images.blendBurn,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_COLOR_BURN],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_DARKEN,
    image: images.blendDarken,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_DARKEN],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_LIGHTEN,
    image: images.blendLighten,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_LIGHTEN],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_INVERT,
    image: images.blendInvert,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_INVERT],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_EXCLUSION,
    image: images.blendExclude,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_EXCLUSION],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_OVERLAY,
    image: images.blendOverlay,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_OVERLAY],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_SCREEN,
    image: images.blendScreen,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_SCREEN],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_SHARP,
    image: images.blendSharp,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_SHARP],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_STEEP,
    image: images.blendSteep,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_STEEP],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_EMBER,
    image: images.blendEmber,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_EMBER],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_GLEAM,
    image: images.blendGleam,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_GLEAM],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_DOWN,
    image: images.blendDown,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_DOWN],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_HUE,
    image: images.blendHue,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_HUE],
  },
  {
    mode: BLEND_MODE_TYPES.BLEND_COLOR,
    image: images.blendColor,
    label: BLEND_MODE_LABELS[BLEND_MODE_TYPES.BLEND_COLOR],
  },
];

const BLEND_ITEM_WIDTH = 76;
const BLEND_ITEM_HEIGHT = 80;
const BLEND_LIST_PADDING = 4;
const BLEND_SELECTOR_WIDTH = 30;
/** Center the short bar under the filter name. */
const BLEND_SELECTOR_OFFSET = (BLEND_ITEM_WIDTH - BLEND_SELECTOR_WIDTH) / 2;
/** Grey indicator sits below the label at the bottom of each cell. */
const BLEND_SELECTOR_TOP = BLEND_LIST_PADDING + BLEND_ITEM_HEIGHT - 5;

export function BlendModesList({ onBlendModeChanged, vertical = false, scrollHeight }) {
  const selectorAnim = useRef(
    new Animated.Value(vertical ? BLEND_SELECTOR_TOP : BLEND_SELECTOR_OFFSET),
  ).current;

  const selectBlendMode = useCallback(
    (index) => {
      Animated.timing(selectorAnim, {
        toValue: vertical
          ? BLEND_SELECTOR_TOP + index * BLEND_ITEM_HEIGHT
          : index * BLEND_ITEM_WIDTH + BLEND_SELECTOR_OFFSET,
        duration: 500,
        useNativeDriver: false,
      }).start();

      onBlendModeChanged(MIX_BLEND_MODES[index]);
    },
    [onBlendModeChanged, selectorAnim, vertical],
  );

  if (vertical) {
    return (
      <View style={styles.blendModeScrollViewVertical}>
        <FlatList
          data={MIX_BLEND_MODES}
          keyExtractor={(item) => item.mode}
          showsVerticalScrollIndicator={false}
          style={scrollHeight ? { maxHeight: scrollHeight } : null}
          contentContainerStyle={styles.blendModeListVertical}
          ListFooterComponent={() => (
            <View style={styles.underSelectorWrapperVertical} pointerEvents="none">
              <Animated.View
                style={[styles.underSelector, { top: selectorAnim, left: BLEND_SELECTOR_OFFSET }]}
              />
            </View>
          )}
          renderItem={({ item, index }) => (
            <TouchableWithoutFeedback onPress={() => selectBlendMode(index)}>
              <View style={styles.blendModeItem}>
                <Image source={item.image} resizeMode="contain" style={styles.blendModeImage} />
                <Text style={styles.blendModeLabel} numberOfLines={2}>
                  {item.label.toUpperCase()}
                </Text>
              </View>
            </TouchableWithoutFeedback>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.blendModeScrollView}>
      <FlatList
        contentContainerStyle={styles.blendModeList}
        data={MIX_BLEND_MODES}
        horizontal
        ListFooterComponent={() => (
          <Animated.View style={[styles.underSelector, { left: selectorAnim }]} />
        )}
        ListFooterComponentStyle={styles.underSelectorWrapper}
        renderItem={({ item, index }) => (
          <TouchableWithoutFeedback onPress={() => selectBlendMode(index)}>
            <View style={styles.blendModeItem}>
              <Image source={item.image} resizeMode="contain" style={styles.blendModeImage} />
              <Text style={styles.blendModeLabel} numberOfLines={2}>
                {item.label.toUpperCase()}
              </Text>
            </View>
          </TouchableWithoutFeedback>
        )}
        keyExtractor={(item) => item.mode}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

export default BlendModesList;
