// Configuración Babel para Expo SDK 51 + expo-router.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
