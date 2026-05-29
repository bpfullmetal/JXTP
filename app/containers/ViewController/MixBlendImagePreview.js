/**
 * Composites all image layers with a single global blend mode (bottom → top).
 * Base layer is the blend backdrop only; upper layers are composited first.
 * Layer opacity uses RGBA (filter-kit ignores Image style opacity in blends).
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, InteractionManager, StyleSheet, Text, View } from 'react-native';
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
import { computePreviewRenderScale } from './previewLayout';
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

const BLEND_PROPS_BASE = {
  resizeCanvasTo: 'dstImage',
};

/** Live preview: bust intermediate caches only (disableCache causes white flashes while dragging). */
const BLEND_PROPS_PREVIEW = {
  ...BLEND_PROPS_BASE,
  disableIntermediateCaches: true,
};

/** Export/save: full cache bust so the extracted JPEG matches the final stack. */
const BLEND_PROPS_EXPORT = {
  ...BLEND_PROPS_PREVIEW,
  disableCache: true,
};

export function buildBlendProps(extractImageEnabled) {
  return extractImageEnabled ? BLEND_PROPS_EXPORT : BLEND_PROPS_PREVIEW;
}

export function layersOpacitySignature(layers) {
  return layersOpacitySignatureUpTo(layers, layers.length - 1);
}

/** Opacity signature through layer `throughIndex` — used so only affected blend steps remount. */
export function layersOpacitySignatureUpTo(layers, throughIndex) {
  return layers
    .slice(0, throughIndex + 1)
    .map((layer, index) => `${index}:${layerOpacityKey(layer)}`)
    .join('|');
}

function layerOpacityKey(layer) {
  return layerOpacity(layer).toFixed(3);
}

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

  // Alpha only — keep RGB at 1 so semi-transparent pixels do not lighten the composite.
  return (
    <RGBA
      key={`rgba-${layer.uri}-${layerOpacityKey(layer)}`}
      image={image}
      red={1}
      green={1}
      blue={1}
      alpha={opacity}
    />
  );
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
        key={`invert-blend-${layer.id || layer.uri}-${i}-${layersOpacitySignatureUpTo(layers, i)}`}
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
        key={`blend-step-${layer.id || layer.uri}-${i}-${layersOpacitySignatureUpTo(layers, i)}`}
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

function BlendProcessingLabel({ visible, opaque = false }) {
  if (!visible) {
    return null;
  }

  return (
    <View
      style={[styles.blendProcessingLabel, opaque && styles.blendProcessingLabelOpaque]}
      pointerEvents="none">
      <Text style={styles.blendProcessingText}>Processing...</Text>
    </View>
  );
}

/**
 * Keeps the last finished filter preview on screen while the next one renders underneath.
 * Swaps only after onFilteringFinish — no white overlay or loading animation on top.
 */
function SmoothFilterBlendPreview({ revision, preview, suppressLabel = false }) {
  const readyNodeRef = useRef(null);
  const [readyRevision, setReadyRevision] = useState(null);

  const commitPreview = useCallback(
    (node) => {
      readyNodeRef.current = node;
      setReadyRevision(revision);
    },
    [revision],
  );

  const handleFilteringFinish = useCallback(() => {
    commitPreview(preview);
  }, [commitPreview, preview]);

  const handleFilteringError = useCallback(() => {
    commitPreview(preview);
  }, [commitPreview, preview]);

  const previewWithCallbacks = useMemo(() => {
    if (!preview) {
      return null;
    }

    return React.cloneElement(preview, {
      onFilteringFinish: handleFilteringFinish,
      onFilteringError: handleFilteringError,
    });
  }, [preview, handleFilteringFinish, handleFilteringError]);

  if (!previewWithCallbacks) {
    return <View style={styles.imageBlendPreviewCotainer} />;
  }

  const isProcessing = readyRevision === null || readyRevision !== revision;

  if (readyRevision === null) {
    return (
      <View style={styles.imageBlendPreviewCotainer}>
        {previewWithCallbacks}
        <BlendProcessingLabel visible opaque />
      </View>
    );
  }

  if (readyRevision === revision) {
    return <View style={styles.imageBlendPreviewCotainer}>{readyNodeRef.current}</View>;
  }

  return (
    <View style={styles.imageBlendPreviewCotainer}>
      {readyNodeRef.current}
      <View style={[StyleSheet.absoluteFill, styles.filterPreviewBuilding]} pointerEvents="none">
        {previewWithCallbacks}
      </View>
      <BlendProcessingLabel visible={isProcessing && !suppressLabel} />
    </View>
  );
}

