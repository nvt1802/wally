export default ({ config }) => {
  const version = process.env.EXPO_PUBLIC_APP_VERSION || config.version || "1.0.0";
  
  // Simple versionCode logic: 1.2.3 -> 10203
  const parts = version.split('.');
  const versionCode = parts.reduce((acc, part) => acc * 100 + (parseInt(part) || 0), 0);

  return {
    ...config,
    version: version,
    android: {
      ...config.android,
      versionCode: versionCode,
    },
    ios: {
      ...config.ios,
      buildNumber: version,
    }
  };
};
