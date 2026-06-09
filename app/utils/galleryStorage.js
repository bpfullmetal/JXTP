import * as RNFS from '@dr.pogodin/react-native-fs';

/** In-app gallery folder (not the iOS Photos "JXTP" album). */
export const GALLERY_DIR = `${RNFS.DocumentDirectoryPath}/jxtp/`;

const IMAGE_EXT = /\.(jpe?g|png)$/i;

export function toGalleryDisplayUri(path) {
  if (!path) {
    return path;
  }
  const stripped = path.replace(/^file:\/\//, '');
  return `file://${stripped}`;
}

export function toGalleryStoragePath(path) {
  if (!path) {
    return path;
  }
  return path.replace(/^file:\/\//, '');
}

export async function ensureGalleryDir() {
  const exists = await RNFS.exists(GALLERY_DIR);
  if (!exists) {
    await RNFS.mkdir(GALLERY_DIR);
  }
}

/** List saved juxtapose files on disk, oldest first (matches save order). */
export async function listGalleryImagePaths() {
  await ensureGalleryDir();
  const entries = await RNFS.readDir(GALLERY_DIR);

  return entries
    .filter((entry) => entry.isFile() && IMAGE_EXT.test(entry.name))
    .sort((a, b) => new Date(a.mtime).getTime() - new Date(b.mtime).getTime())
    .map((entry) => toGalleryStoragePath(entry.path));
}

export function buildGalleryDestPath(sourcePath) {
  const match = IMAGE_EXT.exec(sourcePath || '');
  const ext = match ? match[0].toLowerCase() : '.jpg';
  const name = `jxtp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`;
  return `${GALLERY_DIR}${name}`;
}
