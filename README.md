# JXTP

React Native app for layering, blending, and combining photos. Built on React Native 0.83 with the New Architecture and Hermes.

| Platform | ID | Version |
|----------|----|---------|
| Android | `com.fullmetalworkshop.jxtp` | 1.0.0 |
| iOS | `com.fullmetalworkshop.juxt-a-pose` | 1.0.1 |

## Prerequisites

- **Node.js 22** (see `.nvmrc`)
- **Ruby + Bundler** for CocoaPods (`bundle install` at repo root)
- **Android:** Android Studio with SDK 36, NDK, and a JDK (Android Studio’s bundled JBR 21 works with Gradle 9)
- **iOS:** Xcode 16+ with iOS 18 SDK

## Getting started

```bash
nvm use
npm install
npm run pod-install   # iOS only
npm start             # Metro
npm run ios           # iPhone 17 Pro simulator
npm run android       # emulator or USB device
```

### Physical iPhone (Debug)

Metro must be reachable on your LAN:

```bash
npm run sync-metro-host   # writes ios/JXTP/metro.host with your Wi‑Fi IP
npm run dev:ip            # sync + print the URL to enter in the dev menu
```

Rebuild from Xcode after syncing so the app picks up the new host.

### Splash assets

After changing files in `app/images/`:

```bash
npm run sync-splash
```

## Android release signing

Release builds read upload-key credentials from **`~/.gradle/gradle.properties`** (your home directory, not this repo). That file is global Gradle config and is intentionally outside the project.

### Where do the four `JXTP_UPLOAD_*` values come from?

They are **not downloaded from Google Play**. You define them when you create (or already created) the upload keystore:

| Property | Value | Source |
|----------|-------|--------|
| `JXTP_UPLOAD_STORE_FILE` | `jxtp-upload.keystore` | Filename of the keystore in `android/app/` (path is relative to that folder) |
| `JXTP_UPLOAD_KEY_ALIAS` | `jxtp-upload` | The `-alias` you passed to `keytool` |
| `JXTP_UPLOAD_STORE_PASSWORD` | *(your secret)* | Password you chose at the **“Enter keystore password”** prompt |
| `JXTP_UPLOAD_KEY_PASSWORD` | *(your secret)* | Usually the same as the store password (press Enter when `keytool` offers to reuse it) |

If you generated the keystore in this project, the command was:

```bash
cd android/app
keytool -genkeypair -v -keystore jxtp-upload.keystore \
  -alias jxtp-upload -keyalg RSA -keysize 2048 -validity 10000
```

The keystore file (`android/app/jxtp-upload.keystore`) is gitignored. **Back it up and store the passwords in a password manager** — if you lose either, you cannot ship updates with the same Play listing.

### Configure Gradle

Create or edit `~/.gradle/gradle.properties`:

```properties
JXTP_UPLOAD_STORE_FILE=jxtp-upload.keystore
JXTP_UPLOAD_KEY_ALIAS=jxtp-upload
JXTP_UPLOAD_STORE_PASSWORD=your-keystore-password
JXTP_UPLOAD_KEY_PASSWORD=your-key-password
```

Without these properties, `./gradlew bundleRelease` still runs but signs with the **debug** key. Do not upload that build to Play.

### Build a release AAB

```bash
cd android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## iOS release

Open **`ios/JXTP.xcworkspace`** (not the `.xcodeproj`) in Xcode. Archive via **Product → Archive** and upload from the Organizer.

Version strings are set in the Xcode project (`MARKETING_VERSION` / `CURRENT_PROJECT_VERSION`). Firebase config lives in `ios/JXTP/GoogleService-Info.plist`.

## Firebase / Analytics

- Android: `android/app/google-services.json`
- iOS: `ios/JXTP/GoogleService-Info.plist`
- Debug builds enable Firebase DebugView (`-FIRDebugEnabled`, `RNFBDebug`); release builds use normal Analytics collection only.

## Project scripts

| Script | Purpose |
|--------|---------|
| `npm run pod-install` | `bundle exec pod install --repo-update` |
| `npm run sync-splash` | Copy splash PNGs into the iOS asset catalog |
| `npm run sync-metro-host` | Write LAN IP to `ios/JXTP/metro.host` |
| `npm run dev:ip` | Sync metro host and print device instructions |
| `npm test` | Jest |
| `npm run lint` | ESLint |

## License

MIT — see `LICENSE.md`.
