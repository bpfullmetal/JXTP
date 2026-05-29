/*
 *
 * Controller constants
 *
 */

export const ADD_NEW_IMAGE = 'app/controller/ADD_NEW_IMAGE';
export const SYNC_GALLERY_IMAGES = 'app/controller/SYNC_GALLERY_IMAGES';
export const COMPLETE_ONBOARDING = 'app/controller/COMPLETE_ONBOARDING';
export const DELETE_IMAGE = 'app/controller/DELETE_IMAGE';
export const SELECT_IMAGE = 'app/controller/SELECT_IMAGE';
export const UPDATE_CONTROL_IMAGE = 'app/controller/UPDATE_CONTROL_IMAGE';

export const DEFAULT_FIRST_IMAGE_TRANSPARENCY = 1;
export const DEFAULT_NEW_IMAGE_TRANSPARENCY = 0.5;

/** Max image layers per project. Blending cost grows per layer, so cap to protect memory/perf. */
export const MAX_PROJECT_LAYERS = 5;
export const MAX_PROJECT_LAYERS_MESSAGE = 'Maximum of 5 images per project.';

/**
 * Opacity granularity for the live blend-filter preview while dragging. The slider thumb stays
 * smooth (0.01), but we only re-run the GPU filter at these steps to keep real-time drag fluid.
 */
export const LIVE_PREVIEW_OPACITY_STEP = 0.05;

/** Committed stack over the live camera after USE (must stay semi-transparent). */
export const CAMERA_MERGED_OVERLAY_TRANSPARENCY = DEFAULT_NEW_IMAGE_TRANSPARENCY;

export const getNewImageTransparency = (hasExistingLayer) =>
  hasExistingLayer ? DEFAULT_NEW_IMAGE_TRANSPARENCY : DEFAULT_FIRST_IMAGE_TRANSPARENCY;

/** True when a committed layer already exists under a new capture (not the in-progress newImage). */
export const hasLayerUnderNewCapture = (originImage, mixedOriginImages = []) =>
  Boolean(originImage?.uri) || mixedOriginImages.some((layer) => layer?.uri);

/** Bottom → top stack: mixedOriginImages, then origin, then new (deduped by uri). */
export const buildLayerStack = (mixedOriginImages = [], originImage, newImage) => {
  const layers = [...mixedOriginImages];

  if (originImage?.uri && !layers.some((layer) => layer.uri === originImage.uri)) {
    layers.push(originImage);
  }

  if (newImage?.uri && !layers.some((layer) => layer.uri === newImage.uri)) {
    layers.push(newImage);
  }

  return layers;
};

export const getOriginLayerIndex = (mixedOriginImages = [], originImage) =>
  mixedOriginImages.length > 0 && originImage?.uri ? mixedOriginImages.length : -1;

export const getNewLayerIndex = (mixedOriginImages = [], originImage, newImage) => {
  if (!newImage?.uri) {
    return -1;
  }

  if (mixedOriginImages.length > 0) {
    return mixedOriginImages.length + (originImage?.uri ? 1 : 0);
  }

  return originImage?.uri ? 1 : 0;
};

export const SKIP_DELETE_LAYER_CONFIRM_KEY = '@jxtp/skipDeleteLayerConfirm';

/** Shown once on the USE (rotate) step to explain pinch/pan. */
export const SEEN_ROTATE_POSITION_HINT_KEY = '@jxtp/seenRotatePositionHint';

/** Shown once near the opacity slider until the user first adjusts it. */
export const SEEN_ADJUST_OPACITY_HINT_KEY = '@jxtp/seenAdjustOpacityHint';

/** Camera JPEG quality (was 0.5 — caused soft/grainy sources). */
export const CAMERA_CAPTURE_QUALITY = 0.92;

/** Final export / ViewShot JPEG quality. */
export const EXPORT_JPEG_QUALITY = 1;

/** Gallery picker compression. */
export const GALLERY_PICKER_QUALITY = 0.92;

/** Shared pinch/pan limits for rotate-step image positioning. */
export const IMAGE_ZOOM_PROPS = {
  panToMove: true,
  pinchToZoom: true,
  enableCenterFocus: false,
  minScale: 1,
  maxScale: 4,
  maxOverflow: 0,
};

/** Bake zoom/pan into a layer URI for blend stack / composite handoff. */
export const applyLayerUriAtIndex = (layers, layerIndex, uri) => {
  if (!uri || layerIndex < 0 || layerIndex >= layers.length) {
    return layers;
  }

  return layers.map((layer, index) => {
    if (index !== layerIndex) {
      return layer;
    }

    return {
      ...layer,
      originUri: layer.originUri || layer.uri,
      uri,
      rotate: layer.rotate || 0,
    };
  });
};

/**
 * Layer list for rotate/preview UI: committed photos from blendLayerStack plus the
 * in-progress capture (redux only keeps a flattened camera composite + new).
 */
export const buildDisplayLayerStack = (
  blendLayerStack,
  newImage,
  { includePendingNew, getLayerDataArray, normalizeLayerStack },
) => {
  const committed = normalizeLayerStack(blendLayerStack.filter((layer) => layer?.uri));

  if (
    includePendingNew &&
    newImage?.uri &&
    !committed.some((layer) => layer.uri === newImage.uri)
  ) {
    return [...committed, { ...newImage }];
  }

  const fromRedux = getLayerDataArray().filter((layer) => layer?.uri);
  if (committed.length >= fromRedux.length) {
    return committed;
  }

  return fromRedux;
};
