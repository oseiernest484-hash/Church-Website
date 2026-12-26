# SDA Santasi

The website of the Seventh-day Adventist Church, Santasi, Kumasi, Ghana.

**Growing in Christ. Serving Our Community.**

Built with React, TypeScript, Vite, Tailwind CSS and Lucide icons. It is a static website hosted free on GitHub Pages. It has no server, database, sign-in, tracking or payments.

> **This is a preview.** Church details that have not been supplied, such as the address, phone number and leaders' names, show as "To be confirmed".

## What works today

| Section | Status |
| --- | --- |
| Online Bible | Complete Bibles in Asante Twi and English (KJV, BSB, ASV and YLT), with search, bookmarks, favourites, notes, progress and a one-year plan |
| SDA Hymns | All 695 hymn numbers and titles. Words for 34 hymns in the public domain. Four practice tunes |
| Live | The YouTube livestream, its schedule and past recordings |
| Bible tools | Two translations side by side, highlighting, notes and six reading plans |
| Sermons, Chorals, Gallery | Recordings from the church's YouTube channel, practice tunes with sheet music, and photographs from 2024 |
| Events, News | The weekly programme, and events named on the YouTube channel |
| Sabbath times | Sunset is calculated for Kumasi every week |
| Prayer, visitor and contact forms | They prepare a message to copy. **They do not send or store anything** |
| Dashboard (`/admin`) | A demonstration without security. Changes disappear on reload |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

To check the production version:

```bash
npm run build
npm run preview
```

## Put it online with GitHub Pages

1. Push this project to the `main` branch of a GitHub repository.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and run **Deploy to GitHub Pages**, or push any change.

The website appears at `https://<your-name>.github.io/<repository>/` after a few minutes. Every later push to `main` updates it.

The repository name is detected automatically, so nothing has to be edited if you rename the repository or add a custom domain. With a free GitHub account, the repository must be public.

## Android app

The `android` folder turns this same website into an app. The Bible, hymns, tunes and pages are packed inside, so they work without data. Photographs, YouTube and outside links need the internet.

```bash
KEYSTORE=/safe/place/release.jks KEYSTORE_PASSWORD_FILE=/safe/place/password.txt bash android/build.sh
```

- The app does not update itself when the website changes. Build a new version and share it again.
- For each new version, raise both `versionCode` and `versionName` in `android/AndroidManifest.xml`.
- Always use the same signing key, and never put it in this repository.

## Add the church's real details

You can edit these files on github.com, even from a phone: open the file, select the pencil, change the text and commit.

### Church facts: `src/data/site.json`

Everything the church has not confirmed is `null`. Replace `null` with text in quotation marks, and the placeholder disappears everywhere on the website:

```json
"contact": {
  "address": null,
  "phone": null
}
```

The dashboard can prepare this file for you. Fill in **Church Information**, **Contact Information** or **Website Settings**, select **Copy site.json**, and paste the result over the file on GitHub.

When the details are ready, set `"isPreview": false` to remove the banner.

### Other content

| File in `src/data` | What it holds |
| --- | --- |
| `ministries.json` | Ministries, leaders and activities |
| `sermons.json`, `chorals.json` | Recordings |
| `events.json`, `news.json` | Calendar and announcements |
| `gallery.json`, `photos.json` | Gallery entries, and every photograph with its credit |
| `hymnDetails.json` | Words, authors and tunes of hymns that may be published |
| `beliefs.json`, `dailyVerses.json` | Belief summaries and daily verses |
| `seo.json` | Page titles and descriptions |

When you add a real record:

- Write the date as `"2027-01-16"`. A weekly programme uses `"weekly:6"` with `"weekday": 6` (0 is Sunday, 6 is Saturday).
- Give it a unique `id` and `slug`. The slug becomes the web address.
- Use `"status": "draft"` to keep it off the website.

### Add a recording from YouTube

The livestream player on the Live page works by itself. To list a service on the Sermons page, copy a record in `src/data/sermons.json` and change `id`, `slug`, `title`, `date`, `duration` and `videoId` (the part after `v=` in the YouTube address). A new `playlist` name starts a new playlist. Videos in the gallery work the same way, in `src/data/gallery.json`.

