# Welcome to Wally 👋

Wally is a premium personal finance tracking app built with Expo and React Native.

## 🚀 Get started

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Start the app

   ```bash
   pnpm start
   ```

## 🛠️ Build Instructions

### Local Development Build

To run the app locally on an emulator or physical device:

**Android:**

```bash
pnpm android
```

**iOS:**

```bash
pnpm ios
```

### Build with Expo (EAS Build)

To create a production-ready build using Expo Application Services:

1. Install EAS CLI:

   ```bash
   npm install -g eas-cli
   ```

2. Build for specific platforms:

**Android:**

```bash
eas build --platform android
```

**iOS:**

```bash
eas build --platform ios
```

**All Platforms:**

```bash
eas build --platform all

eas build --platform android --profile preview
```

```
# 1. Làm sạch triệt để một lần nữa
npx expo prebuild --clean

# 2. Build lại APK
cd android
./gradlew assembleRelease
```

## 📚 Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## 🤝 Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
