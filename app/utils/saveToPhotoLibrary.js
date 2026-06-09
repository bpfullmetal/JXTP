import { PermissionsAndroid, Platform } from 'react-native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';

import { toShareableFileUri } from 'utils/shareImage';

/** Album name in the device Photos app (iOS album; Android Pictures/JXTP-style folder). */
export const PHOTOS_ALBUM_NAME = 'JXTP';

async function ensureAndroidSavePermission() {
  if (Platform.OS !== 'android') {
    return true;
  }

  const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
  const hasPermission = await PermissionsAndroid.check(permission);
  if (hasPermission) {
    return true;
  }

  const status = await PermissionsAndroid.request(permission);
  return status === PermissionsAndroid.RESULTS.GRANTED;
}

/**
 * Saves a local image file to the device photo library in the JXTP album.
 */
export async function saveImageToPhotoLibrary(imageUri) {
  const fileUri = toShareableFileUri(imageUri);
  if (!fileUri) {
    throw new Error('No image to save');
  }

  if (!(await ensureAndroidSavePermission())) {
    throw new Error('Photos permission denied');
  }

  return CameraRoll.save(fileUri, {
    type: 'photo',
    album: PHOTOS_ALBUM_NAME,
  });
}