function MixBlendImagePreview(props) {
  const {
    layers = [],
    blendMode = { mode: BLEND_MODE_TYPES.BLEND_NORMAL },
    opacityAdjusting = false,
    extractImageEnabled,
    captureRequestId = 0,
    exportWidth = 0,
    exportHeight = 0,
    previewWidth = 0,
    previewHeight = 0,
    onExtractImage,
  } = props;

  const visibleLayers = useMemo(
    () => layers.filter((layer) => layer?.uri && !layer.hidden),
    [layers],
  );

  const previewScale = useMemo(
    () => computePreviewRenderScale({ width: previewWidth, height: previewHeight }),
    [previewWidth, previewHeight],
  );

  // Render the live preview into a shrunken layout box (smaller texture decode), then visually
  // scale it back up to fill the preview area. Export paths are never wrapped, so saves stay full-res.
  const renderScaledPreview = useCallback(
    (node) => {
      if (previewScale >= 0.999 || !previewWidth || !previewHeight) {
        return node;
      }

      return (
        <View
          style={[styles.previewScaleOuter, { width: previewWidth, height: previewHeight }]}
          collapsable={false}>
          <View
            style={{
              width: previewWidth * previewScale,
              height: previewHeight * previewScale,
              transform: [{ scale: 1 / previewScale }],
            }}>
            {node}
          </View>
        </View>
      );
    },
    [previewScale, previewWidth, previewHeight],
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

  const layerOpacitySignature = useMemo(
    () => layersOpacitySignature(visibleLayers),
    [visibleLayers],
  );

  const filterPreviewRevision = useMemo(
    () => `${blendMode.mode}|${layerOpacitySignature}`,
    [blendMode.mode, layerOpacitySignature],
  );

  const filteredPreview = useMemo(() => {
    if (!visibleLayers.length) {
      return null;
    }

    const blendProps = buildBlendProps(extractImageEnabled);

    if (blendMode.mode === BLEND_MODE_TYPES.BLEND_INVERT) {
      return buildInvertBlend(visibleLayers, blendProps, extractProps);
    }

    const BlendComponent = BLEND_COMPONENTS[blendMode.mode];
    if (!BlendComponent) {
      return null;
    }

    return buildSequentialBlend(visibleLayers, BlendComponent, blendProps, extractProps);
  }, [
    visibleLayers,
    layerOpacitySignature,
    blendMode.mode,
    extractImageEnabled,
    extractProps,
  ]);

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
    return renderScaledPreview(renderNormalStack(visibleLayers));
  }

  if (blendMode.mode === BLEND_MODE_TYPES.BLEND_INVERT) {
    if (extractImageEnabled) {
      return filteredPreview;
    }
    return renderScaledPreview(
      <SmoothFilterBlendPreview
        revision={filterPreviewRevision}
        preview={filteredPreview}
        suppressLabel={opacityAdjusting}
      />,
    );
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
    return renderScaledPreview(renderNormalStack(visibleLayers));
  }

  if (extractImageEnabled) {
    return filteredPreview;
  }

  return renderScaledPreview(
    <SmoothFilterBlendPreview
      revision={filterPreviewRevision}
      preview={filteredPreview}
      suppressLabel={opacityAdjusting}
    />,
  );
}

export default MixBlendImagePreview;
