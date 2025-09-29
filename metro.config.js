// Metro configuration for Expo SDK 53
// Ensures Expo resolves TypeScript sources in node_modules
const { getDefaultConfig } = require('@expo/metro-config');

module.exports = getDefaultConfig(__dirname);
