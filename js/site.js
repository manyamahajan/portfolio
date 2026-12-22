/* Shared by every page: your details, page switching, the mat and small labels. */
const $ = (s, r = document) => [...r.querySelectorAll(s)];

/* your details */
$("[data-name]").forEach((e) => (e.textContent = ME.name));
$("[data-mail]").forEach((e) => {
  e.href = "mailto:" + ME.email;
  if ("show" in e.dataset) e.textContent = ME.email;
});
if (ME.photo) {
  const m = document.getElementById("me");
  m.textContent = "";
  m.style.backgroundImage = `url("${ME.photo}")`;
}

/* stickers: links come from config.js; an empty one stays a plain sticker */
$("[data-link]").forEach((a) => {
  const url = ME[a.dataset.link];
  if (url) {
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
  } else a.removeAttribute("href");
});

/* pages: yoursite.com/#robotics and so on */
const names = {
  home: "portfolio",
  robotics: "Robotics",
  programming: "Programming",
  design: "Graphic Design",
  leadership: "Leadership",
};
function route(ev) {
  const id = names[location.hash.slice(1)] ? location.hash.slice(1) : "home";
  $(".page").forEach((p) => p.classList.toggle("on", p.id === "p-" + id));
  document.title = id === "home" ? `${ME.name}, portfolio` : `${names[id]}, ${ME.name}`;
  scrollTo(0, 0);
  if (ev) document.querySelector(`#p-${id} h2`)?.focus({ preventScroll: true });
  fitName();
}
/* long names shrink to fit the paper */
function fitName() {
  const s = document.querySelector(".sig");
  if (!s.offsetParent) return;
  const t = s.parentElement;
  t.style.fontSize = "";
  const max = s.parentElement.clientWidth,
    w = s.offsetWidth;
  if (w > max) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * max) / w + "px";
}
/* numbers along the edge of the mat */
function nums() {
  const box = document.getElementById("nums"),
    g = document.querySelector(".mat .grid");
  const u = parseFloat(getComputedStyle(g).backgroundSize),
    e = 20;
  let h = "";
  for (let i = 1; e + i * u < innerWidth - 40; i++)
    h += `<span style="left:${e + i * u + 5}px;top:${e + 6}px">${i}</span>`;
  for (let i = 1; e + i * u < innerHeight - 40; i++)
    h += `<span style="left:${e + 6}px;top:${e + i * u + 5}px">${i}</span>`;
  box.innerHTML = h;
}
addEventListener("hashchange", route);
addEventListener("resize", () => {
  nums();
  fitName();
});
route();
nums();
document.fonts?.load('800 40px "Host Grotesk"').then(fitName);

/* small label that explains things */
const tip = document.getElementById("tip");
let tipT;
function say(text, el, ms = 3200) {
  tip.textContent = text;
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth,
    t = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  tip.style.top = Math.max(8, Math.min(innerHeight - t - 8, r.top + r.height * 0.12 - t)) + "px";
  tip.classList.add("on");
  clearTimeout(tipT);
  tipT = setTimeout(() => tip.classList.remove("on"), ms);
}

/* click a design piece to enlarge it */
const zoom = document.getElementById("zoom");
$(".piece button").forEach((b) =>
  b.addEventListener("click", () => {
    zoom.firstChild.replaceChildren(b.firstElementChild.cloneNode(true));
    zoom.showModal();
  }),
);
zoom.addEventListener("click", (e) => {
  if (e.target === zoom) zoom.close();
});
