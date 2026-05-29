import { Dimensions, PixelRatio } from 'react-native';

const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Dimensions.get('window').height;

export const DEFAULT_CANVAS_ASPECT = 1;

export const PROJECT_RATIO_OPTIONS = [
  { id: 'square', label: 'Square', ratioLabel: '1:1', aspectRatio: 1 },
  { id: 'portrait', label: 'Portrait', ratioLabel: '3:4', aspectRatio: 3 / 4 },
  { id: 'landscape', label: 'Landscape', ratioLabel: '4:3', aspectRatio: 4 / 3 },
];

export const DEFAULT_PROJECT_RATIO_ID = 'square';
export const PORTRAIT_PROJECT_RATIO_ID = 'portrait';

export function shouldPlaceThumbnailsBesidePreview(ratioId) {
  return ratioId === PORTRAIT_PROJECT_RATIO_ID;
}

export function shouldPlaceBlendModesBesidePreview(ratioId) {
  return ratioId === PORTRAIT_PROJECT_RATIO_ID;
}

/** Layout when vertical blend-mode strip sits on the right of the preview. */
export const BLEND_MODE_COLUMN_MARGIN = 2;
export const BLEND_MODE_COLUMN_WIDTH = 76;
export const BLEND_MODE_COLUMN_RESERVE = BLEND_MODE_COLUMN_MARGIN + BLEND_MODE_COLUMN_WIDTH;

export function getProjectRatioAspect(ratioId) {
  const option = PROJECT_RATIO_OPTIONS.find((item) => item.id === ratioId);
  return option?.aspectRatio ?? DEFAULT_CANVAS_ASPECT;
}

/** Layout when vertical thumbnails sit on the right of the preview. */
export const LAYER_PREVIEW_LEFT_PADDING = 5;
export const LAYER_THUMBNAIL_COLUMN_MARGIN = 2;
export const LAYER_THUMBNAIL_COLUMN_WIDTH = 68;
export const LAYER_THUMBNAIL_COLUMN_PADDING = 5;
export const LAYER_THUMBNAIL_ROW_RESERVE =
  LAYER_PREVIEW_LEFT_PADDING + LAYER_THUMBNAIL_COLUMN_MARGIN + LAYER_THUMBNAIL_COLUMN_WIDTH;

export function computePreviewSize(
  aspectRatio = DEFAULT_CANVAS_ASPECT,
  isSmallDevice = deviceHeight < 800,
  reservedHorizontal = 0,
) {
  const safeAspect = aspectRatio > 0 ? aspectRatio : DEFAULT_CANVAS_ASPECT;
  const maxHeight = deviceHeight * (isSmallDevice ? 0.5 : 0.56);
  const maxWidth = Math.max(0, deviceWidth - reservedHorizontal);

  let width = maxWidth;
  let height = width / safeAspect;

  if (height > maxHeight) {
    height = maxHeight;
    width = height * safeAspect;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
    aspectRatio: safeAspect,
  };
}

/** Scale exports for device pixel density (sharper saves than 1× preview layout). */
export function getExportPixelRatio() {
  return Math.min(PixelRatio.get(), 3);
}

export function computeExportSize(previewSize) {
  const scale = getExportPixelRatio();
  return {
    width: Math.round(previewSize.width * scale),
    height: Math.round(previewSize.height * scale),
    scale,
  };
}

/**
 * Cap (in device pixels) for live-preview source decode/compositing. Keeps the on-screen
 * blend preview light on memory/GPU while the saved export still renders at full export size.
 */
export const PREVIEW_MAX_DECODE_PX = 900;

/**
 * Scale (0–1] to render the live preview at. We shrink the layout box so iOS decodes smaller
 * textures, then visually scale the box back up to fill the preview area. Export is unaffected.
 */
export function computePreviewRenderScale(
  previewSize,
  pixelRatio = PixelRatio.get(),
  maxDecodePx = PREVIEW_MAX_DECODE_PX,
) {
  const longestPx = Math.max(previewSize?.width || 0, previewSize?.height || 0) * pixelRatio;
  if (!longestPx) {
    return 1;
  }
  return Math.min(1, maxDecodePx / longestPx);
}
