// script.js: the site's small bits of behaviour. Edit CONFIG to point the download buttons at your releases.
const CONFIG = {
  // "owner/repo" on GitHub. The download buttons open its latest release (where the Build APK workflow's file goes).
  repo: "Derm-ic/Skyblock-Client-Website/tree/main/assets/downloads",
  // the file name of the APK in your release (the newest release's file with this name is linked directly)
  apkName: "", // SkyblockClient.apk
};

(function () {
  // light / dark: follows the device, the button switches it, and the choice is remembered
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";
  const tbtn = document.getElementById("theme");
  const setIcon = () => { if (tbtn) tbtn.textContent = root.dataset.theme === "light" ? "☾" : "☀"; };
  setIcon();
  tbtn && tbtn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", root.dataset.theme); setIcon();
  });
  // phone menu
  const mbtn = document.getElementById("menu"), links = document.querySelector(".links");
  mbtn && mbtn.addEventListener("click", () => links.classList.toggle("open"));
  // download links
  const latest = "https://github.com/" + CONFIG.repo + "/releases/latest";
  document.querySelectorAll("[data-download]").forEach(a => {
    a.href = CONFIG.repo.includes("YOUR-") ? "#download" : latest + "/download/" + CONFIG.apkName;
  });
  document.querySelectorAll("[data-releases]").forEach(a => {
    a.href = CONFIG.repo.includes("YOUR-") ? "#download" : latest;
  });
  document.querySelectorAll("[data-source]").forEach(a => {
    a.href = CONFIG.repo.includes("YOUR-") ? "#" : "https://github.com/" + CONFIG.repo;
  });
  // the newest version number on the page, from GitHub (no key needed; skipped if GitHub can't be reached)
  const v = document.getElementById("version");
  if (v && !CONFIG.repo.includes("YOUR-")) fetch("https://api.github.com/repos/" + CONFIG.repo + "/releases/latest")
    .then(r => r.ok ? r.json() : null).then(j => { if (j && j.tag_name) v.textContent = "Latest: " + j.tag_name; }).catch(() => {});
  // gentle fade-in of sections
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  // the current year in the footer
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
