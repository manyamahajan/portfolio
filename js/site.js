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
  generative: "Generative Art",
  gamedev: "Game Development",
  datascience: "Data Science",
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

/* the GO BEYOND! note: each click peels it off and sticks it back in new colours */
const looks = [
  ["allmight", "All Might"],
  ["deku", "Deku"],
  ["bakugo", "Bakugo"],
  ["shoto", "Shoto"],
];
document.getElementById("beyond")?.addEventListener("click", (e) => {
  const note = e.currentTarget,
    next = looks[(looks.findIndex(([t]) => t === note.dataset.theme) + 1) % looks.length];
  note.dataset.theme = next[0];
  note.querySelector(".who").textContent = next[1];
  note.classList.remove("peel");
  void note.offsetWidth; // restart the animation
  note.classList.add("peel");
});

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

/* click a design polaroid to open it, or drag it around the mat */
const zoom = document.getElementById("zoom");
$(".piece").forEach((p) => {
  let from = null,
    moved = false,
    pos = [0, 0];
  p.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.button || e.pointerType === "touch") return;
    e.preventDefault();
    from = [e.clientX - pos[0], e.clientY - pos[1], e.clientX, e.clientY];
  });
  p.addEventListener("pointermove", (e) => {
    if (!from) return;
    if (!moved) {
      if (Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 5) return;
      moved = true;
      p.setPointerCapture(e.pointerId);
      p.classList.add("held");
    }
    pos = [e.clientX - from[0], e.clientY - from[1]];
    p.style.setProperty("--dx", pos[0] + "px");
    p.style.setProperty("--dy", pos[1] + "px");
  });
  const drop = () => {
    from = null;
    p.classList.remove("held");
  };
  p.addEventListener("pointerup", drop);
  p.addEventListener("pointercancel", drop);
  p.addEventListener("click", () => {
    if (moved) {
      moved = false;
      return;
    }
    zoom
      .querySelector(".big")
      .replaceChildren(p.querySelector("button").firstElementChild.cloneNode(true));
    zoom.querySelector("h3").textContent = p.querySelector("strong").textContent;
    zoom.querySelector(".words p").textContent = p.querySelector(".notes")?.textContent ?? "";
    zoom.classList.toggle("tall", p.classList.contains("tall"));
    zoom.showModal();
    zoom.querySelector(".big").scrollTop = 0;
  });
});
zoom.addEventListener("click", (e) => {
  if (e.target === zoom) zoom.close();
});
