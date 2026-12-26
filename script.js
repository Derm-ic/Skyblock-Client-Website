// script.js: the site's small bits of behaviour. Edit CONFIG to point the downloads at your files.
const CONFIG = {
  // The website's own "owner/repo" on GitHub, and the folder in it where you put the app files.
  // Every .apk or .ipa in that folder is listed by itself. versions.json in it can add a date and what's new (see SETUP.md).
  site: "Derm-ic/Skyblock-Client-Website",
  folder: "assets/downloads/",
  // The app's "owner/repo". If it is public, the files in its releases are listed too.
  // When a version is in both places, the website's own file is the one that is downloaded.
  repo: "Derm-ic/skyblock-client",
};

(function () {
  const root = document.documentElement;
  const $ = id => document.getElementById(id);

  // ---- day / night ----
  // The page already has data-theme when it opens (the one line in every page's <head> sets it, so there is no flash).
  // The button switches it, the choice is remembered, and the phone's address-bar colour follows.
  const themeButton = $("theme");
  const bar = document.querySelector('meta[name="theme-color"]');
  const showTheme = () => {
    const light = root.dataset.theme === "light", label = "Switch to " + (light ? "dark" : "light") + " mode";
    themeButton.setAttribute("aria-label", label); themeButton.title = label;
    bar.content = light ? "#ffffff" : "#10172f";
  };
  showTheme();
  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    showTheme();
  });

  // ---- phone menu ----
  const menu = $("menu"), links = document.querySelector(".links");
  const openMenu = open => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", String(open)); };
  menu.addEventListener("click", () => openMenu(!links.classList.contains("open")));
  links.addEventListener("click", () => openMenu(false));

  // ---- the row of screenshots: the two arrows slide it by about a screenful ----
  const phones = $("phones");
  if (phones) {
    const arrows = document.querySelectorAll("[data-slide]");
    const showArrows = () => {
      const end = phones.scrollWidth - phones.clientWidth;
      arrows[0].disabled = phones.scrollLeft < 4;
      arrows[1].disabled = phones.scrollLeft > end - 4;
    };
    arrows.forEach(b => b.addEventListener("click", () => phones.scrollBy({ left: b.dataset.slide * phones.clientWidth * 0.8 })));
    phones.addEventListener("scroll", showArrows, { passive: true });
    addEventListener("resize", showArrows);
    arrows[0].parentElement.hidden = false;
    showArrows();
  }

  // ---- the year in the footer ----
  $("year").textContent = new Date().getFullYear();

  // ---- the versions ----
  // One version: { tag: "v0.2.1-beta", date: "2026-12-01", notes: "…", type: "beta", hotfix: false, files: [{ name, url, size }] }
  // The kinds of version, and how many of the four bars each one fills. A version has one kind; Hotfix is an extra on top of it.
  const KINDS = { full: ["Full Release", 4], beta: ["Beta", 3], alpha: ["Alpha", 2], dev: ["Dev", 1] };
  // "tags" in versions.json, e.g. ["Beta", "Hotfix"]. Without a kind there, the file's name says it (…-beta.apk), and no ending means Full Release.
  const kindOf = (name, tags) => {
    const words = (Array.isArray(tags) ? tags : [tags || ""]).map(t => String(t).toLowerCase().replace(/ ?release$/, "").trim());
    const named = (name.match(/-(alpha|beta|dev)\b/i) || [])[1];
    return { type: words.find(w => KINDS[w]) || (named ? named.toLowerCase() : "full"), hotfix: words.includes("hotfix") || /-hotfix\b/i.test(name) };
  };
  const isFile = name => /\.(apk|ipa)$/i.test(name);
  const isApk = f => /\.apk$/i.test(f.name);
  const TAG = /v\d+(?:\.\d+)*(?:-[a-z]+)*/i;
  const numbers = tag => (tag.match(/\d+/g) || []).map(Number);
  // Android and iOS: which phones a version has a file for. The files say it themselves.
  const PHONES = { android: ["Android", isApk], ios: ["iOS", f => !isApk(f)] };
  const has = (v, phone) => v.files.some(PHONES[phone][1]);
  const isTest = v => v.type !== "full";
  const newestFirst = (a, b) => {
    const x = numbers(a.tag), y = numbers(b.tag);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0);
    return isTest(a) - isTest(b) || (b.date || "").localeCompare(a.date || "");
  };

  // asks GitHub, and keeps the answer for 10 minutes (it allows 60 questions an hour). Something private or missing (404) is just empty.
  const ask = path => {
    const key = "github:" + path;
    try { const kept = JSON.parse(sessionStorage.getItem(key)); if (kept && Date.now() - kept.at < 600000) return Promise.resolve(kept.list); } catch (e) {}
    return fetch("https://api.github.com/repos/" + path).then(r => {
      if (r.status === 404) return [];
      if (!r.ok) throw new Error("GitHub answered " + r.status);
      return r.json();
    }).then(list => { try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch (e) {} return list; });
  };

  // the site's own files: everything in the folder, with the details from its versions.json: { file, date, size, notes, changes, tags }
  const own = async miss => {
    const [inFolder, listed] = await Promise.all([
      ask(CONFIG.site + "/contents/" + CONFIG.folder.replace(/\/$/, "")).catch(() => { miss(); return []; }),
      fetch(CONFIG.folder + "versions.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : [])).catch(() => []),
    ]);
    const files = new Map(inFolder.map(f => [f.name, { file: f.name, size: f.size }]));
    for (const x of listed) { const d = typeof x === "string" ? { file: x } : x; if (d && d.file) files.set(d.file, { ...files.get(d.file), ...d }); }
    return [...files.values()].filter(d => isFile(d.file) && TAG.test(d.file)).map(d => ({
      tag: d.file.match(TAG)[0], date: d.date || "", notes: d.notes || "", changes: d.changes || [], ...kindOf(d.file.match(TAG)[0], d.tags),
      files: [{ name: d.file, url: CONFIG.folder + encodeURIComponent(d.file), size: d.size || 0 }],
    }));
  };

  // what the workflow writes into every release by itself is left out; what you write there is shown
  const ownWords = text => (text || "").split(/\r?\n/).filter(l => !/^\s*(⚠️|Download \*\*|Built from commit)/.test(l)).join("\n").replace(/\*\*|^#+ /gm, "").trim();

  // the files in the app's releases
  const releases = miss => ask(CONFIG.repo + "/releases?per_page=100").then(all => all.filter(r => !r.draft).map(r => ({
    tag: r.tag_name, date: (r.published_at || "").slice(0, 10), notes: ownWords(r.body), changes: [], ...kindOf(r.tag_name),
    files: r.assets.filter(a => isFile(a.name)).map(a => ({ name: a.name, url: a.browser_download_url, size: a.size })),
  })).filter(v => v.files.length)).catch(() => { miss(); return []; });

  // both together: the same version in both places becomes one, with the site's own file instead of GitHub's
  const merge = (mine, theirs) => {
    const all = new Map();
    for (const v of [...theirs, ...mine]) {
      const old = all.get(v.tag);
      if (!old) { all.set(v.tag, { ...v, files: [...v.files] }); continue; }
      for (const f of v.files) {
        const same = old.files.find(o => isApk(o) === isApk(f));
        if (same) old.files[old.files.indexOf(same)] = { ...f, size: f.size || (f.name === same.name ? same.size : 0) }; else old.files.push(f);
      }
      old.date = v.date || old.date; old.notes = v.notes || old.notes; old.changes = v.changes.length ? v.changes : old.changes; old.type = v.type; old.hotfix = v.hotfix || old.hotfix;
    }
    return [...all.values()].sort(newestFirst);
  };

  const size = f => (f.size ? Math.max(1, Math.round(f.size / 1048576)) + " MB" : "");
  const date = v => (v.date ? new Date(v.date + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");
  const make = (name, cls, text) => { const e = document.createElement(name); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // a link that downloads the file straight away, without opening another page
  const aim = (a, f) => { a.href = f.url; a.setAttribute("download", f.name); };

  // the Download buttons: the newest full version for Android, or the newest test version if there is no full one yet.
  // Until that is known (or if nothing is found) they open the list of versions.
  const setButtons = list => {
    const android = list.filter(v => v.files.some(isApk));
    const v = android.find(x => !isTest(x)) || android.find(x => x.type !== "dev") || android[0];
    if (!v) return;
    const f = v.files.find(isApk);
    document.querySelectorAll("[data-download]").forEach(a => aim(a, f));
    const about = $("version"), note = $("note");
    if (about) about.textContent = [v.tag, size(f), "Android 8.0 or newer"].filter(Boolean).join(", ");
    if (note) document.querySelector(".hero [data-download]").addEventListener("click", () => { note.textContent = "The download has started. When it's done, open the file to install it."; });
  };

  // a tag that looks like the ping in the app: a tinted pill, with signal bars for the kinds
  const tagOf = kind => {
    if (kind === "hotfix") return make("span", "tag hotfix", "Hotfix");
    if (PHONES[kind]) return make("span", "tag phone " + kind, PHONES[kind][0]);
    const t = make("span", "tag " + kind), bars = make("span", "bars");
    bars.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) bars.append(make("i", i < KINDS[kind][1] ? "on" : ""));
    t.append(bars, KINDS[kind][0]);
    return t;
  };

  // versions.html: the row of kinds to shift between, and Android, iOS and Hotfix, which work together with any of them.
  // What you chose is in the address (versions.html#beta+hotfix, versions.html#ios), so a link can open the page that way.
  const showKinds = (list, failed) => {
    const box = $("kinds");
    if (!box) return showList(list, failed);
    const asked = location.hash.slice(1).split("+");
    let now = asked.find(w => KINDS[w]) || "all", phone = asked.find(w => PHONES[w]) || "", only = asked.includes("hotfix");
    const phones = make("div", "seg"), phoneButtons = new Map();
    phones.setAttribute("role", "group"); phones.setAttribute("aria-label", "Phone");
    const group = make("div", "seg"), hot = make("button", "hot"), buttons = new Map();
    group.setAttribute("role", "group"); group.setAttribute("aria-label", "Kind of version");
    const fits = (v, k, p = phone, h = only) => (k === "all" || v.type === k) && (!p || has(v, p)) && (!h || v.hotfix);
    const count = (...choice) => list.filter(v => fits(v, ...choice)).length;
    const show = () => {
      for (const [k, b] of buttons) { b.setAttribute("aria-pressed", String(k === now)); b.lastChild.textContent = count(k); }
      for (const [p, b] of phoneButtons) { b.setAttribute("aria-pressed", String(p === phone)); b.lastChild.textContent = count(now, p); }
      hot.setAttribute("aria-pressed", String(only)); hot.lastChild.textContent = count(now, phone, true);
      // with a phone chosen, only its own files are offered
      const shown = list.filter(v => fits(v, now)).map(v => (phone ? { ...v, files: v.files.filter(PHONES[phone][1]) } : v));
      const words = [only ? "hotfix" : "", now === "all" ? "" : KINDS[now][0], phone ? PHONES[phone][0] : ""].filter(Boolean).join(" ");
      showList(shown, failed, words && "There is no " + words + " version yet.");
    };
    const choose = () => {
      const words = [now === "all" ? "" : now, phone, only ? "hotfix" : ""].filter(Boolean);
      history.replaceState(null, "", words.length ? "#" + words.join("+") : location.pathname + location.search); show();
    };
    for (const k of ["all", ...Object.keys(KINDS)]) {
      const b = make("button", k); b.type = "button";
      b.append(k === "all" ? "All" : KINDS[k][0], make("small"));
      b.addEventListener("click", () => { now = k; choose(); });
      buttons.set(k, b); group.append(b);
    }
    // pressing the chosen phone again shows both
    for (const p of Object.keys(PHONES)) {
      const b = make("button", "phone " + p); b.type = "button"; b.title = "Show only " + PHONES[p][0];
      b.append(PHONES[p][0], make("small"));
      b.addEventListener("click", () => { phone = phone === p ? "" : p; choose(); });
      phoneButtons.set(p, b); phones.append(b);
    }
    hot.type = "button"; hot.append("Hotfix", make("small")); hot.title = "Show only hotfixes";
    hot.addEventListener("click", () => { only = !only; choose(); });
    box.replaceChildren(group, phones, hot); box.hidden = false;
    show();
  };

  const opened = new Set();   // the drop-downs you opened stay open when you switch between the kinds

  // one row for each version: its tags, date and one line about it, the button on the right, and what's new as a drop-down
  const showList = (list, failed, none) => {
    const ul = $("versions"), status = $("status");
    if (!ul) return;
    ul.replaceChildren(...list.map(v => {
      const li = make("li"), files = make("div", "files");
      const head = make("div", "head");
      head.append(make("h2", "", v.tag.replace(/-(alpha|beta|dev|hotfix)\b/gi, "")), tagOf(v.type));
      if (v.hotfix) head.append(tagOf("hotfix"));
      for (const p of Object.keys(PHONES)) if (has(v, p)) head.append(tagOf(p));
      li.append(head, make("p", "meta", date(v)));
      for (const f of [...v.files].sort((a, b) => isApk(b) - isApk(a))) {
        const phone = PHONES[isApk(f) ? "android" : "ios"][0], a = make("a", "btn small", "Download");
        a.append(make("small", "", [phone, size(f)].filter(Boolean).join(", "))); a.setAttribute("aria-label", "Download " + v.tag + " for " + phone);
        aim(a, f); files.append(a);
      }
      li.append(files);
      const changes = v.changes.length ? v.changes : v.notes.split("\n").map(l => l.replace(/^\s*[-*•]\s*/, "").trim()).filter(Boolean);
      if (changes.length) {
        const more = make("details"), points = make("ul");
        points.append(...changes.map(c => make("li", "", c)));
        more.append(make("summary", "", "What's new"));
        if (v.notes && v.changes.length > 1) more.append(make("p", "notes", v.notes));
        more.append(points); more.open = opened.has(v.tag);
        more.addEventListener("toggle", () => { if (more.open) opened.add(v.tag); else opened.delete(v.tag); });
        li.append(more);
      }
      return li;
    }));
    status.textContent = failed ? (list.length ? "Some versions may be missing: GitHub couldn't be reached." : "The list couldn't be loaded. Check your connection and open this page again.")
      : list.length ? "" : none || "There is nothing to download yet.";
  };

  if (document.querySelector("[data-download]") || $("versions")) {
    let failed = false;
    const miss = () => { failed = true; };
    Promise.all([own(miss), releases(miss)]).then(([mine, theirs]) => {
      const list = merge(mine, theirs);
      setButtons(list); showKinds(list, failed);
    });
  }
})();
