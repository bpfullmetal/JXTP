/**
 *
 * Gallery image preview
 *
 */

import React, { useCallback, useState } from 'react';
import { Alert, Image, SafeAreaView, TouchableOpacity, View } from 'react-native';
import { connect, useDispatch } from 'react-redux';
import * as RNFS from '@dr.pogodin/react-native-fs';

import { HeaderSafeArea } from '../ViewController';
import DeleteLayerConfirmModal from '../ViewController/DeleteLayerConfirmModal';
import images from 'images';
import { toGalleryDisplayUri, toGalleryStoragePath } from 'utils/galleryStorage';
import { shareImageFile } from 'utils/shareImage';
import { styles } from './styles';
import { deleteImage } from '../ViewController/actions';

export function GalleryImagePreview(props) {
  const { selectedUri } = props;

  const dispatch = useDispatch();
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);

  const handlerShareImage = useCallback(async () => {
    try {
      await shareImageFile(selectedUri);
    } catch (error) {
      Alert.alert('Could not share image', 'Please try again.');
      console.log('share failed:', error?.message || error);
    }
  }, [selectedUri]);

  const handlerRemoveImage = useCallback(() => {
    RNFS.unlink(selectedUri)
      .then((path) => {
        console.log('FILE DELETED', path);
      })
      .catch((err) => {
        console.log(err.message);
      });

    dispatch(deleteImage(selectedUri));
    props.navigation.navigate('ImageGallery');
  }, [dispatch, props.navigation, selectedUri]);

  const handleDeleteConfirm = useCallback(() => {
    setDeleteConfirmVisible(false);
    handlerRemoveImage();
  }, [handlerRemoveImage]);

  return (
    <View style={styles.screen}>
      <HeaderSafeArea />

      <View style={styles.imagePreview}>
        <Image
          source={{ isStatic: true, uri: toGalleryDisplayUri(selectedUri) }}
          resizeMode="contain"
          style={styles.image}
        />
      </View>

      <SafeAreaView style={styles.footerSafeArea}>
        <View style={styles.btnsGroupWrapper}>
          <View style={styles.footerBtnWrapper}>
            <TouchableOpacity onPress={() => props.navigation.navigate('ImageGallery')}>
              <Image source={images.buttonBack} resizeMode="contain" style={styles.buttonImage} />
            </TouchableOpacity>
          </View>
          <View style={styles.footerBtnWrapper}>
            <TouchableOpacity onPress={() => setDeleteConfirmVisible(true)}>
              <Image source={images.buttonDelete} resizeMode="contain" style={styles.buttonDelete} />
            </TouchableOpacity>
          </View>
          <View style={styles.footerBtnWrapper}>
            <TouchableOpacity onPress={handlerShareImage}>
              <Image source={images.buttonShare} resizeMode="contain" style={styles.buttonImage} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <DeleteLayerConfirmModal
        visible={deleteConfirmVisible}
        message="This image will be removed from your gallery and cannot be undone."
        showDontShowAgain={false}
        onCancel={() => setDeleteConfirmVisible(false)}
        onConfirm={handleDeleteConfirm}
      />
    </View>
  );
}

const mapStateToProps = (state) => ({ selectedUri: state.controller.selected });

export default connect(mapStateToProps)(GalleryImagePreview);
