// ==========================================================
// babel.config.js
// Plugin do react-native-reanimated DEVE ser o último
// ==========================================================

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
