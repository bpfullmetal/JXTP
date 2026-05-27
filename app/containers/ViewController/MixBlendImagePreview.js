/**
 * Composites all image layers with a single global blend mode (bottom → top).
 * Base layer is the blend backdrop only; upper layers are composited first.
 * Layer opacity uses RGBA (filter-kit ignores Image style opacity in blends).
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { Image, InteractionManager, View } from 'react-native';
import ViewShot from 'react-native-view-shot';
import {
  ColorBlend,
  ColorBurnBlend,
  DarkenBlend,
  DifferenceBlend,
  ExclusionBlend,
  HardLightBlend,
  HueBlend,
  Invert,
  LightenBlend,
  LuminosityBlend,
  MultiplyBlend,
  OverlayBlend,
  PlusBlend,
  RGBA,
  SaturationBlend,
  ScreenBlend,
} from 'react-native-image-filter-kit';

import { BLEND_MODE_TYPES } from './BlendModesList';
import { EXPORT_JPEG_QUALITY } from './constants';
import { styles } from './styles';

const BLEND_COMPONENTS = {
  [BLEND_MODE_TYPES.BLEND_MULTIPLY]: MultiplyBlend,
  [BLEND_MODE_TYPES.BLEND_COLOR_BURN]: ColorBurnBlend,
  [BLEND_MODE_TYPES.BLEND_DARKEN]: DarkenBlend,
  [BLEND_MODE_TYPES.BLEND_LIGHTEN]: LightenBlend,
  [BLEND_MODE_TYPES.BLEND_EXCLUSION]: ExclusionBlend,
  [BLEND_MODE_TYPES.BLEND_OVERLAY]: OverlayBlend,
  [BLEND_MODE_TYPES.BLEND_SCREEN]: ScreenBlend,
  [BLEND_MODE_TYPES.BLEND_SHARP]: LuminosityBlend,
  [BLEND_MODE_TYPES.BLEND_STEEP]: SaturationBlend,
  [BLEND_MODE_TYPES.BLEND_EMBER]: HardLightBlend,
  [BLEND_MODE_TYPES.BLEND_GLEAM]: PlusBlend,
  [BLEND_MODE_TYPES.BLEND_DOWN]: DifferenceBlend,
  [BLEND_MODE_TYPES.BLEND_HUE]: HueBlend,
  [BLEND_MODE_TYPES.BLEND_COLOR]: ColorBlend,
};

/** Avoid stale intermediate blend caches (causes dull first paint until opacity nudges). */
const BLEND_PROPS = {
  disableIntermediateCaches: true,
  resizeCanvasTo: 'dstImage',
};

function layerOpacity(layer) {
  const value = layer?.transparency;
  return value == null ? 1 : value;
}

function layerTransform(layer) {
  return {
    scale: 'COVER',
    rotate: `${layer.rotate || 0}deg`,
  };
}

function renderLayerImage(layer, position = 'relative') {
  if (!layer?.uri) {
    return <View />;
  }

  const opacity = layerOpacity(layer);
  const image = (
    <Image
      source={{ isStatic: true, uri: layer.uri }}
      resizeMode="cover"
      style={{
        ...styles.imageBlendLayerImage,
        position,
        transform: [{ rotate: `${layer.rotate || 0}deg` }],
      }}
    />
  );

  if (opacity >= 0.999) {
    return image;
  }

  return <RGBA image={image} alpha={opacity} red={1} green={1} blue={1} />;
}

function renderNormalStack(layers) {
  return (
    <View style={styles.imageBlendPreviewCotainer}>
      {layers.map((layer, index) => {
        const position = index === 0 ? 'relative' : 'absolute';
        const opacity = layerOpacity(layer);

        return (
          <Image
            key={`${layer.uri}-${index}`}
            source={{ isStatic: true, uri: layer.uri }}
            resizeMode="cover"
            style={{
              ...styles.imageBlendLayerImage,
              position,
              opacity,
              transform: [{ rotate: `${layer.rotate || 0}deg` }],
            }}
          />
        );
      })}
    </View>
  );
}

/** Normal mode uses plain Images (not filter-kit); capture via ViewShot when saving. */
function NormalBlendCapture({ layers, onExtractImage, captureRequestId }) {
  const viewShotRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const capture = () => {
      const shot = viewShotRef.current;
      if (!shot?.capture) {
        return;
      }

      shot
        .capture()
        .then((uri) => {
          if (!cancelled && uri && onExtractImage) {
            onExtractImage(uri);
          }
        })
        .catch((err) => {
          console.log('Normal blend capture failed:', err);
        });
    };

    const task = InteractionManager.runAfterInteractions(() => {
      requestAnimationFrame(capture);
    });

    return () => {
      cancelled = true;
      task.cancel();
    };
  }, [layers, onExtractImage, captureRequestId]);

  return (
    <ViewShot
      ref={viewShotRef}
      options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}
      style={styles.imageBlendPreviewCotainer}
    >
      {layers.map((layer, index) => {
        const position = index === 0 ? 'relative' : 'absolute';
        const opacity = layerOpacity(layer);

        return (
          <Image
            key={`${layer.uri}-${index}`}
            source={{ isStatic: true, uri: layer.uri }}
            resizeMode="cover"
            style={{
              ...styles.imageBlendLayerImage,
              position,
              opacity,
              transform: [{ rotate: `${layer.rotate || 0}deg` }],
            }}
          />
        );
      })}
    </ViewShot>
  );
}

