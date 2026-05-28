/*
 *
 * Controller actions
 *
 */

import {
  ADD_NEW_IMAGE,
  COMPLETE_ONBOARDING,
  DELETE_IMAGE,
  SELECT_IMAGE,
  SYNC_GALLERY_IMAGES,
  UPDATE_CONTROL_IMAGE,
} from './constants';

export function completeOnboarding() {
  return {
    type: COMPLETE_ONBOARDING,
  };
}

export function addNewImage(imageUri) {
  return {
    type: ADD_NEW_IMAGE,
    uri: imageUri,
  };
}

export function syncGalleryImages(imageUris) {
  return {
    type: SYNC_GALLERY_IMAGES,
    images: imageUris,
  };
}

export function deleteImage(imageUri) {
  return {
    type: DELETE_IMAGE,
    uri: imageUri,
  };
}

export function selectImage(imageUri) {
  return {
    type: SELECT_IMAGE,
    uri: imageUri,
  };
}

export function updateControlImage(data) {
  return {
    type: UPDATE_CONTROL_IMAGE,
    data,
  };
}