### Add music

Add a record to `src/data/chorals.json`. `language`, `arranger` and `author` are searched. Put sheet music in `public/sheet-music/` and name it in `sheetMusic`. Publish only music that the church has permission to share.

### Replace the photographs

1. Put the picture in `public/photos`, no wider than 1800 pixels.
2. In `src/data/photos.json`, change the entry's `src` to `"photos/your-file.jpg"`, update `alt`, and remove `by` and `page`.

Publish a photograph only with the permission of the people in it. For children, ask a parent or guardian.

## Copyright

See [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md). In short:

- Do not paste hymn words or recordings into the project unless they are in the public domain or you have written permission. Most of the SDA Hymnal is still under copyright.
- Do not add other Bible translations (such as NIV, NLT, NKJV, ESV, Amplified or The Message) without the publisher's written permission. This repository is public, so the files alone would be publishing.
- Keep the Biblica credit beside the Asante Twi text. Its licence requires it.
- The logo in `public` was supplied by the church and contains the registered symbol of the Seventh-day Adventist Church. Do not redraw, recolour or stretch it, and follow the world church's logo guidelines.

## Privacy and safety

- Never put prayer requests, visitor details, membership records, passwords or keys in this repository. Its files can be read by anyone.
- Never publish a bank account or mobile money number without formal approval from the church.
- Before collecting personal information, check the church's duties under Ghana's Data Protection Act, 2012 (Act 843).

## Project structure

```
android             Android app wrapper and its build script
public/bible        Bible text, one file per book and translation
public/media        Demonstration audio and video
scripts             Creates a page for every address after the build
src/components      Shared parts: header, cards, players, forms
src/data            All content
src/hooks           Saved preferences, filters, page titles
src/layouts         Header, menu and footer
src/pages           One file per page, with folders for the Bible and dashboard
src/services        Data access. The only code that knows where content comes from
src/styles          Colours, fonts and base styles
src/types           Shape of every record
src/utils           Dates, Sabbath times, search helpers
```

### Adding a backend later

Pages read content through `useCollection`, which uses the `ContentRepository` interface in `src/services/repository.ts`. To use a database or CMS, write a second repository with the same methods and export it there. Pages do not need to change. Forms go through `src/components/MessageForm.tsx`, which is the one place to add real sending. Real sign-in and permissions must be enforced on a server.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| The Actions run fails at "Read the GitHub Pages address" | Set **Settings > Pages > Source** to **GitHub Actions**, then run the workflow again |
| The page is blank, or files show 404 | Pages is set to "Deploy from a branch". Change it to **GitHub Actions** |
| A change does not appear | Wait for the Actions run to finish, then refresh. GitHub may keep the old version for up to 10 minutes |
| The build fails after a content edit | A comma or quotation mark is probably missing in a JSON file. The error names the file |
| Photographs show a woven pattern | The browser could not reach Unsplash, or a local file name is wrong |
| `npm install` fails | Check that `node -v` shows 20.19 or newer |

## Known limitations

- Forms cannot send messages until the church approves an email address or WhatsApp number, or a backend is added.
- The dashboard is open to anyone who finds it and cannot save. It is kept out of search engines, but that is not protection.
- Bible notes and favourites stay in one browser and are lost if its data is cleared.
- A few general photographs load from Unsplash, and video pictures load from YouTube, so they need an internet connection.
- New videos are not added to the Sermons page automatically. The website has no server that could check YouTube.
- Hymn themes were grouped for this website. The hymnal's own sections are also shown.
- Sunset times are calculated and may differ from official times by a minute or two.
- The website is in English only. The fonts already support Twi letters.

## Church leaders

`src/data/leadership.json` lists the leaders for the year, by team. `src/data/site.json` holds the pastor and the main officers shown on the About page, and `ministries.json` holds each ministry's leader. The list is marked as proposed. After the church approves it, change `"proposed": true` to `false`.
