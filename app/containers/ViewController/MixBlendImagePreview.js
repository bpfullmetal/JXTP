/**
 * Composites all image layers with a single global blend mode (bottom → top) using Skia.
 * The base (index 0) layer is the blend backdrop; each upper layer is composited onto the
 * accumulated canvas with the selected blend mode. Layer opacity is applied as alpha only
 * (Skia's `opacity`/`setAlphaf`), so semi-transparent pixels do not lighten the composite.
 *
 * Live preview reuses the same offscreen Skia export path as save (RN Image display),
 * which is more reliable than declarative <Canvas> + useImage on device/simulator.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { BlendMode, ImageFormat, Skia } from '@shopify/react-native-skia';
import * as RNFS from '@dr.pogodin/react-native-fs';

import { BLEND_MODE_TYPES } from './BlendModesList';
import { EXPORT_JPEG_QUALITY } from './constants';
import { styles } from './styles';

/** Inverts RGB, preserves alpha. 5x4 row-major color matrix. */
const INVERT_MATRIX = [
  -1, 0, 0, 0, 1,
  0, -1, 0, 0, 1,
  0, 0, -1, 0, 1,
  0, 0, 0, 1, 0,
];

const PREVIEW_JPEG_QUALITY = 0.82;

/** Mode → Skia BlendMode enum (imperative export paint). */
const SKIA_BLEND_ENUM = {
  [BLEND_MODE_TYPES.BLEND_MULTIPLY]: BlendMode.Multiply,
  [BLEND_MODE_TYPES.BLEND_COLOR_BURN]: BlendMode.ColorBurn,
  [BLEND_MODE_TYPES.BLEND_DARKEN]: BlendMode.Darken,
  [BLEND_MODE_TYPES.BLEND_LIGHTEN]: BlendMode.Lighten,
  [BLEND_MODE_TYPES.BLEND_EXCLUSION]: BlendMode.Exclusion,
  [BLEND_MODE_TYPES.BLEND_OVERLAY]: BlendMode.Overlay,
  [BLEND_MODE_TYPES.BLEND_SCREEN]: BlendMode.Screen,
  [BLEND_MODE_TYPES.BLEND_SHARP]: BlendMode.Luminosity,
  [BLEND_MODE_TYPES.BLEND_STEEP]: BlendMode.Saturation,
  [BLEND_MODE_TYPES.BLEND_EMBER]: BlendMode.HardLight,
  [BLEND_MODE_TYPES.BLEND_GLEAM]: BlendMode.Plus,
  [BLEND_MODE_TYPES.BLEND_DOWN]: BlendMode.Difference,
  [BLEND_MODE_TYPES.BLEND_HUE]: BlendMode.Hue,
  [BLEND_MODE_TYPES.BLEND_COLOR]: BlendMode.Color,
};

export function layersOpacitySignature(layers) {
  return layersOpacitySignatureUpTo(layers, layers.length - 1);
}

/** Opacity signature through layer `throughIndex` — stable key for memoization. */
export function layersOpacitySignatureUpTo(layers, throughIndex) {
  return layers
    .slice(0, throughIndex + 1)
    .map((layer, index) => `${index}:${layerOpacityKey(layer)}`)
    .join('|');
}

function layerOpacityKey(layer) {
  return layerOpacity(layer).toFixed(3);
}

export function layerOpacity(layer) {
  const value = layer?.transparency;
  if (value == null || typeof value !== 'number' || Number.isNaN(value)) {
    return 1;
  }
  return Math.min(1, Math.max(0, value));
}

/** Base layer (index 0) is the backdrop (srcOver). Upper layers use the selected mode. */
function blendModeEnumFor(mode, index) {
  if (index === 0 || mode === BLEND_MODE_TYPES.BLEND_NORMAL) {
    return null; // srcOver default
  }
  if (mode === BLEND_MODE_TYPES.BLEND_INVERT) {
    return BlendMode.Plus;
  }
  return SKIA_BLEND_ENUM[mode] ?? null;
}

/**
 * Invert mode inverts the single layer (1-layer stack) or every upper layer (multi-layer
 * stack, base stays normal) — matching the previous filter-kit Invert behavior.
 */
function isInverted(mode, index, layerCount) {
  if (mode !== BLEND_MODE_TYPES.BLEND_INVERT) {
    return false;
  }
  return layerCount === 1 || index > 0;
}

