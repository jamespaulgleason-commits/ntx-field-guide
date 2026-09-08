# LEO Field Guide mobile app

This folder packages the existing Texas Field Guide as a native Capacitor app for iOS and Android. It does **not** create a PWA. The guide HTML, data, fonts, semantic-search model, and WASM assets are packaged into the installed app and remain usable with no signal.

## What it reuses

- `../app-shell.html` and the eight `../data-*.js` files remain the source of truth for guide content and search behavior.
- The semantic model, fonts, and Transformers/WASM runtime are copied into the native app during the build.
- Existing legal-content linting and search evaluation stay outside the mobile layer and must pass before a content release.

## What it deliberately does not reuse

- `sw.js` and `manifest.json` are web/PWA infrastructure. They are not copied to the native app.
- Native projects are generated under `android/` and `ios/`; they are ignored until the team decides to commit platform-specific configuration.

## First build

The clone does not include the large offline asset folders. Point the build at the existing working project folder that contains `fonts/`, `models/`, and `vendor/`:

```powershell
cd mobile
$env:FIELD_GUIDE_ASSET_ROOT = "C:\NTXFieldGuide"
npm install
npm run build:web
npm run add:android
npm run add:ios
npm run sync
```

Run `npm run open:android` on Windows to launch Android Studio. iOS packaging requires a Mac with Xcode; the generated iOS project can be opened there with `npm run open:ios`.

## Next mobile work

1. Replace browser cookie preferences with Capacitor Preferences.
2. Add content-package manifest checks through Cloudflare, then download updated guide bundles only when a verified version is available.
3. Add app icons, store screenshots, privacy disclosures, and device test coverage.

The first native interaction layer is already included: Android Back closes guide dialogs and search results before exiting, saving a favorite triggers light haptic feedback, and iPhone safe-area spacing protects the fixed Settings button.
