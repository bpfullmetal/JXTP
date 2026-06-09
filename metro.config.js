const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const appRoot = path.resolve(__dirname, 'app');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  server: {
    port: 8081,
  },
  resolver: {
    extraNodeModules: {
      app: appRoot,
      components: path.join(appRoot, 'components'),
      containers: path.join(appRoot, 'containers'),
      images: path.join(appRoot, 'images'),
      localization: path.join(appRoot, 'localization'),
      utils: path.join(appRoot, 'utils'),
      underscore: path.resolve(__dirname, 'node_modules/lodash'),
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
