/**
 *
 * Image Gallery
 *
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, SafeAreaView, ScrollView, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { connect, useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';

import images from 'images';
import { HeaderSafeArea } from '../ViewController';
import GalleryTipsModal from './GalleryTipsModal';
import { styles as viewControllerStyles } from '../ViewController/styles';
import { styles } from './styles';
import { selectImage, syncGalleryImages } from '../ViewController/actions';
import { listGalleryImagePaths, toGalleryDisplayUri } from 'utils/galleryStorage';

/** Fixed 2×6 placeholder grid; user images cover slots until all are filled. */
const PLACEHOLDER_GRID_COUNT = 8;

/**
 * Single grid cell. Keeps the placeholder behind the photo so a slow/failed
 * decode shows the placeholder instead of an empty gap, and retries a few
 * times if a local file:// image fails to load on first mount.
 */
function GalleryImageCell({ uri, onPress }) {
  const [retryToken, setRetryToken] = useState(0);

  return (
    <View style={styles.imageContainer}>
      <Image source={images.previewBackground} resizeMode="cover" style={styles.placeholderImage} />
      {uri ? (
        <TouchableOpacity style={styles.galleryImageTouch} activeOpacity={0.9} onPress={onPress}>
          <Image
            key={`${uri}-${retryToken}`}
            source={{ uri: toGalleryDisplayUri(uri) }}
            resizeMode="cover"
            style={styles.galleryImage}
            onError={() => setRetryToken((token) => (token < 3 ? token + 1 : token))}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function ImageGallery(props) {
  const { gallery, isNew } = props;

  const dispatch = useDispatch();
  const [tipsVisible, setTipsVisible] = useState(false);

  const slotCount = useMemo(
    () => Math.max(PLACEHOLDER_GRID_COUNT, gallery.length),
    [gallery.length],
  );

  useEffect(() => {
    if (isNew && gallery.length < 1) {
      props.navigation.navigate('Home');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gallery, isNew]);

  // Re-list the gallery folder whenever this screen gains focus so the grid
  // reflects what's actually on disk (covers first load + newly saved images).
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      listGalleryImagePaths()
        .then((paths) => {
          if (!cancelled) {
            dispatch(syncGalleryImages(paths));
          }
        })
        .catch((error) => {
          console.log('Gallery refresh failed:', error?.message || error);
        });

      return () => {
        cancelled = true;
      };
    }, [dispatch]),
  );

  const handlerSelectImage = useCallback(
    (imageUri) => {
      dispatch(selectImage(imageUri));
      props.navigation.navigate('GalleryImagePreview');
    },
    [dispatch, props.navigation],
  );

  return (
    <View style={styles.screen}>
      <HeaderSafeArea
        lightGreyBackground
        showHelpButton
        onHelpPress={() => setTipsVisible(true)}
      />

      <View style={styles.gridViewport}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          scrollEnabled={gallery.length > 0}
          bounces={gallery.length > 0}
          showsVerticalScrollIndicator={gallery.length > PLACEHOLDER_GRID_COUNT}
        >
          {Array.from({ length: slotCount }, (_value, index) => {
            const imageUri = gallery[index];

            return (
              <GalleryImageCell
                key={`gallery-slot-${index}`}
                uri={imageUri}
                onPress={imageUri ? () => handlerSelectImage(imageUri) : undefined}
              />
            );
          })}
        </ScrollView>
      </View>

      <SafeAreaView style={styles.footerOverlay} pointerEvents="box-none">
        <TouchableWithoutFeedback onPress={() => props.navigation.navigate('ViewController')}>
          <Image source={images.buttonCamera} resizeMode="contain" style={viewControllerStyles.cameraImage} />
        </TouchableWithoutFeedback>
      </SafeAreaView>

      <GalleryTipsModal visible={tipsVisible} onClose={() => setTipsVisible(false)} />
    </View>
  );
}

const mapStateToProps = (state) => ({
  gallery: state.controller.images,
  isNew: state.controller.isNew,
});

export default connect(mapStateToProps)(ImageGallery);
