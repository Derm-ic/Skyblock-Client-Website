# Skyblock Client website: how to set it up

A small static website for the app. It's plain HTML and CSS with one small script: no build step, no frameworks, nothing to install. It has:

- **`index.html`**: the home page, with a button that downloads the app straight away, the features and the questions
- **`versions.html`**: every version of the app, newest first, each with its own Download button
- **`guide.html`**: the setup guide for players
- **`privacy.html`**: what the app does with data
- **`404.html`**: the "not found" page

It works on phones and computers, and has a light / dark button where the sun turns into a moon. The look is flat colours only, with no gradients.

To see how it works and how to change things, read **EDITING.md**.

## Files
| File | What it is |
|---|---|
| `index.html`, `versions.html`, `guide.html`, `privacy.html`, `404.html` | The pages |
| `style.css` | The whole look: flat colours, all set at the top (`--grass` is the button colour) |
| `script.js` | The light / dark button, the phone menu, and the downloads (`CONFIG` at the top) |
| `assets/logo.svg` | The logo and the browser-tab icon |
| `assets/downloads/` | The app files people download (step 1), and `versions.json` with their dates and what's new |
| `assets/screenshots/` | Pictures of the app, most of them for day and for night |
| `assets/tabs/` | The app's own tab icons |
| `assets/fonts/` | The two fonts (Monocraft and Open Sans, the app's own) and their licences |
| `assets/preview.png` | The picture shown when someone shares the link |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `SETUP.md`, `EDITING.md` | These guides: how to put the site online, and how it works and how to change it |

## 1. Add a version
Pressing **Download for Android** downloads the file straight away. **Versions** (`versions.html`) lists every version.

### Put the file in the assets folder
1. In this repo, open `assets/downloads/` › **Add file › Upload files**, and drop in the APK, e.g. `SkyblockClient-v0.2.3-beta.apk`.
2. **Commit changes.** That's all: the website lists every `.apk` and `.ipa` in the folder by itself, a minute or so later.

- **The Android and iOS tags come by themselves:** `.apk` = Android, `.ipa` = iOS. For both in one row, give the two files the same name, e.g. `SkyblockClient-v0.2.3-beta.apk` and `SkyblockClient-v0.2.3-beta.ipa`.
- **Keep the version in the file's name** (`v0.2.3-beta`): the site reads it from there.
- **Leave the older files there** if you want people to be able to download them. Delete a file to take it off the list.
- **GitHub's limits:** 25 MB for a file uploaded in the browser, 100 MB with git.

### Add a date and what's new (optional)
Edit `assets/downloads/versions.json` and add a line for the file:
```json
[
  { "file": "SkyblockClient-v0.2.3-beta.apk", "date": "2026-12-25", "notes": "Sky Hop fixes." },
  { "file": "SkyblockClient-v0.2.2.5-beta.apk", "date": "2026-12-23" }
]
```
Mind the commas: one between lines, none after the last. Files named here are listed even when GitHub can't be reached.

### Releases of the app's repo (optional)
If the app's own repo is **public**, the files in its releases are listed too, with their date and text. If it is private, nothing from it is shown, and nothing breaks. A version that is in both places is listed once, with the file from the assets folder.

The names of both repos are in `CONFIG`, at the top of `script.js`.

### Which one the Download button takes
The newest full version. If there are only betas or alphas, the newest of those. If nothing can be found (no internet, or GitHub is busy), the button opens the Versions page.

## 2. Put it online (pick one, all free)

### GitHub Pages (simplest)
1. Make a **new** public repo, for example `skyblock-client-site`, and upload every file in this folder to it. Keep the folders, and include `.nojekyll`.
2. In that repo: **Settings › Pages › Build and deployment**. Set Source to **Deploy from a branch**, Branch to `main` and folder to `/ (root)`, then **Save**.
3. After a minute the site is at `https://<your-name>.github.io/skyblock-client-site/`.

You can also put the files in a `docs/` folder in the app's own repo and choose `/docs` as the folder in step 2. They don't touch the app's build.

### Netlify
1. Go to app.netlify.com › **Add new site › Deploy manually**.
2. Drag this folder onto the page. It's online straight away.

### Cloudflare Pages
1. Go to dash.cloudflare.com › **Workers & Pages › Create › Pages › Upload assets**.
2. Upload this folder.

## 3. Your own domain (optional)
- **GitHub Pages:** Settings › Pages › **Custom domain**. Then add a `CNAME` record at your domain's DNS pointing to `<your-name>.github.io`. Tick **Enforce HTTPS** once it's offered.
- **Netlify / Cloudflare:** Domain settings › Add a domain, then follow their DNS steps.

## 4. Change the words
- **The features, the tabs and the questions:** in `index.html`. Each feature is one `<div><h3>…</h3><p>…</p></div>`; copy one to add another.
- **The setup guide:** `guide.html`.
- **The privacy page:** `privacy.html`. Keep it true to what the app does: if you add the Ad.kt drop-in or anything that talks to a new server, say so there.

## 5. Add screenshots (optional)
The home page already has a row of screenshots. To change one, replace its two files (`chat-day.webp` and `chat-night.webp`, 600 × 1230). To add another section:
1. Put the pictures in `assets/screenshots/`.
2. In `index.html`, add a section like this one:
```html
<section><div class="wrap">
  <h2>What it looks like</h2>
  <img class="shot" src="assets/screenshots/map.png" alt="The map">
</div></section>
```

## 6. Check it before you publish
- **Open `index.html` in a browser.** Everything works from the folder except `versions.json`, which browsers only read from a real website; the GitHub versions need the internet. Press the sun / moon button to check both looks.
- **Phone view:** in Chrome, press F12, then the phone icon (Toggle device toolbar).

## Notes
- **Not affiliated with skyblock.net, Mojang or Microsoft.** Keep this line in the footer. Don't use Mojang's or the server's logos.
- **Versions up to 0.2.2.72 contain GPL-3.0 parts** (ViaVersion / ViaBackwards). Whoever has one of those may ask you for its source code, so be ready to give it to them, or take those downloads off the site. Newer versions have none.
- **The site has no cookies, no analytics and no trackers.** The light / dark choice is kept in the browser's own storage, and the list of versions is remembered for 10 minutes so moving between pages doesn't ask GitHub again.
