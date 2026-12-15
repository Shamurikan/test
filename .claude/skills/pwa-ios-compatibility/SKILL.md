---
name: pwa-ios-compatibility
description: "Builds and diagnoses Progressive Web App behavior across Safari/iOS, embedded editors, desktop browsers, local previews, and static hosting. Use when enabling home-screen installation, offline support, iOS file/storage features, or debugging preview compatibility."
---

# PWA and iOS compatibility

## Environment matrix
Identify whether the app is opened as `file:`, localhost, HTTPS hosted, installed PWA, embedded WebView, or code-editor preview. These contexts have different origin, storage, file, service worker, and installation capabilities.

## Requirements
- Use HTTPS for production PWA installation; localhost is acceptable for development on the same device.
- Add a valid web app manifest, icons, start URL, scope, display mode, theme/background colors.
- Use service worker only in supported secure contexts; handle install/update/failure and offline fallback.
- Do not assume service worker support in file previews or embedded editors.
- Feature-detect every browser capability; never let a missing API break startup.
- IndexedDB must have timeout/error fallback and visible persistence status.
- Provide file-input and pasted-JSON fallback when directory pickers are absent.
- Test standalone mode, safe-area insets, virtual keyboard, scroll behavior, file picker, download, storage persistence, and app restart on physical iOS where available.

## iOS storage caution
Browser storage may be cleared or isolated across origins, profiles, private mode, app previews, and installed mode. Export/restore must be reliable. Do not claim cloud synchronization of attempts unless implemented through a real sync service.

## Failure handling
Render core UI before optional storage/PWA initialization. Catch unhandled promise rejections. Provide an in-app diagnostics report without including question data or answer keys. Preserve user data on errors.

## Acceptance
Test in the actual target iOS browser/editor. A desktop simulation alone is insufficient for an iOS compatibility claim.
