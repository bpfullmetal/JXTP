/**
 * Short-lived hint on the USE (rotate) step: pinch to zoom, drag to reposition.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEEN_ROTATE_POSITION_HINT_KEY } from './constants';
import { styles } from './styles';

const FADE_IN_MS = 280;
const HOLD_MS = 3200;
const FADE_OUT_MS = 450;

export function PositionLayerHint({ active }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (!active) {
      opacity.setValue(0);
      setShouldRender(false);
      return;
    }

    let cancelled = false;
    let animation;

    const run = async () => {
      try {
        const seen = await AsyncStorage.getItem(SEEN_ROTATE_POSITION_HINT_KEY);
        if (cancelled) {
          return;
        }
        if (seen === '1') {
          return;
        }
      } catch {
        // Show hint if storage is unavailable.
      }

      if (cancelled) {
        return;
      }

      setShouldRender(true);
      opacity.setValue(0);

      animation = Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: FADE_IN_MS,
          useNativeDriver: true,
        }),
        Animated.delay(HOLD_MS),
        Animated.timing(opacity, {
          toValue: 0,
          duration: FADE_OUT_MS,
          useNativeDriver: true,
        }),
      ]);

      animation.start(({ finished }) => {
        if (finished && !cancelled) {
          setShouldRender(false);
          AsyncStorage.setItem(SEEN_ROTATE_POSITION_HINT_KEY, '1').catch(() => {});
        }
      });
    };

    run();

    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [active, opacity]);

  if (!shouldRender) {
    return null;
  }

  return (
    <Animated.View style={[styles.positionLayerHint, { opacity }]} pointerEvents="none">
      <View style={styles.positionLayerHintPill}>
        <Text style={styles.positionLayerHintText}>Pinch to zoom · Drag to move</Text>
      </View>
    </Animated.View>
  );
}

export default PositionLayerHint;
