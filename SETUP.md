# Skyblock Client website: how to set it up

A small static website for the app. It's plain HTML and CSS with one small script: no build step, no frameworks, nothing to install. It has:

- **`index.html`**: the home page, with a download button, features, the tabs and an FAQ
- **`guide.html`**: the setup guide for players
- **`privacy.html`**: what the app does with data
- **`404.html`**: the "not found" page

It works on phones and computers, and has a light / dark switch.

## Files
| File | What it is |
|---|---|
| `index.html`, `guide.html`, `privacy.html`, `404.html` | The pages |
| `style.css` | The whole look. The two accent colours are at the top (`--accent`, `--accent2`) |
| `script.js` | The light / dark switch, the phone menu, and the download links (`CONFIG` at the top) |
| `assets/logo.svg` | The logo and the browser-tab icon |
| `assets/screenshots/` | Put app screenshots here (optional) |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## 1. Point the download button at your releases
Open `script.js` and set `CONFIG`:
```js
const CONFIG = {
  repo: "Derm-ic/skyblock-client",        // your GitHub "owner/repo"
  apkName: "SkyblockClient.apk",      // the APK file's name in your releases
};
```
The **Download** button opens `https://github.com/<repo>/releases/latest/download/<apkName>`, which is always the newest release's APK. To make a release:

1. Run **Actions › Build APK** on GitHub and download the APK it makes.
2. Go to **Releases › Draft a new release** and pick a tag, e.g. `v0.1`.
3. Upload the APK, renamed to exactly the `apkName` above.
4. Publish.

The page shows "Latest: v0.1" by itself.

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
- **Feature cards, the tabs table and the FAQ:** in `index.html`. Each card is one `<div class="card">`; copy one to add another.
- **The setup guide:** `guide.html`.
- **The privacy page:** `privacy.html`. Keep it true to what the app does: if you add the Ad.kt drop-in or anything that talks to a new server, say so there.

## 5. Add screenshots (optional)
1. Put PNGs in `assets/screenshots/`.
2. In `index.html`, add a section like this one:
```html
<section><div class="wrap"><h2>Screenshots</h2>
  <div class="grid"><img class="card" style="padding:0;width:100%" src="assets/screenshots/chat.png" alt="The chat"></div>
</div></section>
```

## 6. Check it before you publish
- **Open `index.html` in a browser.** Everything works from the folder except the "Latest:" version, which needs the internet.
- **Phone view:** in Chrome, press F12, then the phone icon (Toggle device toolbar).

## Notes
- **Not affiliated with skyblock.net, Mojang or Microsoft.** Keep this line in the footer. Don't use Mojang's or the server's logos.
- **The app is GPL-3.0.** Link to the source code; the "Source" links come from `CONFIG.repo`.
- **The site has no cookies, no analytics and no trackers.** The light / dark choice is kept in the browser's own storage.
