# FeadRast

A React Native speed reading app using RSVP (Rapid Serial Visual Presentation) technique. Train yourself to read faster by displaying words one at a time with a highlighted center letter that stays fixed on screen.

## Features

- **RSVP Reading**: Words appear one at a time at configurable speeds (50-1000 WPM)
- **Fixed Red Letter**: The center letter of each word is displayed in red and always appears at the same screen position
- **Even Word Handling**: For words with even letter count, the app picks the center-adjacent letter with vowel preference
- **Text Import**: Enter text manually or import from `.txt` files
- **Settings Persistence**: Last used text and velocity are saved between sessions
- **Controls**: Tap to pause/resume, exit, and restart functionality

## Tech Stack

- **Framework**: Expo (React Native)
- **State Management**: Zustand with AsyncStorage persistence
- **Navigation**: React Navigation (Stack)
- **Language**: TypeScript

## Installation

```bash
# Clone the repository
git clone https://github.com/nokiz/FeadRast.git
cd FeadRast

# Install dependencies
npm install

# Start the development server
npx expo start
```

## Usage

1. Enter or import text on the Settings screen
2. Adjust reading velocity (50-1000 WPM)
3. Tap "Start Reading"
4. Tap the screen to pause/resume
5. Use Exit/Restart controls that appear when paused

## Building for Android

### Prerequisites
- Java 17+ installed and `JAVA_HOME` set
- Android SDK (included with Expo)

### Local Build
```bash
cd FeadRast
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The unsigned APK will be at: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

### EAS Build (Recommended)
```bash
npx expo install eas-cli
npx eas account:login
npx eas build --platform android
```

## Signing for Play Store

Create a keystore (keep this file safe - required for all future updates):
```bash
keytool -genkey -v -keystore my-release-key.keystore -alias feadrast -keyalg RSA -keysize 2048 -validity 10000
```

Sign the APK:
```bash
jarsigner -keystore my-release-key.keystore app-release-unsigned.apk feadrast
```

## License

MIT
