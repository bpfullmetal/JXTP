/*
 *
 * Controller constants
 *
 */

export const ADD_NEW_IMAGE = 'app/controller/ADD_NEW_IMAGE';
export const COMPLETE_ONBOARDING = 'app/controller/COMPLETE_ONBOARDING';
export const DELETE_IMAGE = 'app/controller/DELETE_IMAGE';
export const SELECT_IMAGE = 'app/controller/SELECT_IMAGE';
export const UPDATE_CONTROL_IMAGE = 'app/controller/UPDATE_CONTROL_IMAGE';

export const DEFAULT_FIRST_IMAGE_TRANSPARENCY = 1;
export const DEFAULT_NEW_IMAGE_TRANSPARENCY = 0.5;

export const getNewImageTransparency = (hasExistingLayer) =>
  hasExistingLayer ? DEFAULT_NEW_IMAGE_TRANSPARENCY : DEFAULT_FIRST_IMAGE_TRANSPARENCY;

export const SKIP_DELETE_LAYER_CONFIRM_KEY = '@jxtp/skipDeleteLayerConfirm';

/** Camera JPEG quality (was 0.5 — caused soft/grainy sources). */
export const CAMERA_CAPTURE_QUALITY = 0.92;

/** Final export / ViewShot JPEG quality. */
export const EXPORT_JPEG_QUALITY = 1;

/** Gallery picker compression. */
export const GALLERY_PICKER_QUALITY = 0.92;
