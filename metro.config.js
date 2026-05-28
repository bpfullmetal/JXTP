/**
 * Metro configuration for React Native
 * https://github.com/facebook/react-native
 *
 * @format
 */

const path = require('path');

const appRoot = path.resolve(__dirname, 'app');

module.exports = {
  server: {
    port: 8081,
  },
  resolver: {
    sourceExts: ['js', 'json', 'ts', 'tsx', 'ios.js', 'android.js'],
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
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: false,
      },
    }),
  },
};
