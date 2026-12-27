const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('wasm', 'cjs');
config.resolver.assetExts.push('wasm');

// Tránh Metro theo dõi các thư mục build/CMake tạm thời của Android
// gây lỗi ENOENT khi Gradle đang biên dịch song song
const existingBlockList = config.resolver.blockList;
const androidBuildBlockList = [
  /[/\\]android[/\\]app[/\\]\.cxx[/\\].*/,
  /[/\\]android[/\\]app[/\\]build[/\\].*/,
  /[/\\]android[/\\]build[/\\].*/,
  /[/\\]android[/\\]\.gradle[/\\].*/,
];

config.resolver.blockList = Array.isArray(existingBlockList)
  ? [...existingBlockList, ...androidBuildBlockList]
  : existingBlockList
    ? [existingBlockList, ...androidBuildBlockList]
    : androidBuildBlockList;

module.exports = withNativeWind(config, { input: './global.css' });
