/**
 *
 * App.js
 *
 * This component is the skeleton around the actual pages, and should only
 * contain code that should be seen on all pages. (e.g. navigation bar)
 *
 */
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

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

  return (
    <NavigationContainer ref={ref}>
      <RootStack />
    </NavigationContainer>
  );
}

export default App;
