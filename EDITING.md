# Skyblock Client website: editing guide

How the website works, where every part lives, and how to change the common things yourself, no coding experience needed.
For putting it online, see **SETUP.md**.

---

## How the site works

A static website: plain HTML and CSS with one small script. No build step, no frameworks, nothing to install. You edit a file, upload it, and it's live.

### The pages
- **`index.html`** is the home page: the title, the Download button and the islands (`.hero`), what the app does (`#features`), the tabs, Sky Hop and the questions (`#faq`).
- **`versions.html`** is the list of versions. The rows are made by `script.js`.
- **`guide.html`** (setup guide), **`privacy.html`** and **`404.html`** ("not found") are text pages.
- **Every page has the same top bar and footer, written out in each file.** There is no build step to share them, so when you change a menu link or the footer, change it in all five pages.

### The look
- **`style.css` is the whole look, and it is flat on purpose:** solid colours only, no gradients and no blur. The colours come from the app's little game: sky, grass, dirt.
- **Two fonts, both the app's own:** Monocraft for headings, Open Sans for the rest. They are in `assets/fonts/`, so nothing is loaded from another site.
- **Every colour is a variable at the top of the file.** The dark colours are in `:root`; the light ones are in `:root[data-theme="light"]` and replace them.
- **The page's own `data-theme` decides which set is used:** `data-theme="light"` on `<html>` = light, anything else = dark.
- **The islands on the home page** are one drawing (an SVG inside `index.html`), made from the game's own pictures. By day it has the sun, at night the moon and stars.

| Variable | What it colours |
|---|---|
| `--bg` | the page and the top bar |
| `--band` | every second section, and the code words |
| `--line` | every line between things |
| `--text`, `--muted` | normal text, and the softer text under headings |
| `--link` | links and the keyboard focus ring |
| `--grass`, `--grass-edge` | the buttons and their darker lower edge |
| `--sky`, `--far`, `--cloud` | the first screen: the sky, the far islands, the clouds |
| `--shade` | how bright the islands are (dimmed at night) |
| `--lamp` | the sun and moon in the day / night button |
| `--frame` | the edge around the phone screenshots |

### The day / night button
1. **Before the page shows,** one line in every page's `<head>` sets `data-theme` on `<html>`: the choice saved in the browser (`localStorage`, key `theme`), or else the device's light / dark setting. That's why there is no flash of the wrong colours.
2. **The colours follow** because every colour in `style.css` is a variable that changes with `data-theme`.
3. **The button's picture follows too.** It is one small SVG with three parts: a sun disc, eight rays, and a "bite" circle hidden in a mask. In light mode it is a sun. In dark mode the disc grows (`scale(1.75)`), the bite circle slides across it so it becomes a crescent, and the rays shrink away and fade. These are CSS transitions of about half a second, switched off for people whose device asks for less motion.
4. **When you press it,** `script.js` flips `data-theme`, saves the choice, changes the button's label ("Switch to light mode" / "Switch to dark mode"), and changes the phone's address-bar colour (`theme-color`).
5. **Without JavaScript** the page stays dark and the button does nothing.

### The downloads
1. **`script.js` collects the versions.** It asks GitHub which files are in this repo's `assets/downloads/` folder and adds what `versions.json` in that folder says about them (date, what's new). If the app's own repo is public, the files in its releases are added too. The same version in both becomes one, with the file from the folder.
2. **The Download button** gets the newest full version's APK, or the newest beta or alpha if there is no full one. Pressing it downloads the file straight away, and a line under it says what to do next.
3. **`versions.html`** gets one row per version: its name, whether it is a test version, the date, its button on the right with the size, and what's new as a drop-down. The lines the Build APK workflow writes into every release by itself are left out.
4. **GitHub's answer is kept for 10 minutes** in the browser (`sessionStorage`, keys starting with `github:`), so moving between pages doesn't ask again (GitHub allows 60 questions an hour from one network).
5. **If nothing can be found,** the button opens the Versions page, and that page says what went wrong.
6. **This website's repo must be public.** The app's repo only needs to be if you want its releases listed.

### The rest of the script
- **Phone menu:** the ☰ button opens and closes the links on small screens.
- **Screenshots:** the two arrows (`data-slide`) slide the row in `#phones`, and grey out at its ends.
- **Footer year:** fills `<span id="year">`.

### What the site never does
- **No cookies, no analytics, no trackers, no ads.**
- **The only things it keeps in the browser:** the day / night choice (`theme`) and the list of versions for 10 minutes (`github:…`).
- **The only place it talks to is GitHub,** for the list of versions and the files.

---

## How to find something in a file

Everything below is pointed to by **file name + a name inside it** (e.g. `style.css › .hero`), not by line numbers, because line numbers change with every edit.

On GitHub:
1. Open the file.
2. Press **Ctrl + F** and type the name, e.g. `.hero` or `id="faq"`.
3. To edit: click the ✏️ pencil, change it, then **Commit changes**.

