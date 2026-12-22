/* the hidden robot: find five parts, then put them together */
const kit = {
  /* w,h: size; x,y: place on the robot; s,m: where it lies before building, on a wide and a narrow screen */
  base: { n: "the wheels", w: 7.6, h: 4, x: 0, y: -2.75, z: 1, s: [8, -4.3, -8], m: [-2.6, -8, 8] },
  head: { n: "the head", w: 7, h: 6, x: 0, y: 4.8, z: 2, s: [-8.2, 3, -9], m: [3.3, -3.6, 8] },
  body: { n: "the body", w: 6.4, h: 6.4, x: 0, y: 0.1, z: 3, s: [8.2, 1.4, 8], m: [-3.3, -4, -7] },
  armL: { n: "an arm", w: 3, h: 6.6, x: -2.85, y: -1, z: 4, s: [-9.2, -3, 24], m: [2.6, -6.9, 70] },
  armR: {
    n: "an arm",
    w: 3,
    h: 6.6,
    x: 2.85,
    y: -1,
    z: 4,
    s: [-6.3, -3.3, -16],
    m: [3.4, -8.8, 82],
  },
};
const ids = Object.keys(kit),
  art = (id) => "s-r_" + (id.startsWith("arm") ? "arm" : id);
let found = [];
try {
  found = JSON.parse(localStorage.getItem("robot-parts") || "[]").filter((i) => kit[i]);
} catch {}
const tray = document.getElementById("tray"),
  build = document.getElementById("build"),
  stage = document.getElementById("stage"),
  msg = document.getElementById("buildmsg");
let placed = [],
  built = false;
function showTray() {
  $(".part").forEach((p) => p.classList.toggle("got", found.includes(p.dataset.part)));
  tray.hidden = !found.length;
  tray.innerHTML = `<span class="bits">${["head", "armL", "body", "armR", "base"].map((i) => `<i class="${art(i)}${found.includes(i) ? "" : " no"}"></i>`).join("")}</span><span>${built ? "Your robot" : found.length === 5 ? "Build the robot" : found.length + " of 5 parts"}</span>`;
}
$(".part").forEach((p) =>
  p.addEventListener("click", () => {
    const id = p.dataset.part;
    if (found.includes(id)) return;
    found.push(id);
    try {
      localStorage.setItem("robot-parts", JSON.stringify(found));
    } catch {}
    showTray();
    const left = 5 - found.length;
    if (left) say(`You found ${kit[id].n}. ${left} more to find around the site.`, tray, 4500);
    else openBuild();
  }),
);
tray.addEventListener("click", openBuild);
function openBuild() {
  if (!build.open) build.showModal();
  if (!built) placed = [];
  drawStage();
}
function spot(el, x, y) {
  const N = small(),
    k = stage.clientWidth / (N ? 13 : 24);
  el.style.left = stage.clientWidth / 2 + x * k + "px";
  el.style.top = stage.clientHeight / 2 - y * k + "px";
}
const home = (id) => [kit[id].x, kit[id].y + (small() ? 2.4 : -1.6)];
function drawStage() {
  const N = small(),
    k = stage.clientWidth / (N ? 13 : 24);
  stage.replaceChildren();
  stage.classList.toggle("done", built);
  const make = (id, ghost) => {
    const p = kit[id],
      b = document.createElement(ghost ? "div" : "button");
    b.className = "bit" + (ghost ? " ghost" : "") + (id.startsWith("arm") ? " arm" : "");
    b.style.width = p.w * k + "px";
    b.style.zIndex = p.z + (ghost ? 0 : 5);
    b.innerHTML =
      `<i class="sprite ${art(id)}"></i>` +
      (id === "head" && !ghost ? '<span class="face"><i></i><i></i><i></i></span>' : "");
    stage.append(b);
    return b;
  };
  ids.forEach((id) => {
    if (!built) spot(make(id, true), ...home(id));
  });
  ids
    .filter((id) => found.includes(id))
    .forEach((id) => {
      const b = make(id),
        p = kit[id],
        at = N ? p.m : p.s;
      b.dataset.id = id;
      b.setAttribute("aria-label", "Attach " + p.n);
      if (placed.includes(id)) {
        spot(b, ...home(id));
        b.classList.add("set");
      } else {
        spot(b, at[0], at[1]);
        b.style.rotate = at[2] + "deg";
      }
      let g = null,
        moved = false;
      const snap = () => {
        b.classList.add("fly", "set");
        b.style.rotate = "0deg";
        b.style.zIndex = p.z + 5;
        spot(b, ...home(id));
        if (!placed.includes(id)) placed.push(id);
        finish();
      };
      b.addEventListener("pointerdown", (e) => {
        if (placed.includes(id)) return;
        g = [e.clientX - b.offsetLeft, e.clientY - b.offsetTop, e.clientX, e.clientY];
        moved = false;
        b.setPointerCapture(e.pointerId);
        b.style.zIndex = 20;
      });
      b.addEventListener("pointermove", (e) => {
        if (!g) return;
        if (Math.hypot(e.clientX - g[2], e.clientY - g[3]) > 4) {
          moved = true;
          b.style.rotate = "0deg";
        }
        if (moved) {
          b.style.left = e.clientX - g[0] + "px";
          b.style.top = e.clientY - g[1] + "px";
        }
      });
      b.addEventListener("pointerup", () => {
        if (!g) return;
        g = null;
        if (!moved) return;
        b.style.zIndex = p.z + 5;
        const c = document.createElement("i");
        spot(c, ...home(id));
        if (
          Math.hypot(
            b.offsetLeft - parseFloat(c.style.left),
            b.offsetTop - parseFloat(c.style.top),
          ) <
          1.9 * k
        )
          snap();
      });
      b.addEventListener("click", () => {
        if (built) return wave();
        if (moved) {
          moved = false;
          return;
        }
        if (!placed.includes(id)) snap();
      });
    });
  words();
}
function words() {
  const rest = found.length - placed.length,
    miss = 5 - found.length;
  document.querySelector(".buildbar .go").hidden = document.getElementById("again").hidden = !built;
  msg.textContent = built
    ? "Hello! You found every part and put me together. Manya would love to hear from you."
    : rest
      ? "Drag each part onto its shadow."
      : `${miss} ${miss === 1 ? "part is" : "parts are"} still hidden on the other pages.`;
}
function finish() {
  if (placed.length === 5) {
    setTimeout(() => {
      built = true;
      stage.classList.add("done");
      $(".ghost", stage).forEach((g) => g.remove());
      words();
      showTray();
      wave();
    }, 350);
  } else words();
}
function wave() {
  const a = stage.querySelector('[data-id="armR"]');
  a.classList.remove("wave");
  void a.offsetWidth;
  a.classList.add("wave");
}
document.getElementById("again").addEventListener("click", () => {
  built = false;
  placed = [];
  drawStage();
  showTray();
});
showTray();
