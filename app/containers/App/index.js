/**
 *
 * App.js
 *
 * This component is the skeleton around the actual pages, and should only
 * contain code that should be seen on all pages. (e.g. navigation bar)
 *
 */
import * as React from 'react';
import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { syncGalleryImages } from '../ViewController/actions';
import { listGalleryImagePaths } from 'utils/galleryStorage';

// Screens
import ImageGallery from '../ImageGallery';
import GalleryImagePreview from '../GalleryImagePreview';
import Home from '../Home';
import ViewController from '../ViewController';

const Stack = createStackNavigator();

function RootStack() {
  const isNew = useSelector((state) => state.controller.isNew);

  return (
    <Stack.Navigator initialRouteName={isNew ? 'Home' : 'ImageGallery'}>
      <Stack.Screen name="ImageGallery" component={ImageGallery} options={{ headerShown: false }} />
      <Stack.Screen name="GalleryImagePreview" component={GalleryImagePreview} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
      <Stack.Screen name="ViewController" component={ViewController} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function App() {
  const ref = React.useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    let cancelled = false;

    listGalleryImagePaths()
      .then((images) => {
        if (!cancelled) {
          dispatch(syncGalleryImages(images));
        }
      })
      .catch((error) => {
        console.log('Gallery sync failed:', error?.message || error);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  return (
    <NavigationContainer ref={ref}>
      <RootStack />
    </NavigationContainer>
  );
}

export default App;