What the words in the files mean:

| Word | Meaning |
|---|---|
| `<div class="list">…</div>` | a piece of the page; `class` says how it looks |
| `<a href="guide.html">` | a link |
| `id="faq"` | a name for one place on the page (so `index.html#faq` can jump to it) |
| `.list { … }` in `style.css` | the look of everything with `class="list"` |
| `--grass: #2f7a24;` | a colour: `#` followed by the colour's hex code |
| `var(--grass)` | "use the colour called `--grass`" |
| `/* text */` or `<!-- text -->` or `// text` | an explanation for people; the browser ignores it |

---

## Every file and what's inside

| File › part | What it is |
|---|---|
| `index.html` | the home page |
| `index.html › <head>` | the title, description, link preview (`og:`) tags, the icon, and the one line that sets light or dark before the page shows |
| `index.html › header.nav` | the top bar: logo, links, the ☰ button and the day / night button |
| `index.html › .hero` | the title, the Download button (`data-download`) with the version in it (`id="version"`), the line under it (`id="note"`) and the islands (`<svg class="scene">`) |
| `index.html › #screenshots` | the row of phone screenshots: one `<figure>` each, with a day (`d`) and a night (`n`) picture, a title and a line about it |
| `index.html › #features` | what the app does in the game: one `<div>` with a heading and a sentence each |
| `index.html › .tabs` | the Forums, Wiki and Islands tabs, with the app's icons |
| `index.html › .shot` | the Sky Hop pictures: `d` shows by day, `n` at night |
| `index.html › #faq` | the questions: one `<details>` each |
| `index.html › footer` | the copyright line (with `id="year"`), the "not affiliated" line and the links |
| `versions.html` | the list of versions (`id="versions"`, filled by `script.js`) and the line under it (`id="status"`) |
| `guide.html` | the setup guide for players: numbered install steps, then short sections |
| `privacy.html` | what the app does and doesn't do with data |
| `404.html` | the "not found" page |
| `style.css › :root` | the dark colours; `:root[data-theme="light"]` has the light ones |
| `style.css › .nav, .links, .icon-btn` | the top bar, its links, and the round buttons; the ☰ button is hidden on wide screens |
| `style.css › .mode` | the day / night button: how the sun turns into the moon |
| `style.css › .hero, .scene` | the first screen and its islands |
| `style.css › .btn` | the buttons |
| `style.css › section, .list, .tabs, .shot, details` | the page sections, the features, the tabs, the pictures and the questions |
| `style.css › .phones` | the row of phone screenshots (it slides sideways) |
| `style.css › .versions` | the list of versions |
| `style.css › .doc` | the text pages |
| `style.css › footer` | the footer |
| `script.js › CONFIG` | this website's repo (`site`), the folder with the app files (`folder`) and the app's repo (`repo`) |
| `script.js › day / night` | the button, the saved choice, the label and the address-bar colour |
| `script.js › the versions` | reading both places (`own`, `releases`), putting them together (`merge`), the Download buttons (`setButtons`) and the list (`showList`) |
| `assets/logo.svg` | the logo and the browser-tab icon |
| `assets/downloads/` | the app files people download, and `versions.json` with their dates and what's new |
| `assets/tabs/` | the app's tab icons |
| `assets/fonts/` | the fonts and their licences |
| `assets/screenshots/` | pictures of the app |
| `assets/preview.png` | the picture for link previews |
| `robots.txt` | lets search engines in |
| `.nojekyll` | tells GitHub Pages to serve the files as they are |
| `SETUP.md` | how to put the site online |
| `EDITING.md` | this guide |

---

## Common edits (copy and adapt)

### Change the button colour
In `style.css › :root`, change `--grass` and its darker edge `--grass-edge` (and the `#286a1e` in `.btn:hover`). White text sits on it, so keep it fairly dark.

### Change the dark or light colours
In `style.css`, `:root` is dark and `:root[data-theme="light"]` is light. Each has the same variables (`--bg`, `--band`, `--line`, `--text`, `--muted`, `--link`, `--sky`…). Change them in pairs, and keep the text colours well apart from the background colours so it stays readable.

### Change the sun and moon
- **Their colour:** `--lamp` (one value for dark, one for light).
- **How fast it turns:** the `.5s` values in `style.css › .mode`.
- **Turn the animation off:** delete the three `transition:` parts in `.mode`; it still switches, just instantly.

### Change a feature, or add one
In `index.html › #features` (or **Make it yours**), copy one `<div><h3>…</h3><p>…</p></div>` and change the words. They fill the rows by themselves.

### Change the tabs or the questions
- **Tabs:** each `<div><img …><h3>Name</h3><p>What it does</p></div>` in `.tabs` is one.
- **Questions:** each `<details><summary>Question</summary><p>Answer</p></details>` is one.

### Add a version
Upload the APK to `assets/downloads/`. **SETUP.md**, step 1, shows how.

