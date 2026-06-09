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
  useRef,
  useState,
} from 'react';
import { Image, Pressable, View } from 'react-native';
import {
  Camera,
  useCameraPermission,
  usePhotoOutput,
  usePreviewOutput,
} from 'react-native-vision-camera';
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
  const [focusIndicator, setFocusIndicator] = useState(null);

  const cameraRef = useRef(null);
  const isMountedRef = useRef(true);
  const isCapturingRef = useRef(false);
  const focusIndicatorTimerRef = useRef(null);
  const dispatch = useDispatch();
  const originImage = useSelector((state) => state.controller.originImage);
  const { width: canvasWidth, height: canvasHeight } = useCanvasLayout();

  const { hasPermission, requestPermission } = useCameraPermission();
  const previewOutput = usePreviewOutput();
  const photoOutput = usePhotoOutput({
    quality: CAMERA_CAPTURE_QUALITY,
    qualityPrioritization: 'quality',
  });

  const previewFrameStyle = {
    width: canvasWidth,
    height: canvasHeight,
    alignSelf: 'center',
  };

  useEffect(() => {
    if (!hasPermission) {
      requestPermission().catch(() => {});
    }
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (focusIndicatorTimerRef.current) {
        clearTimeout(focusIndicatorTimerRef.current);
      }
    };
  }, []);

  const handlePreviewPress = useCallback(
    (event) => {
      if (isCapturingRef.current || takingPicture || !cameraRef.current) {
        return;
      }

      const { locationX, locationY } = event.nativeEvent;

      // vision-camera focuses to a point in the Camera view's coordinate system.
      cameraRef.current.focusTo({ x: locationX, y: locationY }).catch(() => {});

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
    [takingPicture],
  );

  const setCapturing = useCallback(
    (capturing) => {
      setTakingPicture(capturing);
      onCapturingChange?.(capturing);
    },
    [onCapturingChange],
  );

  const takePicture = useCallback(async () => {
    if (isCapturingRef.current) {
      return;
    }

    isCapturingRef.current = true;
    setCapturing(true);

    const overlayOpacity = useMergedOverlayOpacity
      ? originImage.transparency
      : getNewImageTransparency(hasLayerUnderNewCapture);

    try {
      const file = await photoOutput.capturePhotoToFile({ flashMode: flashType }, {});
      const uri = `file://${file.filePath}`;

      if (!isMountedRef.current) {
        return;
      }

      dispatch(
        updateControlImage({
          image: {
            uri,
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
      onSucceed?.({ uri });
    } catch (error) {
      if (isMountedRef.current) {
        isCapturingRef.current = false;
        setCapturing(false);
      }
    }
  }, [
    dispatch,
    flashType,
    hasLayerUnderNewCapture,
    onSucceed,
    originImage,
    photoOutput,
    setCapturing,
    useMergedOverlayOpacity,
  ]);

  useImperativeHandle(ref, () => ({ capture: takePicture }), [takePicture]);

  return (
    <View>
      <View style={[styles.cameraPreviewContainer, previewFrameStyle]}>
        {hasPermission && (
          <Camera
            ref={cameraRef}
            device={cameraType}
            isActive
            outputs={[previewOutput, photoOutput]}
            style={styles.cameraPreview}
          />
        )}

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
