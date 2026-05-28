module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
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
  ],
};
