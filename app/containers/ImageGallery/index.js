/**
 *
 * Image Gallery
 *
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, SafeAreaView, ScrollView, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { connect, useDispatch } from 'react-redux';

import images from 'images';
import { HeaderSafeArea } from '../ViewController';
import GalleryTipsModal from './GalleryTipsModal';
import { styles as viewControllerStyles } from '../ViewController/styles';
import { styles } from './styles';
import { selectImage } from '../ViewController/actions';
import { toGalleryDisplayUri } from 'utils/galleryStorage';

/** Fixed 2×6 placeholder grid; user images cover slots until all are filled. */
const PLACEHOLDER_GRID_COUNT = 12;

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
            const showPlaceholder = index < PLACEHOLDER_GRID_COUNT;

            return (
              <View style={styles.imageContainer} key={`gallery-slot-${index}`}>
                {showPlaceholder ? (
                  <Image
                    source={images.previewBackground}
                    resizeMode="cover"
                    style={styles.placeholderImage}
                  />
                ) : null}
                {imageUri ? (
                  <TouchableOpacity
                    style={styles.galleryImageTouch}
                    activeOpacity={0.9}
                    onPress={() => handlerSelectImage(imageUri)}
                  >
                    <Image
                      source={{ uri: toGalleryDisplayUri(imageUri) }}
                      resizeMode="cover"
                      style={styles.galleryImage}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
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
