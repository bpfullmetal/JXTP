module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./app'],
        alias: {
          app: './app',
          components: './app/components',
          containers: './app/containers',
          images: './app/images',
          localization: './app/localization',
          utils: './app/utils',
          underscore: 'lodash',
        },
      },
    ],
    '@babel/plugin-transform-class-static-block',
    // react-native-worklets plugin powers Reanimated 4; it MUST be listed last.
    'react-native-worklets/plugin',
  ],
};
