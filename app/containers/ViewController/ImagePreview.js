/**
 *
 * Image Preview
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Image, View } from 'react-native';
import Slider from '@react-native-community/slider';
import ImageZoom from 'react-native-image-pan-zoom';
import ViewShot from 'react-native-view-shot';
import { useDispatch, useSelector } from 'react-redux';

import { useCanvasLayout } from './CanvasLayoutContext';
import images from 'images';
import { styles } from './styles';
import { EXPORT_JPEG_QUALITY, IMAGE_ZOOM_PROPS } from './constants';
import { updateControlImage } from './actions';

const deviceWitdh = Dimensions.get('window').width;

function waitForNextFrames(count = 2) {
  return new Promise((resolve) => {
    const tick = (remaining) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => tick(remaining - 1));
    };
    tick(count);
  });
}

export function ImagePreview(props) {
  // props
  const {
    sourceType,
    extractImageEnabled = false,
    transparentEnabled = false,
    overlayDisplayOpacity,
    zoomEnabled = false,
    extractFinished,
  } = props;

  // state
  const [transparency, setTransparency] = useState(1);
  const [isCapturing, setIsCapturing] = useState(false);

  // redux state
  const isNew = useSelector((state) => state.controller.isNew);
  const newImage = useSelector((state) => state.controller.newImage);
  const originImage = useSelector((state) => state.controller.originImage);

  const viewShotRef = useRef(null);
  const dispatch = useDispatch();
  const extractHandledRef = useRef(false);

  const { width: rawCanvasWidth, height: rawCanvasHeight } = useCanvasLayout();
  const canvasWidth = Math.round(rawCanvasWidth);
  const canvasHeight = Math.round(rawCanvasHeight);

  const previewFrameStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  const previewImageStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  const sourceImage = useMemo(() => {
    if (sourceType === 'New') {
      return newImage;
    }

    if (sourceType === 'Origin') {
      return originImage;
    }
  }, [newImage, originImage, sourceType]);

  useEffect(() => {
    setTransparency(sourceImage.transparency);
  }, [sourceImage.transparency]);

  useEffect(() => {
    if (!extractImageEnabled || !sourceImage?.uri) {
      return;
    }

    let cancelled = false;

    const savedTransparency = transparentEnabled
      ? transparency
      : overlayDisplayOpacity != null
        ? overlayDisplayOpacity
        : sourceImage.transparency;

    const finishExtract = () => {
      if (cancelled) {
        return;
      }

      if (extractFinished) {
        extractFinished();
      }
    };

    const run = async () => {
      if (!zoomEnabled) {
        dispatch(
          updateControlImage({
            image: {
              ...sourceImage,
              transparency: savedTransparency,
            },
            type: sourceType,
          }),
        );
        finishExtract();
        return;
      }

      if (!viewShotRef.current?.capture) {
        return;
      }

      setIsCapturing(true);
      try {
        await waitForNextFrames(2);
        if (cancelled) {
          return;
        }
        const uri = await viewShotRef.current.capture();
        if (uri) {
          dispatch(
            updateControlImage({
              image: {
                originUri: sourceImage.uri,
                uri,
                rotate: sourceImage.rotate || 0,
                transparency: savedTransparency,
              },
              type: sourceType,
            }),
          );
        }
        finishExtract();
      } finally {
        if (!cancelled) {
          setIsCapturing(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extractImageEnabled]);

  const imageTransparencyChange = useCallback((value) => {
    setTransparency(value);
  }, []);

  const sliderOptions = {
    minimumTrackTintColor: 'lightgrey',
    maximumTrackTintColor: 'darkgrey',
    style: {
      width: deviceWitdh - 60,
      backgroundColor: '#FFFFFF',
      marginHorizontal: 10,
    },
  };

  if (!sourceImage?.uri) {
    return <View />;
  }

  const displayOpacity =
    overlayDisplayOpacity != null
      ? overlayDisplayOpacity
      : transparentEnabled
        ? transparency
        : sourceImage.transparency;

  return (
    <View style={styles.imagePreviewWrapper}>
      <View style={[styles.imagePreviewCotainer, previewFrameStyle]}>
        {zoomEnabled ? (
          <ViewShot
            ref={viewShotRef}
            style={[
              styles.imagePreviewCotainer,
              previewFrameStyle,
              { transform: [{ rotate: `${sourceImage.rotate || 0}deg` }] },
            ]}
            collapsable={false}
            options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}>
            <ImageZoom
              key={`${sourceType}-${canvasWidth}x${canvasHeight}-${sourceImage.uri}`}
              cropWidth={canvasWidth}
              cropHeight={canvasHeight}
              imageWidth={canvasWidth}
              imageHeight={canvasHeight}
              {...IMAGE_ZOOM_PROPS}>
              <Image
                source={{ isStatic: true, uri: sourceImage.uri }}
                resizeMode="cover"
                style={{
                  ...previewImageStyle,
                  opacity: isCapturing ? 1 : displayOpacity,
                }}
              />
            </ImageZoom>
          </ViewShot>
        ) : (
          <Image
            source={{ isStatic: true, uri: sourceImage.uri }}
            resizeMode="cover"
            style={{
              ...previewImageStyle,
              transform: [{ rotate: `${sourceImage.rotate}deg` }],
              opacity: displayOpacity,
            }}
          />
        )}
      </View>

      {/*   slider for transparency   */}
      {transparentEnabled && (
        <View style={styles.opacitySliderWrapper}>
          {isNew && <Image source={images.adjustTrans} resizeMode="contain" style={styles.adjustTransTip} />}

          <View style={styles.opacitySliderContainer}>
            <Image source={images.transparent} resizeMode="contain" style={styles.transparencySliderImage} />
            <Slider value={transparency} onValueChange={(value) => imageTransparencyChange(value)} {...sliderOptions} />
            <Image source={images.opaque} resizeMode="contain" style={styles.transparencySliderImage} />
          </View>
        </View>
      )}
    </View>
  );
}

export default ImagePreview;
