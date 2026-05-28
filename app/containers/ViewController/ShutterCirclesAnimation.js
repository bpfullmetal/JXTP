/**
 * Green/orange circles that slide together (camera capture + blend processing).
 */

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Image, View } from 'react-native';

import images from 'images';
import { styles } from './styles';

const SHUTTER_CIRCLE_SCALE = 1.35;
const SHUTTER_SLIDE_OFFSET = 50;
export const SHUTTER_CIRCLE_ANIMATION_MS = 500;

function getShutterSlideValues(previewWidth, circleSize) {
  const offScreenRight = previewWidth + SHUTTER_SLIDE_OFFSET;
  const offScreenLeft = -(circleSize + SHUTTER_SLIDE_OFFSET);
  const meetCenter = previewWidth / 2 - SHUTTER_SLIDE_OFFSET;
  return { offScreenRight, offScreenLeft, meetCenter };
}

export function ShutterCirclesAnimation({ active = false, width, height, loop = false }) {
  const previewWidth = width > 0 ? width : 1;
  const previewHeight = height > 0 ? height : previewWidth;

  const circleSize = Math.max(previewWidth, previewHeight) * SHUTTER_CIRCLE_SCALE;
  const shutterSlide = useMemo(
    () => getShutterSlideValues(previewWidth, circleSize),
    [previewWidth, circleSize],
  );

  const circleStyles = useMemo(
    () => ({
      green: {
        width: circleSize,
        height: circleSize,
        marginTop: -circleSize * 0.058,
      },
      orange: {
        width: circleSize,
        height: circleSize,
        marginTop: -circleSize * 0.538,
      },
    }),
    [circleSize],
  );

  const slideLeftAnim = useRef(new Animated.Value(shutterSlide.offScreenRight)).current;
  const slideRightAnim = useRef(new Animated.Value(shutterSlide.offScreenLeft)).current;

  const resetAnimation = useCallback(() => {
    slideRightAnim.stopAnimation();
    slideLeftAnim.stopAnimation();
    slideLeftAnim.setValue(shutterSlide.offScreenRight);
    slideRightAnim.setValue(shutterSlide.offScreenLeft);
  }, [shutterSlide, slideLeftAnim, slideRightAnim]);

  const playOnce = useCallback(() => {
    slideRightAnim.setValue(shutterSlide.offScreenLeft);
    slideLeftAnim.setValue(shutterSlide.offScreenRight);

    return new Promise((resolve) => {
      Animated.parallel([
        Animated.timing(slideRightAnim, {
          toValue: -shutterSlide.meetCenter,
          duration: SHUTTER_CIRCLE_ANIMATION_MS,
          useNativeDriver: false,
        }),
        Animated.timing(slideLeftAnim, {
          toValue: shutterSlide.meetCenter,
          duration: SHUTTER_CIRCLE_ANIMATION_MS,
          useNativeDriver: false,
        }),
      ]).start(({ finished }) => resolve(finished));
    });
  }, [shutterSlide, slideLeftAnim, slideRightAnim]);

  useEffect(() => {
    resetAnimation();
  }, [previewWidth, previewHeight, resetAnimation]);

  useEffect(() => {
    if (!active) {
      resetAnimation();
      return undefined;
    }

    let cancelled = false;

    const run = async () => {
      if (loop) {
        while (!cancelled) {
          await playOnce();
          if (cancelled) {
            break;
          }
          resetAnimation();
        }
        return;
      }

      await playOnce();
    };

    run();

    return () => {
      cancelled = true;
      resetAnimation();
    };
  }, [active, loop, playOnce, resetAnimation]);

  if (!active) {
    return null;
  }

  return (
    <View style={[styles.takingPicture, { width: previewWidth, height: previewHeight }]} pointerEvents="none">
      <Animated.View style={{ ...circleStyles.green, marginLeft: slideRightAnim }}>
        <Image source={images.bigGreen} style={circleStyles.green} />
      </Animated.View>
      <Animated.View style={{ ...circleStyles.orange, marginLeft: slideLeftAnim }}>
        <Image source={images.bigOrange} style={circleStyles.orange} />
      </Animated.View>
    </View>
  );
}

export default ShutterCirclesAnimation;