async function loadSkiaImageFromUri(uri) {
  if (!uri) {
    return null;
  }

  const filePath = uri.replace(/^file:\/\//, '');

  if (filePath.startsWith('/')) {
    try {
      const exists = await RNFS.exists(filePath);
      if (exists) {
        const base64 = await RNFS.readFile(filePath, 'base64');
        const data = Skia.Data.fromBase64(base64);
        const image = Skia.Image.MakeImageFromEncoded(data);
        if (image) {
          return image;
        }
      }
    } catch (_) {
      // Fall through to Skia.Data.fromURI.
    }
  }

  const uriCandidates = uri.startsWith('file://')
    ? [uri]
    : uri.startsWith('/')
      ? [`file://${uri}`, uri]
      : [uri];

  for (const candidate of uriCandidates) {
    try {
      const data = await Skia.Data.fromURI(candidate);
      const image = Skia.Image.MakeImageFromEncoded(data);
      if (image) {
        return image;
      }
    } catch (_) {
      // Try next candidate.
    }
  }

  return null;
}

/**
 * Renders the layer stack to an offscreen Skia surface at full export resolution and
 * writes a JPEG to the cache dir. Returns a file:// URI (or null on failure).
 */
export async function exportBlendToFile({ layers, mode, width, height, quality }) {
  const w = Math.round(width);
  const h = Math.round(height);
  if (!w || !h || !layers.length) {
    return null;
  }

  const surface = Skia.Surface.MakeOffscreen(w, h);
  if (!surface) {
    return null;
  }

  const canvas = surface.getCanvas();

  for (let index = 0; index < layers.length; index++) {
    const layer = layers[index];
    if (!layer?.uri) {
      continue;
    }

    // eslint-disable-next-line no-await-in-loop
    const image = await loadSkiaImageFromUri(layer.uri);
    if (!image) {
      continue;
    }

    const paint = Skia.Paint();
    paint.setAlphaf(layerOpacity(layer));

    const blendEnum = blendModeEnumFor(mode, index);
    if (blendEnum != null) {
      paint.setBlendMode(blendEnum);
    }

    if (isInverted(mode, index, layers.length)) {
      paint.setColorFilter(Skia.ColorFilter.MakeMatrix(INVERT_MATRIX));
    }

    const iw = image.width();
    const ih = image.height();
    const scale = Math.max(w / iw, h / ih); // cover
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    const degrees = layer.rotate || 0;

    canvas.save();
    if (degrees) {
      canvas.rotate(degrees, w / 2, h / 2);
    }
    canvas.drawImageRect(
      image,
      Skia.XYWHRect(0, 0, iw, ih),
      Skia.XYWHRect(dx, dy, dw, dh),
      paint,
    );
    canvas.restore();
  }

  const snapshot = surface.makeImageSnapshot();
  const jpegQuality = Math.round((quality || EXPORT_JPEG_QUALITY) * 100);
  const base64 = snapshot.encodeToBase64(ImageFormat.JPEG, jpegQuality);

  const path = `${RNFS.CachesDirectoryPath}/jxtp-blend-${Date.now()}.jpg`;
  await RNFS.writeFile(path, base64, 'base64');
  return `file://${path}`;
}

function MixBlendImagePreview(props) {
  const {
    layers = [],
    blendMode = { mode: BLEND_MODE_TYPES.BLEND_NORMAL },
    extractImageEnabled,
    captureRequestId = 0,
    exportWidth = 0,
    exportHeight = 0,
    previewWidth = 0,
    previewHeight = 0,
    onExtractImage,
  } = props;

  const mode = blendMode.mode;

  const visibleLayers = useMemo(
    () => layers.filter((layer) => layer?.uri && !layer.hidden),
    [layers],
  );

  const opacitySignature = useMemo(
    () => layersOpacitySignature(visibleLayers),
    [visibleLayers],
  );

  const layerStructureSignature = useMemo(
    () =>
      visibleLayers
        .map((layer, index) => `${index}:${layer.uri}:${layer.rotate || 0}:${layer.hidden ? 1 : 0}`)
        .join('|'),
    [visibleLayers],
  );

  const [previewUri, setPreviewUri] = useState(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const previewRequestRef = useRef(0);

  useEffect(() => {
    if (!visibleLayers.length || !previewWidth || !previewHeight) {
      setPreviewUri(null);
      setIsPreviewLoading(false);
      return undefined;
    }

    const requestId = ++previewRequestRef.current;
    let cancelled = false;
    setIsPreviewLoading(true);

    exportBlendToFile({
      layers: visibleLayers,
      mode,
      width: previewWidth,
      height: previewHeight,
      quality: PREVIEW_JPEG_QUALITY,
    })
      .then((uri) => {
        if (!cancelled && requestId === previewRequestRef.current && uri) {
          setPreviewUri(uri);
        }
      })
      .catch((err) => {
        console.log('Skia blend preview failed:', err);
      })
      .finally(() => {
        if (!cancelled && requestId === previewRequestRef.current) {
          setIsPreviewLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [layerStructureSignature, mode, opacitySignature, previewHeight, previewWidth, visibleLayers]);

  useEffect(() => {
    if (!extractImageEnabled || !onExtractImage || !visibleLayers.length) {
      return undefined;
    }

    const width = exportWidth > 0 ? exportWidth : previewWidth;
    const height = exportHeight > 0 ? exportHeight : previewHeight;
    if (!width || !height) {
      return undefined;
    }

    let cancelled = false;

    exportBlendToFile({
      layers: visibleLayers,
      mode,
      width,
      height,
      quality: EXPORT_JPEG_QUALITY,
    })
      .then((uri) => {
        if (!cancelled && uri) {
          onExtractImage(uri);
        }
      })
      .catch((err) => {
        console.log('Skia blend export failed:', err);
      });

    return () => {
      cancelled = true;
    };
    // opacitySignature captures per-layer opacity changes for re-export.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    extractImageEnabled,
    captureRequestId,
    mode,
    opacitySignature,
    visibleLayers,
    exportWidth,
    exportHeight,
    previewWidth,
    previewHeight,
    onExtractImage,
  ]);

  if (!visibleLayers.length || !previewWidth || !previewHeight) {
    return <View />;
  }

  return (
    <View style={[styles.imageBlendPreviewCotainer, { width: previewWidth, height: previewHeight }]}>
      {previewUri ? (
        <Image
          source={{ uri: previewUri }}
          resizeMode="cover"
          style={{ width: previewWidth, height: previewHeight }}
        />
      ) : null}
      {isPreviewLoading && !previewUri && (
        <View
          style={[styles.blendProcessingLabel, styles.blendProcessingLabelOpaque]}
          pointerEvents="none">
          <ActivityIndicator size="large" color="#CCCCCC" style={styles.blendProcessingSpinner} />
          <Text style={styles.blendProcessingText}>Processing...</Text>
        </View>
      )}
    </View>
  );
}

export default MixBlendImagePreview;
