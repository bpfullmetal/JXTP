/**
 *
 * Camera Preview
 *
 */

import React, { createRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import { RNCamera } from 'react-native-camera';
import { useDispatch, useSelector } from 'react-redux';

import { useCanvasLayout } from './CanvasLayoutContext';
import ImagePreview from './ImagePreview';
import images from 'images';
import { styles } from './styles';
import { updateControlImage } from './actions';
import { CAMERA_CAPTURE_QUALITY, DEFAULT_NEW_IMAGE_TRANSPARENCY, getNewImageTransparency } from './constants';

const SHUTTER_CIRCLE_SCALE = 1.35;
const SHUTTER_SLIDE_OFFSET = 50;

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

export function CameraView(props) {
  const { isTakingPicture = false, onSucceed, flashType, cameraType, useMergedOverlayOpacity = false } =
    props;
  const [takingPicture, setTakingPicture] = useState(false);
  const [extractEnable, setExtractEnable] = useState(false); // get transparency overlay image

  let cameraEleRef = createRef();
  const dispatch = useDispatch();
  const originImage = useSelector((state) => state.controller.originImage);
  const newImage = useSelector((state) => state.controller.newImage);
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

  useEffect(() => {
    slide2LeftAnim.setValue(shutterSlide.offScreenRight);
    slide2RightAnim.setValue(shutterSlide.offScreenLeft);
  }, [shutterSlide, slide2LeftAnim, slide2RightAnim]);

  const takePicture = useCallback(async () => {
    if (cameraEleRef && !takingPicture) {
      setTakingPicture(true);

      Animated.timing(slide2RightAnim, {
        toValue: -shutterSlide.meetCenter,
        duration: 500,
        useNativeDriver: false,
      }).start();
      Animated.timing(slide2LeftAnim, {
        toValue: shutterSlide.meetCenter,
        duration: 500,
        useNativeDriver: false,
      }).start();

      const options = { quality: CAMERA_CAPTURE_QUALITY, base64: false };
      const data = await cameraEleRef.takePictureAsync(options);
      dispatch(
        updateControlImage({
          image: {
            uri: data.uri,
            transparency: getNewImageTransparency(Boolean(originImage.uri || newImage.uri)),
            rotate: 0,
          },
          type: 'New',
        }),
      );
      if (originImage.uri) {
        setExtractEnable(true);
      }

      setTimeout(() => {
        setTakingPicture(false);
        Animated.timing(slide2RightAnim, {
          toValue: shutterSlide.offScreenLeft,
          duration: 500,
          useNativeDriver: false,
        }).start();
        Animated.timing(slide2LeftAnim, {
          toValue: shutterSlide.offScreenRight,
          duration: 500,
          useNativeDriver: false,
        }).start();

        setTimeout(() => {
          setExtractEnable(false);
          onSucceed(data);
        }, 1000);
      }, 1000);
    }
  }, [
    cameraEleRef,
    takingPicture,
    shutterSlide,
    slide2RightAnim,
    slide2LeftAnim,
    dispatch,
    originImage.uri,
    newImage.uri,
    onSucceed,
  ]);

  useEffect(() => {
    if (isTakingPicture) {
      takePicture();
    }
  }, [isTakingPicture, takePicture]);

  return (
    <View>
      <View style={[styles.cameraPreviewContainer, previewFrameStyle]}>
        <RNCamera
          ref={(ref) => {
            if (ref) {
              cameraEleRef = ref;
            }
          }}
          captureAudio={false}
          style={styles.cameraPreview}
          type={RNCamera.Constants.Type[cameraType]}
          flashMode={RNCamera.Constants.FlashMode[flashType]}
        />

        <View
          style={{
            ...styles.overlayImagePreview,
            width: canvasWidth,
            height: canvasHeight,
          }}>
          <ImagePreview
            sourceType={'Origin'}
            overlayDisplayOpacity={
              useMergedOverlayOpacity ? originImage.transparency : DEFAULT_NEW_IMAGE_TRANSPARENCY
            }
            extractImageEnabled={extractEnable}
          />
        </View>

        {/*   Taking a Picture Animation   */}
        <View style={styles.takingPicture}>
          <Animated.View style={{ ...shutterCircleStyles.green, marginLeft: slide2RightAnim }}>
            <Image source={images.bigGreen} style={shutterCircleStyles.green} />
          </Animated.View>
          <Animated.View style={{ ...shutterCircleStyles.orange, marginLeft: slide2LeftAnim }}>
            <Image source={images.bigOrange} style={shutterCircleStyles.orange} />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

export default CameraView;
