/**
 *
 * Camera Preview
 *
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, Image, Platform, Pressable, View } from 'react-native';
import { RNCamera } from 'react-native-camera';
import { useDispatch, useSelector } from 'react-redux';

import { useCanvasLayout } from './CanvasLayoutContext';
import ImagePreview from './ImagePreview';
import images from 'images';
import { styles } from './styles';
import { updateControlImage } from './actions';
import { CAMERA_CAPTURE_QUALITY, getNewImageTransparency } from './constants';

const SHUTTER_CIRCLE_SCALE = 1.35;
const SHUTTER_SLIDE_OFFSET = 50;
const CAPTURE_CIRCLE_ANIMATION_MS = 500;
const FOCUS_INDICATOR_SIZE = 72;
const FOCUS_INDICATOR_VISIBLE_MS = 900;

function getShutterSlideValues(previewWidth, circleSize) {
  const offScreenRight = previewWidth + SHUTTER_SLIDE_OFFSET;
  const offScreenLeft = -(circleSize + SHUTTER_SLIDE_OFFSET);
  const meetCenter = previewWidth / 2 - SHUTTER_SLIDE_OFFSET;
  return { offScreenRight, offScreenLeft, meetCenter };
}

export const FLASH_TYPE = {
  AUTO: 'auto',
  OFF: 'off',
  ON: 'on',
};

export const CAMERA_TYPE = {
  FRONT: 'front',
  BACK: 'back',
};

export const FLASH_IMAGES = {
  auto: images.flashAuto,
  off: images.flashOff,
  on: images.flashOn,
};

export const CameraView = forwardRef(function CameraView(props, ref) {
  const {
    onSucceed,
    onCapturingChange,
    flashType,
    cameraType,
    useMergedOverlayOpacity = false,
    hasLayerUnderNewCapture = false,
  } = props;
  const [takingPicture, setTakingPicture] = useState(false);
  const [focusPoint, setFocusPoint] = useState(null);
  const [focusIndicator, setFocusIndicator] = useState(null);

  const cameraRef = useRef(null);
  const isMountedRef = useRef(true);
  const isCapturingRef = useRef(false);
  const focusIndicatorTimerRef = useRef(null);
  const dispatch = useDispatch();
  const originImage = useSelector((state) => state.controller.originImage);
  const { width: canvasWidth, height: canvasHeight } = useCanvasLayout();

  const previewFrameStyle = {
    width: canvasWidth,
    height: canvasHeight,
    alignSelf: 'center',
  };

  const shutterCircleSize = Math.max(canvasWidth, canvasHeight) * SHUTTER_CIRCLE_SCALE;
  const shutterSlide = useMemo(
    () => getShutterSlideValues(canvasWidth, shutterCircleSize),
    [canvasWidth, shutterCircleSize],
  );
  const shutterCircleStyles = useMemo(
    () => ({
      green: {
        width: shutterCircleSize,
        height: shutterCircleSize,
        marginTop: -shutterCircleSize * 0.058,
      },
      orange: {
        width: shutterCircleSize,
        height: shutterCircleSize,
        marginTop: -shutterCircleSize * 0.538,
      },
    }),
    [shutterCircleSize],
  );

  const slide2LeftAnim = useRef(new Animated.Value(shutterSlide.offScreenRight)).current;
  const slide2RightAnim = useRef(new Animated.Value(shutterSlide.offScreenLeft)).current;

  const resetCircleAnimation = useCallback(() => {
    slide2RightAnim.stopAnimation();
    slide2LeftAnim.stopAnimation();
    slide2LeftAnim.setValue(shutterSlide.offScreenRight);
    slide2RightAnim.setValue(shutterSlide.offScreenLeft);
  }, [shutterSlide, slide2LeftAnim, slide2RightAnim]);

  useEffect(() => {
    resetCircleAnimation();
  }, [resetCircleAnimation]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      resetCircleAnimation();
      if (focusIndicatorTimerRef.current) {
        clearTimeout(focusIndicatorTimerRef.current);
      }
    };
  }, [resetCircleAnimation]);

  const autoFocusPointOfInterest = useMemo(() => {
    if (!focusPoint) {
      return undefined;
    }

    if (Platform.OS === 'ios') {
      return { ...focusPoint, autoExposure: true };
    }

    return focusPoint;
  }, [focusPoint]);

  const handlePreviewPress = useCallback(
    (event) => {
      if (isCapturingRef.current || takingPicture || !cameraRef.current) {
        return;
      }

      const { locationX, locationY } = event.nativeEvent;
      const x = Math.min(1, Math.max(0, locationX / canvasWidth));
      const y = Math.min(1, Math.max(0, locationY / canvasHeight));

      setFocusPoint({ x, y });
      setFocusIndicator({ x: locationX, y: locationY });

      if (focusIndicatorTimerRef.current) {
        clearTimeout(focusIndicatorTimerRef.current);
      }

      focusIndicatorTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setFocusIndicator(null);
        }
      }, FOCUS_INDICATOR_VISIBLE_MS);
    },
    [canvasHeight, canvasWidth, takingPicture],
  );

  const setCapturing = useCallback(
    (capturing) => {
      setTakingPicture(capturing);
      onCapturingChange?.(capturing);
    },
    [onCapturingChange],
  );

  const startCircleAnimation = useCallback(() => {
    slide2RightAnim.setValue(shutterSlide.offScreenLeft);
    slide2LeftAnim.setValue(shutterSlide.offScreenRight);

    Animated.parallel([
      Animated.timing(slide2RightAnim, {
        toValue: -shutterSlide.meetCenter,
        duration: CAPTURE_CIRCLE_ANIMATION_MS,
        useNativeDriver: false,
      }),
      Animated.timing(slide2LeftAnim, {
        toValue: shutterSlide.meetCenter,
        duration: CAPTURE_CIRCLE_ANIMATION_MS,
        useNativeDriver: false,
      }),
    ]).start();
  }, [shutterSlide, slide2LeftAnim, slide2RightAnim]);

  const takePicture = useCallback(async () => {
    if (!cameraRef.current || isCapturingRef.current) {
      return;
    }

    isCapturingRef.current = true;
    setCapturing(true);
    startCircleAnimation();

    const overlayOpacity = useMergedOverlayOpacity
      ? originImage.transparency
      : getNewImageTransparency(hasLayerUnderNewCapture);

    try {
      const data = await cameraRef.current.takePictureAsync({
        quality: CAMERA_CAPTURE_QUALITY,
        base64: false,
        fixOrientation: true,
      });

      if (!isMountedRef.current) {
        return;
      }

      dispatch(
        updateControlImage({
          image: {
            uri: data.uri,
            transparency: getNewImageTransparency(hasLayerUnderNewCapture),
            rotate: 0,
          },
          type: 'New',
        }),
      );

      if (originImage.uri) {
        dispatch(
          updateControlImage({
            image: { ...originImage, transparency: overlayOpacity },
            type: 'Origin',
          }),
        );
      }

      resetCircleAnimation();
      isCapturingRef.current = false;
      setCapturing(false);
      onSucceed?.(data);
    } catch (error) {
      if (isMountedRef.current) {
        resetCircleAnimation();
        isCapturingRef.current = false;
        setCapturing(false);
      }
    }
  }, [
    dispatch,
    hasLayerUnderNewCapture,
    onSucceed,
    originImage,
    resetCircleAnimation,
    setCapturing,
    startCircleAnimation,
    useMergedOverlayOpacity,
  ]);

  useImperativeHandle(ref, () => ({ capture: takePicture }), [takePicture]);

  return (
    <View>
      <View style={[styles.cameraPreviewContainer, previewFrameStyle]}>
        <RNCamera
          ref={cameraRef}
          captureAudio={false}
          fixOrientation
          forceUpOrientation
          autoFocus={RNCamera.Constants.AutoFocus.on}
          autoFocusPointOfInterest={autoFocusPointOfInterest}
          style={styles.cameraPreview}
          type={RNCamera.Constants.Type[cameraType]}
          flashMode={RNCamera.Constants.FlashMode[flashType]}
        />

        {!takingPicture && (
          <Pressable
            style={[styles.cameraFocusTouchArea, { width: canvasWidth, height: canvasHeight }]}
            onPress={handlePreviewPress}
            accessibilityRole="button"
            accessibilityLabel="Tap to focus camera"
          />
        )}

        {focusIndicator && (
          <View
            pointerEvents="none"
            style={[
              styles.focusIndicator,
              {
                left: focusIndicator.x - FOCUS_INDICATOR_SIZE / 2,
                top: focusIndicator.y - FOCUS_INDICATOR_SIZE / 2,
                width: FOCUS_INDICATOR_SIZE,
                height: FOCUS_INDICATOR_SIZE,
              },
            ]}
          />
        )}

        <View
          pointerEvents="none"
          style={{
            ...styles.overlayImagePreview,
            width: canvasWidth,
            height: canvasHeight,
          }}>
          <ImagePreview
            sourceType={'Origin'}
            overlayDisplayOpacity={
              useMergedOverlayOpacity
                ? originImage.transparency
                : getNewImageTransparency(hasLayerUnderNewCapture)
            }
            extractImageEnabled={false}
          />
        </View>

        {takingPicture && (
          <View style={styles.takingPicture} pointerEvents="none">
            <Animated.View style={{ ...shutterCircleStyles.green, marginLeft: slide2RightAnim }}>
              <Image source={images.bigGreen} style={shutterCircleStyles.green} />
            </Animated.View>
            <Animated.View style={{ ...shutterCircleStyles.orange, marginLeft: slide2LeftAnim }}>
              <Image source={images.bigOrange} style={shutterCircleStyles.orange} />
            </Animated.View>
          </View>
        )}
      </View>
    </View>
  );
});

export default CameraView;