### Give a version its tags
Add `"tags"` to it in `assets/downloads/versions.json`:
```json
{ "file": "SkyblockClient-v0.2.3.apk", "date": "2027-01-05", "tags": ["Full Release", "Hotfix"], "notes": "…" }
```
- **One kind:** `"Full Release"`, `"Beta"`, `"Alpha"` or `"Dev"`. Leave it out and the file's name decides: `-beta`, `-alpha` or `-dev` at the end, and nothing means Full Release.
- **`"Hotfix"` is an extra** next to any of them.
- **The buttons on top of the list** switch between the kinds. **Android**, **iOS** and **Hotfix** work together with them: Beta + Hotfix shows only beta hotfixes. Press one again to turn it off.
- **Android and iOS** aren't written anywhere: an `.apk` gives the row the Android tag, an `.ipa` the iOS tag. A link can open the page that way: `versions.html#beta`, `versions.html#ios` or `versions.html#beta+hotfix`.
- **The Download button** gets the newest Full Release. Without one: the newest that isn't Dev.
- **Their colours** are `--full`, `--beta`, `--alpha`, `--dev` and `--hotfix` in `style.css` (dark and light). **Names and bars:** `script.js › KINDS`.

### Change what's new in a version
It's the **What's new** drop-down in the version's row. Both parts are in `assets/downloads/versions.json`:
- **`"notes"`:** one line about the version.
- **`"changes"`:** the list, one point per text: `"changes": ["First point.", "Second point."]`. Without it, the drop-down shows `"notes"`.

For a version that's only in the app's releases, it is the text of that release on GitHub.

### Change the menu links
They are in `<nav class="links">` in the top bar, **and the same list is in every page.** Change all five. The link for the page you're on has `class="on"`.

### Add a page
1. Copy `privacy.html` and rename it, e.g. `help.html`.
2. Change its `<title>`, the description and the text inside `<div class="wrap doc">`.
3. Add a link to it in the menu and footer of every page.

### Change the words on the setup guide or privacy page
`guide.html` and `privacy.html`. **Keep the privacy page true to what the app does:** if you add the Ad.kt drop-in or anything that talks to a new server, say so there.

### Change the logo
Replace `assets/logo.svg` (keep the name), or point the `<img>` and the `<link rel="icon">` at a new file. Don't use Mojang's or the server's logos.

### Change which GitHub repositories the site uses
`script.js › CONFIG`: `site` is this website's repo (where the app files are), `repo` is the app's (its releases).

### Add screenshots
To change one of the phone screenshots, replace its two files (`chat-day.webp` and `chat-night.webp`, 600 × 1230). The two map pictures (`map.webp`, `map-3d.webp`) have one file, because the map is dark in both. To add a phone, copy a `<figure>` in `#screenshots`; the row gets longer by itself. To add another section:
1. Put the pictures in `assets/screenshots/`.
2. In `index.html`, add a section like this one:
```html
<section><div class="wrap">
  <h2>What it looks like</h2>
  <img class="shot" src="assets/screenshots/map.png" alt="The map">
</div></section>
```

### Get a picture in link previews (Discord, social media)
The picture is `assets/preview.png`. Some sites only show it when the address is complete: set `<meta property="og:image" content="https://<your-site>/assets/preview.png">` in each page.

---

## Where every file goes

```
website/
├── index.html  versions.html  guide.html  privacy.html  404.html     the pages (each has the same top bar and footer)
├── style.css                                                         the whole look (flat colours)
├── script.js                                                         day / night, phone menu, downloads
├── robots.txt  .nojekyll
├── SETUP.md  EDITING.md                                              the guides
└── assets/
    ├── logo.svg  preview.png                                         logo and browser-tab icon; the link picture
    ├── downloads/                                                    your own app files and versions.json
    ├── fonts/  tabs/                                                 the fonts and the tab icons
    └── screenshots/                                                  pictures of the app
```
Keep the folders as they are: the pages find `style.css`, `script.js` and `assets/` by these names.

---

## Safe-editing rules

1. **Change one thing, then look.** Open `index.html` in a browser after each change, in both light and dark (press the button).
2. **Keep tags balanced.** Every `<div>` needs its `</div>`, every `"` its partner. A missing one can move half the page.
3. **Don't rename these:** the ids `theme`, `menu`, `version`, `note`, `versions`, `status`, `phones`, `year` and `moon-mask`, and the `data-download` and `data-slide` attributes. `script.js` looks for them by name.
4. **Keep the one-line `<script>` in every page's `<head>`.** Without it the page flashes the wrong colours when it opens.
5. **Use the colour variables, not fixed colours** (`var(--text)`, not `#fff`), so both themes stay right. The islands are the one place with fixed colours, on purpose.
6. **No gradients.** The site is flat on purpose; use a solid colour.
7. **Keep the footer's "Not affiliated with skyblock.net, Mojang or Microsoft" line.**
8. **To undo a change:** open the file's **History** on GitHub, open the commit before, and copy the old version back.
