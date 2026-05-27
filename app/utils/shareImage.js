import { Platform, Share } from 'react-native';

/** Local file paths from RNFS need a file:// URI for the native share sheet. */
export function toShareableFileUri(path) {
  if (!path) {
    return null;
  }
  if (path.startsWith('file://')) {
    return path;
  }
  return `file://${path}`;
}

/**
 * Opens the OS share sheet (Messages, Mail, Save Image, etc.) for a saved image file.
 */
export async function shareImageFile(imageUri) {
  const url = toShareableFileUri(imageUri);
  if (!url) {
    throw new Error('No image to share');
  }

  const options = Platform.select({
    ios: { url },
    android: { url, type: 'image/jpeg' },
    default: { url, message: 'Created with JXTP' },
  });

  return Share.share(options);
}
