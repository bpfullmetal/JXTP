/**
 * Stacked layer preview (bottom → top) for rotate / preview steps.
 * On rotate, the selected layer is pinch/pan adjustable over the stack beneath it.
 */

import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import ImageZoom from 'react-native-image-pan-zoom';
import ViewShot from 'react-native-view-shot';

import { useCanvasLayout } from './CanvasLayoutContext';
import { EXPORT_JPEG_QUALITY, IMAGE_ZOOM_PROPS } from './constants';
import { styles } from './styles';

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

function renderLayerImage(layer, imageStyle, position, { forCapture = false, applyRotate = true } = {}) {
  const rotate = layer.rotate || 0;

  return (
    <Image
      source={{ isStatic: true, uri: layer.uri }}
      resizeMode="cover"
      style={{
        ...imageStyle,
        position,
        top: position === 'absolute' ? 0 : undefined,
        left: position === 'absolute' ? 0 : undefined,
        opacity: forCapture ? 1 : layer.transparency ?? 1,
        transform: applyRotate ? [{ rotate: `${rotate}deg` }] : undefined,
      }}
    />
  );
}

export const LayerStackPreview = forwardRef(function LayerStackPreview(
  { layers = [], zoomEnabled = false, selectedLayerId = null },
  ref,
) {
  const { width: canvasWidth, height: canvasHeight } = useCanvasLayout();
  const activeLayerShotRef = useRef(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const visibleLayers = layers.filter((layer) => layer?.uri && !layer.hidden);

  useImperativeHandle(ref, () => ({
    captureActiveLayer: async () => {
      const shot = activeLayerShotRef.current;
      if (!shot || typeof shot.capture !== 'function') {
        return null;
      }

      setIsCapturing(true);
      try {
        await waitForNextFrames(2);
        return await shot.capture({ format: 'jpg', quality: EXPORT_JPEG_QUALITY });
      } finally {
        setIsCapturing(false);
      }
    },
  }));

  const frameStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  const imageStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  const activeLayerIndex = useMemo(() => {
    if (!visibleLayers.length) {
      return -1;
    }

    if (selectedLayerId) {
      const index = visibleLayers.findIndex((layer) => layer.id === selectedLayerId);
      if (index > 0) {
        return index;
      }
    }

    return visibleLayers.length - 1;
  }, [visibleLayers, selectedLayerId]);

  if (!visibleLayers.length) {
    return <View />;
  }

  if (!zoomEnabled || activeLayerIndex < 0) {
    return (
      <View style={[styles.imagePreviewCotainer, frameStyle]}>
        {visibleLayers.map((layer, index) =>
          renderLayerImage(layer, imageStyle, index === 0 ? 'relative' : 'absolute'),
        )}
      </View>
    );
  }

  const backgroundLayers = visibleLayers.filter((_, index) => index !== activeLayerIndex);
  const activeLayer = visibleLayers[activeLayerIndex];
  const activeRotate = activeLayer.rotate || 0;

  return (
    <View style={[styles.imagePreviewCotainer, frameStyle]}>
      {backgroundLayers.map((layer, index) => (
        <React.Fragment key={layer.id || `${layer.uri}-${index}`}>
          {renderLayerImage(layer, imageStyle, index === 0 ? 'relative' : 'absolute')}
        </React.Fragment>
      ))}
      <View style={[StyleSheet.absoluteFill, styles.layerStackZoomSurface]} pointerEvents="box-none">
        <ViewShot
          ref={activeLayerShotRef}
          style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${activeRotate}deg` }] }]}
          collapsable={false}
          options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}>
          <ImageZoom
            key={`zoom-${activeLayer.id || activeLayer.uri}-${canvasWidth}x${canvasHeight}`}
            cropWidth={canvasWidth}
            cropHeight={canvasHeight}
            imageWidth={canvasWidth}
            imageHeight={canvasHeight}
            {...IMAGE_ZOOM_PROPS}>
            {renderLayerImage(activeLayer, imageStyle, backgroundLayers.length === 0 ? 'relative' : 'absolute', {
              forCapture: isCapturing,
              applyRotate: false,
            })}
          </ImageZoom>
        </ViewShot>
      </View>
    </View>
  );
});

export default LayerStackPreview;
