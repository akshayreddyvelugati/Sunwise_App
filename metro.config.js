// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add resolution for problematic modules
config.resolver.extraNodeModules = {
  'react': path.resolve(__dirname, 'node_modules/react'),
  'react-native': path.resolve(__dirname, 'node_modules/react-native'),
  'web-streams-polyfill/ponyfill/es6': path.resolve(__dirname, 'src/utils/web-streams-mock.js'),
  'web-streams-polyfill': path.resolve(__dirname, 'src/utils/web-streams-mock.js'),
  'stream': path.resolve(__dirname, 'src/utils/polyfills.js'),
  'events': path.resolve(__dirname, 'src/utils/polyfills.js')
};

module.exports = config;