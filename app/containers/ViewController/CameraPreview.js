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
import { Image, Platform, Pressable, View } from 'react-native';
import { RNCamera } from 'react-native-camera';
import { useDispatch, useSelector } from 'react-redux';

import { useCanvasLayout } from './CanvasLayoutContext';
import ImagePreview from './ImagePreview';
import ShutterCirclesAnimation from './ShutterCirclesAnimation';
import images from 'images';
import { styles } from './styles';
import { updateControlImage } from './actions';
import { CAMERA_CAPTURE_QUALITY, getNewImageTransparency } from './constants';

const FOCUS_INDICATOR_SIZE = 72;
const FOCUS_INDICATOR_VISIBLE_MS = 900;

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

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (focusIndicatorTimerRef.current) {
        clearTimeout(focusIndicatorTimerRef.current);
      }
    };
  }, []);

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

  const takePicture = useCallback(async () => {
    if (!cameraRef.current || isCapturingRef.current) {
      return;
    }

    isCapturingRef.current = true;
    setCapturing(true);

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

      isCapturingRef.current = false;
      setCapturing(false);
      onSucceed?.(data);
    } catch (error) {
      if (isMountedRef.current) {
        isCapturingRef.current = false;
        setCapturing(false);
      }
    }
  }, [dispatch, hasLayerUnderNewCapture, onSucceed, originImage, setCapturing, useMergedOverlayOpacity]);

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

        <ShutterCirclesAnimation active={takingPicture} width={canvasWidth} height={canvasHeight} />
      </View>
    </View>
  );
});

export default CameraView;
