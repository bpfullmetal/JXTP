/**
 * app.js
 *
 * This is the entry file for the application, only setup and boilerplate
 * code.
 */

// Import all the third party stuff
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import analytics from '@react-native-firebase/analytics';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// Import root app
import App from './containers/App';
import LanguageProvider from 'containers/LanguageProvider';

import configureStore from './configureStore';
import { translationMessages } from './i18n';

// Create redux store with history
const initialState = {};
const { store, persistor } = configureStore(initialState);

function AppRoot() {
  useEffect(() => {
    if (!__DEV__) {
      return;
    }

    analytics()
      .logEvent('debug_app_launch', { platform: Platform.OS })
      .catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <LanguageProvider messages={translationMessages}>
            <App />
          </LanguageProvider>
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}

export default AppRoot;
