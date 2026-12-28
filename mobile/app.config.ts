import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Prakriti",
  slug: "prakriti",
  icon: "./assets/icon.png",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
  ios: { bundleIdentifier: "org.prakriti.explorer" },
  android: { package: "org.prakriti.explorer", blockedPermissions: ["android.permission.RECORD_AUDIO"] },
  plugins: [
    "expo-font",
    [
      "expo-audio",
      { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false },
    ],
    "expo-secure-store",
    [
      "expo-image-picker",
      {
        photosPermission: "Choose a nature photo for your field journal.",
        cameraPermission: "Take a nature photo for your field journal.",
        microphonePermission: false,
      },
    ],
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        locationWhenInUsePermission: "Add the spot you found to your discovery when you choose to share it.",
      },
    ],
  ],
  extra: {
    eas: {
      projectId: "fafc13f3-4007-48e3-950a-894e99eed0fd",
    },
  },
};
export default config;
