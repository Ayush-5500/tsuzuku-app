<div align="center">

<img src="docs/banner.png" alt="Tsuzuku: track anime, dramas and manga, offline" width="100%">

# Tsuzuku

*An offline Android app for tracking the anime, dramas and manga you watch and read.*
*"Tsuzuku" (続く) means "to be continued".*

[![tests](https://github.com/Ayush-5500/tsuzuku-app/actions/workflows/test.yml/badge.svg)](https://github.com/Ayush-5500/tsuzuku-app/actions/workflows/test.yml)
[![release](https://img.shields.io/github/v/release/Ayush-5500/tsuzuku-app)](https://github.com/Ayush-5500/tsuzuku-app/releases/latest)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8+](https://img.shields.io/badge/Android-8%2B-3ddc84)

### [⬇ Download the APK](https://github.com/Ayush-5500/tsuzuku-app/releases/latest/download/Tsuzuku_v5.2.apk)

No ads · No account · Works without internet · Under 1 MB

<img src="docs/preview.webp" width="270" alt="The opening animation: pieces of the logo fly in and lock together, then the Home page">

</div>

## Screenshots

| Home | Watched | One title | Edit |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/01-home.webp" width="200" alt="Home with total time, a bookshelf and Keep watching"> | <img src="docs/screenshots/03-watched.webp" width="200" alt="Watched list with status filters"> | <img src="docs/screenshots/04-item.webp" width="200" alt="Progress, seasons and rating of one anime"> | <img src="docs/screenshots/05-edit.webp" width="200" alt="Edit page with the rating slider"> |
| **To Watch** | **Mood filter** | **A series in parts** | **Naruto guide** |
| <img src="docs/screenshots/06-want.webp" width="200" alt="To Watch cards with genre and story"> | <img src="docs/screenshots/06b-filter.webp" width="200" alt="Filter with ten moods"> | <img src="docs/screenshots/06d-parts.webp" width="200" alt="A series split into parts to tick off"> | <img src="docs/screenshots/09-naruto.webp" width="200" alt="Episode guide with canon and filler colours"> |
| **Episodes of a season** | **Dramas** | **Manga** | **Settings** |
| <img src="docs/screenshots/04d-episodes.webp" width="200" alt="Season numbers in green, yellow and grey, with the episodes of one season below"> | <img src="docs/screenshots/07-dramas.webp" width="200" alt="Drama lists"> | <img src="docs/screenshots/08a-reading.webp" width="200" alt="Manga being read"> | <img src="docs/screenshots/10-settings.webp" width="200" alt="Settings with backup"> |
| **Guide for any anime** | **Manga chapters** | **Sheets** | |
| <img src="docs/screenshots/11-guide.webp" width="200" alt="Episode guide of a sample anime with canon and filler blocks"> | <img src="docs/screenshots/12-chapters.webp" width="200" alt="Manga chapters as numbers to tap"> | <img src="docs/screenshots/13-sheet.webp" width="200" alt="A list as an editable grid"> | |

[See all screenshots](docs/screenshots/). The shows in them are invented and their covers were drawn for this project. Only Naruto is real, because the app has an episode guide for it.

## What it does

| Page | What you get |
|---|---|
| **Home** | Total time spent, a bookshelf where the most watched anime stand as books, and "Keep watching" with a one-tap **+ Add** |
| **Watched** | Shonen and romance lists with status filters, seasons, movies, rewatches, your own rating and editable release dates |
| **Episodes** | Tap a season to see and tick its episodes. Green seasons are watched, yellow partly, grey not yet. Add, change or remove seasons, episodes and parts by hand |
| **To Watch** | Genre, vibe and a short story on each card, and a filter with ten moods for shonen and ten for romance |
| **Dramas** | K-dramas and C-dramas, with the hours needed to finish one before you start it |
| **Manga** | Reading, Done and To Read, counted in chapters |
| **Naruto guide** | Every episode of Naruto and Shippuden marked as canon, good filler or bad filler. It always shows the next one worth watching |
| **Guide for any anime** | Split seasons into arcs and label them canon, good filler or skip by hand |
| **Chapters** | Every manga chapter as a number to tap |
| **Sheets** | Each list as a grid you can edit inside the app, upright or sideways |
| **New seasons** | Press a button in Settings to look for new seasons, then choose Add or Skip |
| **Settings** | Three themes, glass effect, text size, button colour, your places for "Where I Watched It", and which parts of Home you want to see |

Every change can be undone.

## Install

1. On a phone with **Android 8 or newer**, download [`Tsuzuku_v5.2.apk`](https://github.com/Ayush-5500/tsuzuku-app/releases/latest/download/Tsuzuku_v5.2.apk).
2. Open the file. If Android asks, allow your browser to install apps.
3. The app opens with a sample list so you can look around. When you are ready, go to **Settings → Start with an empty list**.

To update, install the newer APK over the old one. Your list stays.

## Your data

- Your list is stored on your phone. There is no account and no tracking.
- The app uses the internet only when you tap to find a poster or press Check For New Seasons. It then sends the anime, manga or drama titles it is looking up to [AniList](https://anilist.co) (anime and manga) or [TVMaze](https://www.tvmaze.com) (dramas).
- A backup is saved every week to `Download/Tsuzuku` on the phone. You can also back up, restore, or export everything as an Excel file that opens in Google Sheets.

## Build it yourself

You need Node.js, JDK 17 and the Android SDK (build-tools 36.0.0 and platform 34). The build script is for Windows. There is no Gradle and nothing to install with npm.

Make a signing key once, in a folder named `key` (git ignores it). Put the same password in `key/password.txt`:

```
keytool -genkeypair -keystore key/tsuzuku.jks -alias tsuzuku -keyalg RSA -keysize 3072 -validity 12000
```

Then run:

```
node build.js 5.2
node tests/logic.js
powershell -ExecutionPolicy Bypass -File android/build.ps1 -VersionCode 6 -VersionName 5.2
```

The APK appears in `dist/`. If your JDK is in another folder, add `-Jdk "C:\path\to\jdk\bin"`.

| Folder | What is in it |
|---|---|
| `src/` | The screens (`ui.js`), the counting, Excel and backup code (`logic.js`), and the style |
| `android/` | The small Android shell around them, and the build script |
| `data/` | The sample list, the drawn covers, and the scripts that make them |
| `tests/` | Logic tests, and phone tests that tap through the real app on an emulator |

## Versions

| Version | Main changes |
|---|---|
| [5.2](https://github.com/Ayush-5500/tsuzuku-app/releases/tag/v5.2) | Check for new seasons, duplicate warning, sideways sheets, fuller Excel export, smoother swipes |
| [4.0](https://github.com/Ayush-5500/tsuzuku-app/releases/tag/v4.0) | Episode guide for any anime, manga chapters, sheets inside the app, bounce, menu fix |
| [3.0](https://github.com/Ayush-5500/tsuzuku-app/releases/tag/v3.0) | New logo and opening, episodes in every season, season colours, editing seasons by hand, Where I Watched It |
| [2.0](https://github.com/Ayush-5500/tsuzuku-app/releases/tag/v2.0) | Opening animation, new icon, glass menu bubble, drama lists, editable release dates, empty list button |
| [1.0](https://github.com/Ayush-5500/tsuzuku-app/releases/tag/v1.0) | First version |

Details are in the [changelog](CHANGELOG.md). Plans are in the [roadmap](ROADMAP.md).

## Credits and license

- The code and the drawn covers are under the [MIT license](LICENSE).
- The fonts are [Gabarito](src/OFL-Gabarito.txt) and [Figtree](src/OFL-Figtree.txt), under the SIL Open Font License.
- Posters and dates you look up in the app come from AniList and TVMaze and belong to their owners.
- Naruto belongs to its creators. This app is not connected to them.
