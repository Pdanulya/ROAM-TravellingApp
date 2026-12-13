# Roam · IN3210 Assignment 2

Index ending **43** selects Travel & Countries (3) and Personal Notes & Photos (4). Roam lets users search by country, capital or region, open a country guide and save a private travel journal on their device. A remembered dark mode is the bonus feature.

## Run on Android

1. Install Node 22.16 or a newer compatible LTS release and npm. Open PowerShell in this directory.
2. Run `npm ci` with the supplied lockfile. Use `npm install` if generating a new lockfile.
3. Run `npm start`. Use a compatible Expo Go build for SDK 57 on Android and scan the QR code on the same network. For a local development build with Android Studio, Android SDK and JDK 17 configured, run `npx expo run:android` instead.
4. Choose **Sign in as Emily · Demo** for the public DummyJSON demo (`emilys` / `emilyspass`). For new accounts, run the service below in a separate terminal.
5. Search for Colombo, open Sri Lanka and add it to favourites. Enter a note and tap Save note. Take a photo or choose one from the gallery. Photo changes save immediately. Return to Favourites, close the app completely, reopen it and check the same country.

## Account service

Use Node 22.16 or later. For a laptop preview, start `npm run accounts:preview` alongside Expo. Port 8787 serves the account API. Choose Create account, enter test details and matching passwords and tap Register. Sign in on the next screen using the prefilled email and your password. Usernames also work. The app checks email format and uniqueness without confirming inbox ownership. Use fictional accounts only.

On a trusted test Wi-Fi network, set `$env:ACCOUNT_HOST="0.0.0.0"` in PowerShell before starting the preview to allow your phone to connect. Native Expo development builds derive the server address from the Expo host. Local HTTP is for test credentials only. For release builds set `EXPO_PUBLIC_ACCOUNT_URL` to the HTTPS account API origin and rebuild.

The DummyJSON demo has a six-second timeout. Instant guest preview opens without authentication. Guest entries are shared by guest sessions on that installation and are separate from personal accounts. Country discovery still uses the internet.

The server normalizes email addresses and usernames before SQLite uniqueness checks and stores salted scrypt password hashes. Registration creates an account immediately. A separate login issues the session. All clients sharing the same database share the same uniqueness rules. The preview uses `.roam-data/preview.sqlite`. For compatibility, `npm run accounts` retains the separate `.roam-data/verified.sqlite` filename. Neither mode sends email. Trips, notes and photos remain local to each device and are not synced. Uninstalling the app can erase the journal.

## Trip planner

Open a favourite and tap **Notes & photo** to write a new note. Saving clears the editor and puts the note at the top of **Saved notes**. Edit or delete each note independently. Earlier single-note journals load automatically.

Open a country and compare its suggested itineraries. Select a whole route or add individual stops. Under My plan, tap Choose start date and select a calendar day to save it. Tap the selected date to change or clear it. Add custom places, group visits on the same day with the arrows and tick off completed stops. Google Maps opens with the chosen stops when you tap a route link. Long plans are split into overlapping groups of five places. Reopen your plan through Favourites.

Roam stores one plan per country and account alongside the journal. The catalogue covers 217 destinations with editorial suggestions. Most have three highlights plus a shorter option. Featured destinations have additional routes. These are starting points without live popularity rankings, schedule checks or travel-time guarantees. Confirm local access, transfers and conditions before booking.

Run `npm run web` for a browser preview. On web, local storage holds the journal, plans and compressed photos. Login lives in memory and resets on refresh. Native builds use SQLite and SecureStore.

## Sources and credits

The [Japan National Tourism Organization](https://www.japan.travel/en/gc/itineraries/long-plan/) provides Golden Route inspiration. Place summaries and thumbnails come from English Wikipedia when available. Follow the article links to see contributors and individual media credits. Text excerpts are shortened under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Currency codes are adapted from [mledoze/countries](https://github.com/mledoze/countries) under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), with local additions for Micronesia, the Channel Islands and Kosovo.

The Sri Lanka cover is [Sigiriya by Wrobell](https://commons.wikimedia.org/wiki/File:Sigiriya_(141688197).jpeg), a resized thumbnail under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Other covers use the [Unsplash license](https://unsplash.com/license) for [Japan](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e), [France](https://images.unsplash.com/photo-1502602898657-3e91760cbb34), [India](https://images.unsplash.com/photo-1564507592333-c60657eea523), [Italy](https://images.unsplash.com/photo-1552832230-c0197dd311b5) and the [United States](https://images.unsplash.com/photo-1485871981521-5b1fd3805eee).

## Architecture

| Location | Responsibility |
| --- | --- |
| App.tsx and src/navigation.ts | Restore the session, select authentication or main app, configure typed native stack and bottom tabs |
| src/auth | Validate fields, call DummyJSON for the demo or Roam for personal accounts and use Expo SecureStore on mobile |
| server/accounts.mts | Register unique accounts and issue expiring sessions |
| src/countries | Query World Bank list and detail endpoints, filter results and render cards and guides |
| src/journal | Redux state, SQLite persistence, ImagePicker permissions, photo files and note editor |
| src/planner | Route catalogue, stop scheduling, calendar calculations, map links and progress |
| src/ui.tsx | Colour, spacing and text tokens, shared controls and Feather icons |
| src/core.test.ts | Jest unit tests for pure functions |

## Key decisions

1. **RTK Query for public data.** Home and Details have different queries. Navigation passes only the country ID. RTK Query provides caching, loading and error flags, and a retry method. A separate Redux slice keeps both tabs in sync when a favourite changes.
2. **Local storage for personal content.** SQLite stores JSON under a key containing the user ID and country ID. This separates accounts on a shared phone. Writes finish before the Redux view changes. SecureStore holds the token separately. Logout deletes the session and clears the in-memory journal while retaining saved entries for the next sign-in.
3. **Durable photos.** A picker URI can point to temporary cache storage. Roam copies a selected image into the app document directory and stores just its filename. It removes the previous file after saving a replacement. Android uses the system photo chooser. Camera access and iOS library access have permission prompts and a settings shortcut if denied. Users can still write notes.
4. **API choice.** The suggested REST Countries endpoint timed out during setup. The [World Bank country API](https://api.worldbank.org/v2/country?format=json&per_page=400) supports key-free discovery and [individual country requests](https://api.worldbank.org/v2/country/LKA?format=json). Its coverage includes economies and territories. Region ID NA identifies aggregate groups to exclude. Flag images come from [FlagCDN](https://flagcdn.com/) using the two-letter country code. A Feather globe appears if a flag fails.
5. **Expo and TypeScript.** Expo supplies native storage and media modules. TypeScript checks the navigation parameters and journal models. The theme switch saves a device preference in SQLite.

## Verification

Run `npm run typecheck`, `npm run lint` and `npm test`. To check Android bundling without a phone, run `npx expo export --platform android`.

On a device, check invalid credentials, registration, network failure and retry, an empty search, and both favourite controls. Test camera denial, picker cancellation, replacement, independent note and photo removal, and deleting a favourite with attachments. Restart after saving, toggle dark mode and restart again. Log out and verify that Back cannot return to the journal.

## Screenshots to capture on device

Capture Login, Home, Details, Favourites and the journal showing a saved note and photo. Use a non-personal test image. Add the five files to a screenshots directory and embed them here before submission.
![Login](<Screenshot 2026-12-13 211726.png>)
![Home](<Screenshot 2026-12-13 211740.png>)
![Favourites](<Screenshot 2026-12-13 211816.png>)
![Details](<Screenshot 2026-12-13 211830.png>)
![Details](<Screenshot 2026-12-13 211850.png>)