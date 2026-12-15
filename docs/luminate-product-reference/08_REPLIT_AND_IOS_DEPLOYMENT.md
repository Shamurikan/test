# Replit, Local Use, iOS, and Cloud-Folder Workflow

## Recommended deployment target

Use a React/Vite PWA deployed to an HTTPS address (Replit deployment or another static/SPA host). HTTPS is the reliable route for adding Luminate to the iPhone/iPad Home Screen as a web app and for service-worker offline support.

The app should remain local-first after it loads: question banks and attempts go into IndexedDB. A hosted HTTPS front end does not require that the private question content be uploaded to a server.

## The reliable cross-platform folder workflow

Browser folder pickers are inconsistent on iOS and in embedded previews. Do not build the main experience around a permanent direct connection to a private cloud folder.

Recommended workflow:

1. Keep your original project folder in iCloud Drive / Google Drive / OneDrive / Dropbox or another cloud-synced location.
2. Organise it into subfolders containing refined JSON and associated images/audio.
3. Compress the bank folder into a ZIP archive (Files on iOS can create a ZIP from a selected folder; desktop file managers can do the same).
4. Upload/import that ZIP into Luminate.
5. Luminate preserves its tree and relative media paths. Re-upload a new ZIP after editing the source folder.

Also keep:
- Import multiple JSON files.
- Import one JSON file.
- Paste JSON for restricted previews.
- Direct folder selection where browser APIs support it.

A future Google Drive/Dropbox/OneDrive connector can allow OAuth-based browsing and refresh. That requires an explicit provider integration, API credentials, user permission, and platform-specific implementation. Do not imply that simply storing the app in a cloud drive lets it watch the drive in the background.

## Replit build instructions for Claude

- Create a Vite React TypeScript app.
- Ensure the Replit preview and deployment use the correct SPA fallback.
- Add a `build` script and verify the production build.
- Configure deployment as a static web app if no server is required.
- If a small server is required for headers or secure APIs, keep it minimal and do not upload personal banks/attempts by default.
- Add PWA manifest and service-worker caching. Avoid caching stale `index.html` indefinitely; implement versioned cache invalidation.
- Ensure the deployed app uses HTTPS and the correct `start_url` / `scope`.
- Test installation from Safari's Add to Home Screen flow and test the installed app separately from the in-browser preview.

## Data transfer

- Export a full workspace backup as one JSON or ZIP.
- Store the backup in the user's cloud folder.
- Restore it on a different device.
- Explain that IndexedDB is scoped to a browser origin/device profile and is not itself cloud-synchronised.
- Do not promise real-time cross-device session sync unless a backend is explicitly added.

## Local development

The application should run through `npm run dev` in Replit/Code or the local terminal. For fully local use, Vite's development server or a static HTTPS/localhost server is acceptable. The app must not depend on a permanently running Python folder server for ordinary question practice.
