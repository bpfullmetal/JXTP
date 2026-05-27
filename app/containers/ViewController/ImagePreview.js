/**
 *
 * Image Preview
 *
 */

import React, { createRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Image, View } from 'react-native';
import Slider from 'react-native-slider';
import ImageZoom from 'react-native-image-pan-zoom';
import ViewShot from 'react-native-view-shot';
import { useDispatch, useSelector } from 'react-redux';

import { useCanvasLayout } from './CanvasLayoutContext';
import images from 'images';
import { styles } from './styles';
import { EXPORT_JPEG_QUALITY } from './constants';
import { updateControlImage } from './actions';

const deviceWitdh = Dimensions.get('window').width;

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

  // redux state
  const isNew = useSelector((state) => state.controller.isNew);
  const newImage = useSelector((state) => state.controller.newImage);
  const originImage = useSelector((state) => state.controller.originImage);

  let viewShotRef = createRef();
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
    if (extractImageEnabled && sourceImage?.uri) {
      const savedTransparency =
        overlayDisplayOpacity != null
          ? sourceImage.transparency
          : transparentEnabled
            ? transparency
            : sourceImage.transparency;
      if (zoomEnabled) {
        if (viewShotRef) {
          viewShotRef.capture().then((uri) => {
            if (uri) {
              dispatch(
                updateControlImage({
                  image: {
                    originUri: sourceImage.uri,
                    uri: uri,
                    rotate: 0,
                    transparency: savedTransparency,
                  },
                  type: sourceType,
                }),
              );
              if (extractFinished) {
                extractFinished();
              }
            }
          });
        }
      } else {
        dispatch(
          updateControlImage({
            image: {
              ...sourceImage,
              transparency: savedTransparency,
            },
            type: sourceType,
          }),
        );
        if (extractFinished) {
          extractFinished();
        }
      }
    }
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
            ref={(ref) => {
              if (ref) {
                viewShotRef = ref;
              }
            }}
            style={[styles.imagePreviewCotainer, previewFrameStyle]}
            options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}>
            <ImageZoom
              key={`${sourceType}-${canvasWidth}x${canvasHeight}-${sourceImage.uri}`}
              cropWidth={canvasWidth}
              cropHeight={canvasHeight}
              imageWidth={canvasWidth}
              imageHeight={canvasHeight}
              enableCenterFocus={false}>
              <Image
                source={{ isStatic: true, uri: sourceImage.uri }}
                resizeMode="cover"
                style={{
                  ...previewImageStyle,
                  transform: [{ rotate: `${sourceImage.rotate}deg` }],
                  opacity: displayOpacity,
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
