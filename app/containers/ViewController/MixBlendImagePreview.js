/**
 * Composites all image layers with a single global blend mode (bottom → top) using Skia.
 * The base (index 0) layer is the blend backdrop; each upper layer is composited onto the
 * accumulated canvas with the selected blend mode. Layer opacity is applied as alpha only
 * (Skia's `opacity`/`setAlphaf`), so semi-transparent pixels do not lighten the composite.
 *
 * Live preview renders declaratively in a <Canvas>; saving renders the same stack to an
 * offscreen Skia surface at full export resolution and writes a JPEG to disk.
 */

import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import {
  BlendMode,
  Canvas,
  ColorMatrix,
  Group,
  Image as SkiaImage,
  ImageFormat,
  Skia,
  useImage,
} from '@shopify/react-native-skia';
import * as RNFS from '@dr.pogodin/react-native-fs';

import { BLEND_MODE_TYPES } from './BlendModesList';
import { EXPORT_JPEG_QUALITY } from './constants';
import { styles } from './styles';

const DEG_TO_RAD = Math.PI / 180;

/** Inverts RGB, preserves alpha. 5x4 row-major color matrix. */
const INVERT_MATRIX = [
  -1, 0, 0, 0, 1,
  0, -1, 0, 0, 1,
  0, 0, -1, 0, 1,
  0, 0, 0, 1, 0,
];

/** Mode → Skia blend-mode string (declarative <Image blendMode>). */
const SKIA_BLEND_STR = {
  [BLEND_MODE_TYPES.BLEND_MULTIPLY]: 'multiply',
  [BLEND_MODE_TYPES.BLEND_COLOR_BURN]: 'colorBurn',
  [BLEND_MODE_TYPES.BLEND_DARKEN]: 'darken',
  [BLEND_MODE_TYPES.BLEND_LIGHTEN]: 'lighten',
  [BLEND_MODE_TYPES.BLEND_EXCLUSION]: 'exclusion',
  [BLEND_MODE_TYPES.BLEND_OVERLAY]: 'overlay',
  [BLEND_MODE_TYPES.BLEND_SCREEN]: 'screen',
  [BLEND_MODE_TYPES.BLEND_SHARP]: 'luminosity',
  [BLEND_MODE_TYPES.BLEND_STEEP]: 'saturation',
  [BLEND_MODE_TYPES.BLEND_EMBER]: 'hardLight',
  [BLEND_MODE_TYPES.BLEND_GLEAM]: 'plus',
  [BLEND_MODE_TYPES.BLEND_DOWN]: 'difference',
  [BLEND_MODE_TYPES.BLEND_HUE]: 'hue',
  [BLEND_MODE_TYPES.BLEND_COLOR]: 'color',
};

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
function blendModeStrFor(mode, index) {
  if (index === 0 || mode === BLEND_MODE_TYPES.BLEND_NORMAL) {
    return undefined; // srcOver
  }
  if (mode === BLEND_MODE_TYPES.BLEND_INVERT) {
    return 'plus';
  }
  return SKIA_BLEND_STR[mode];
}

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

function LayerImage({ layer, index, mode, layerCount, width, height }) {
  const image = useImage(layer.uri);

  if (!image) {
    return null;
  }

  const opacity = layerOpacity(layer);
  const rotate = (layer.rotate || 0) * DEG_TO_RAD;
  const blendMode = blendModeStrFor(mode, index);
  const inverted = isInverted(mode, index, layerCount);

  const imageNode = (
    <SkiaImage
      image={image}
      x={0}
      y={0}
      width={width}
      height={height}
      fit="cover"
      opacity={opacity}
      blendMode={blendMode}>
      {inverted ? <ColorMatrix matrix={INVERT_MATRIX} /> : null}
    </SkiaImage>
  );

  if (!rotate) {
    return imageNode;
  }

  return (
    <Group transform={[{ rotate }]} origin={{ x: width / 2, y: height / 2 }}>
      {imageNode}
    </Group>
  );
}

function SkiaBlendCanvas({ layers, mode, width, height }) {
  return (
    <View style={[styles.imageBlendPreviewCotainer, { width, height }]}>
      <Canvas style={{ width, height }}>
        {layers.map((layer, index) => (
          <LayerImage
            key={`${layer.id || layer.uri}-${index}`}
            layer={layer}
            index={index}
            mode={mode}
            layerCount={layers.length}
            width={width}
            height={height}
          />
        ))}
      </Canvas>
    </View>
  );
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
    const data = await Skia.Data.fromURI(layer.uri);
    const image = Skia.Image.MakeImageFromEncoded(data);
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
    <SkiaBlendCanvas
      layers={visibleLayers}
      mode={mode}
      width={previewWidth}
      height={previewHeight}
    />
  );
}

export default MixBlendImagePreview;
