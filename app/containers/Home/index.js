/**
 *
 * Home - landing screen for new users
 *
 */

import React, { useCallback, useEffect } from 'react';
import { Image, SafeAreaView, Text, TouchableWithoutFeedback, View } from 'react-native';
import { connect, useDispatch } from 'react-redux';

import images from 'images';
import { completeOnboarding } from '../ViewController/actions';
import { HeaderSafeArea } from '../ViewController';
import { styles as viewControllerStyles } from '../ViewController/styles';
import HomeTutorial from './HomeTutorial';
import { tutorialTextStyle } from './tutorialTheme';
import { styles } from './styles';

export function Home(props) {
  const { gallery } = props;
  const dispatch = useDispatch();

  useEffect(() => {
    if (gallery.length > 0) {
      dispatch(completeOnboarding());
      props.navigation.navigate('ImageGallery');
    }
  }, [gallery, dispatch, props.navigation]);

  const openCamera = useCallback(() => {
    dispatch(completeOnboarding());
    props.navigation.navigate('ViewController');
  }, [dispatch, props.navigation]);

  return (
    <View style={styles.screen}>
      <HeaderSafeArea compact />

      <View style={styles.content}>
        <HomeTutorial />
      </View>

      <SafeAreaView style={styles.footerOverlay} pointerEvents="box-none">
        <View style={styles.footer}>
          <Text
            style={[tutorialTextStyle, styles.getStartedText]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            GET STARTED!
          </Text>
          <View style={viewControllerStyles.btnsGroupWrapper}>
            <View style={viewControllerStyles.footerBtnWrapper} />
            <View style={viewControllerStyles.footerBtnWrapper}>
              <TouchableWithoutFeedback onPress={openCamera}>
                <Image
                  source={images.buttonCamera}
                  resizeMode="contain"
                  style={viewControllerStyles.cameraImage}
                />
              </TouchableWithoutFeedback>
            </View>
            <View style={viewControllerStyles.footerBtnWrapper} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const mapStateToProps = (state) => ({ gallery: state.controller.images });

export default connect(mapStateToProps)(Home);