function renderInvertedLayerImage(layer) {
  return <Invert image={renderLayerImage(layer)} />;
}

/**
 * Invert mode: single layer = full invert; with 2+ layers the base stays normal and
 * each upper layer is inverted then composited via PlusBlend (opacity via RGBA).
 */
function buildInvertBlend(layers, extractProps = {}) {
  if (layers.length === 1) {
    return <Invert image={renderLayerImage(layers[0])} {...extractProps} />;
  }

  let composite = renderLayerImage(layers[0]);

  for (let i = 1; i < layers.length; i++) {
    const layer = layers[i];
    const isFirstStep = i === 1;
    const isLastStep = i === layers.length - 1;

    composite = (
      <PlusBlend
        key={`invert-blend-${i}-${layer.uri}-o${Math.round(layerOpacity(layer) * 1000)}`}
        dstImage={composite}
        {...(isFirstStep ? { dstTransform: layerTransform(layers[0]) } : {})}
        srcImage={renderInvertedLayerImage(layer)}
        srcTransform={layerTransform(layer)}
        {...BLEND_PROPS}
        {...(isLastStep ? extractProps : {})}
      />
    );
  }

  return composite;
}

/**
 * Composite layers bottom → top, one blend step at a time.
 * Uses resizeCanvasTo so component modes (color, steep, hue, luminosity) keep
 * the full stack instead of only the top src layer.
 */
function buildSequentialBlend(layers, BlendComponent, extractProps = {}) {
  if (layers.length === 1) {
    const single = renderLayerImage(layers[0]);
    if (extractProps.extractImageEnabled) {
      return React.cloneElement(single, extractProps);
    }
    return single;
  }

  let composite = renderLayerImage(layers[0]);

  for (let i = 1; i < layers.length; i++) {
    const layer = layers[i];
    const isFirstStep = i === 1;
    const isLastStep = i === layers.length - 1;

    composite = (
      <BlendComponent
        key={`blend-step-${i}-${layer.uri}-o${Math.round(layerOpacity(layer) * 1000)}`}
        dstImage={composite}
        {...(isFirstStep ? { dstTransform: layerTransform(layers[0]) } : {})}
        srcImage={renderLayerImage(layer)}
        srcTransform={layerTransform(layer)}
        {...BLEND_PROPS}
        {...(isLastStep ? extractProps : {})}
      />
    );
  }

  return composite;
}

export function MixBlendImagePreview(props) {
  const {
    layers = [],
    blendMode = { mode: BLEND_MODE_TYPES.BLEND_NORMAL },
    extractImageEnabled,
    captureRequestId = 0,
    onExtractImage,
  } = props;

  const visibleLayers = useMemo(
    () => layers.filter((layer) => layer?.uri && !layer.hidden),
    [layers],
  );

  if (!visibleLayers.length) {
    return <View />;
  }

  const extractProps = extractImageEnabled
    ? {
        extractImageEnabled: true,
        onExtractImage: ({ nativeEvent }) => {
          onExtractImage(nativeEvent.uri);
        },
      }
    : {};

  if (blendMode.mode === BLEND_MODE_TYPES.BLEND_NORMAL) {
    if (extractImageEnabled) {
      return (
        <NormalBlendCapture
          layers={visibleLayers}
          captureRequestId={captureRequestId}
          onExtractImage={onExtractImage}
        />
      );
    }
    return renderNormalStack(visibleLayers);
  }

  if (blendMode.mode === BLEND_MODE_TYPES.BLEND_INVERT) {
    const filtered = buildInvertBlend(visibleLayers, extractProps);
    if (extractImageEnabled) {
      return filtered;
    }
    return (
      <View style={styles.blendLayerStackBase}>
        {renderNormalStack(visibleLayers)}
        <View style={styles.blendLayerStackOverlay}>{filtered}</View>
      </View>
    );
  }

  if (!BLEND_COMPONENTS[blendMode.mode]) {
    if (extractImageEnabled) {
      return (
        <NormalBlendCapture
          layers={visibleLayers}
          captureRequestId={captureRequestId}
          onExtractImage={onExtractImage}
        />
      );
    }
    return renderNormalStack(visibleLayers);
  }

  const BlendComponent = BLEND_COMPONENTS[blendMode.mode];
  const filtered = buildSequentialBlend(visibleLayers, BlendComponent, extractProps);
  if (extractImageEnabled) {
    return filtered;
  }
  return (
    <View style={styles.blendLayerStackBase}>
      {renderNormalStack(visibleLayers)}
      <View style={styles.blendLayerStackOverlay}>{filtered}</View>
    </View>
  );
}

export default MixBlendImagePreview;
