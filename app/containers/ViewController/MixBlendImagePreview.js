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

/** Preview: allow filter-kit caches while adjusting opacity/mode (much cheaper). */
const BLEND_PROPS_PREVIEW = {
  resizeCanvasTo: 'dstImage',
};

/** Export/save: bust caches so the extracted JPEG matches the final stack. */
const BLEND_PROPS_EXPORT = {
  disableIntermediateCaches: true,
  resizeCanvasTo: 'dstImage',
};

function layerOpacity(layer) {
  const value = layer?.transparency;
  if (value == null || typeof value !== 'number' || Number.isNaN(value)) {
    return 1;
  }
  return Math.min(1, Math.max(0, value));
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

  // Alpha only — white RGB channels lighten semi-transparent pixels in saved blends.
  return <RGBA image={image} alpha={opacity} />;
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
function NormalBlendCapture({ layers, onExtractImage, captureRequestId, exportWidth, exportHeight }) {
  const viewShotRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const capture = () => {
      const shot = viewShotRef.current;
      if (!shot?.capture) {
        return;
      }

      const captureOptions = {
        format: 'jpg',
        quality: EXPORT_JPEG_QUALITY,
      };

      if (exportWidth > 0 && exportHeight > 0) {
        captureOptions.width = exportWidth;
        captureOptions.height = exportHeight;
      }

      shot
        .capture(captureOptions)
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
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) {
            capture();
          }
        });
      });
    });

    return () => {
      cancelled = true;
      task.cancel();
    };
  }, [layers, onExtractImage, captureRequestId, exportWidth, exportHeight]);

  return (
    <ViewShot
      ref={viewShotRef}
      options={{ format: 'jpg', quality: EXPORT_JPEG_QUALITY }}
      style={styles.imageBlendPreviewCotainer}
      collapsable={false}>
      {renderNormalStack(layers)}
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
function buildInvertBlend(layers, blendProps, extractProps = {}) {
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
        key={`invert-blend-${layer.id || layer.uri}-${i}`}
        dstImage={composite}
        {...(isFirstStep ? { dstTransform: layerTransform(layers[0]) } : {})}
        srcImage={renderInvertedLayerImage(layer)}
        srcTransform={layerTransform(layer)}
        {...blendProps}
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
function buildSequentialBlend(layers, BlendComponent, blendProps, extractProps = {}) {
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
        key={`blend-step-${layer.id || layer.uri}-${i}`}
        dstImage={composite}
        {...(isFirstStep ? { dstTransform: layerTransform(layers[0]) } : {})}
        srcImage={renderLayerImage(layer)}
        srcTransform={layerTransform(layer)}
        {...blendProps}
        {...(isLastStep ? extractProps : {})}
      />
    );
  }

  return composite;
}

function MixBlendImagePreview(props) {
  const {
    layers = [],
    blendMode = { mode: BLEND_MODE_TYPES.BLEND_NORMAL },
    extractImageEnabled,
    captureRequestId = 0,
    exportWidth = 0,
    exportHeight = 0,
    onExtractImage,
  } = props;

  const visibleLayers = useMemo(
    () => layers.filter((layer) => layer?.uri && !layer.hidden),
    [layers],
  );

  const extractProps = useMemo(
    () =>
      extractImageEnabled
        ? {
            extractImageEnabled: true,
            onExtractImage: ({ nativeEvent }) => {
              onExtractImage(nativeEvent.uri);
            },
          }
        : {},
    [extractImageEnabled, onExtractImage],
  );

  const filteredPreview = useMemo(() => {
    if (!visibleLayers.length) {
      return null;
    }

    const blendProps = extractImageEnabled ? BLEND_PROPS_EXPORT : BLEND_PROPS_PREVIEW;

    if (blendMode.mode === BLEND_MODE_TYPES.BLEND_INVERT) {
      return buildInvertBlend(visibleLayers, blendProps, extractProps);
    }

    const BlendComponent = BLEND_COMPONENTS[blendMode.mode];
    if (!BlendComponent) {
      return null;
    }

    return buildSequentialBlend(visibleLayers, BlendComponent, blendProps, extractProps);
  }, [visibleLayers, blendMode.mode, extractImageEnabled, extractProps]);

  if (!visibleLayers.length) {
    return <View />;
  }

  if (blendMode.mode === BLEND_MODE_TYPES.BLEND_NORMAL) {
    if (extractImageEnabled) {
      return (
        <NormalBlendCapture
          layers={visibleLayers}
          captureRequestId={captureRequestId}
          exportWidth={exportWidth}
          exportHeight={exportHeight}
          onExtractImage={onExtractImage}
        />
      );
    }
    return renderNormalStack(visibleLayers);
  }

  if (blendMode.mode === BLEND_MODE_TYPES.BLEND_INVERT) {
    if (extractImageEnabled) {
      return filteredPreview;
    }
    return <View style={styles.imageBlendPreviewCotainer}>{filteredPreview}</View>;
  }

  if (!BLEND_COMPONENTS[blendMode.mode]) {
    if (extractImageEnabled) {
      return (
        <NormalBlendCapture
          layers={visibleLayers}
          captureRequestId={captureRequestId}
          exportWidth={exportWidth}
          exportHeight={exportHeight}
          onExtractImage={onExtractImage}
        />
      );
    }
    return renderNormalStack(visibleLayers);
  }

  if (extractImageEnabled) {
    return filteredPreview;
  }

  return <View style={styles.imageBlendPreviewCotainer}>{filteredPreview}</View>;
}

function areBlendPreviewPropsEqual(prev, next) {
  if (prev.extractImageEnabled !== next.extractImageEnabled) {
    return false;
  }
  if (prev.captureRequestId !== next.captureRequestId) {
    return false;
  }
  if (prev.blendMode.mode !== next.blendMode.mode) {
    return false;
  }
  if (prev.onExtractImage !== next.onExtractImage) {
    return false;
  }
  if (prev.layers.length !== next.layers.length) {
    return false;
  }
  for (let i = 0; i < prev.layers.length; i += 1) {
    const a = prev.layers[i];
    const b = next.layers[i];
    if (
      a.id !== b.id ||
      a.uri !== b.uri ||
      a.hidden !== b.hidden ||
      (a.rotate || 0) !== (b.rotate || 0) ||
      (a.transparency ?? 1) !== (b.transparency ?? 1)
    ) {
      return false;
    }
  }
  return true;
}

export default React.memo(MixBlendImagePreview, areBlendPreviewPropsEqual);
