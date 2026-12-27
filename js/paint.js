/* painting on the mat, or on a canvas */
const hand = document.getElementById("hand"),
  bar = document.getElementById("bar"),
  brushEl = document.getElementById("brush"),
  boardEl = document.getElementById("board"),
  swatches = bar.querySelector(".swatches");
/* Two surfaces to paint on. The one in use lends its paint to the variables
   further down (W, HH, H, A, P...), and gets them back when you switch. */
const surfaces = {
  mat: { cv: document.getElementById("paint"), shade: [4, 14, 32], weave: false },
  board: { cv: document.getElementById("boardpaint"), shade: [58, 48, 38], weave: true },
};
let surf = surfaces.mat,
  cv = surf.cv,
  cx = (surf.cx = cv.getContext("2d"));
let colour = null,
  painted = false,
  stroke = null,
  toldDry = false,
  ink = 0; // how much paint is left on the brush: 1 is a fresh dip, 0 is dry
const inkState = () => (ink <= 0 ? 0 : ink < 0.25 ? 1 : 2);
const onBoard = () => !boardEl.hidden;
function showBar() {
  bar.hidden = !colour && !painted && !onBoard();
  bar.firstElementChild.textContent = !colour
    ? painted
      ? "Nice painting"
      : "Pick a colour"
    : ink <= 0
      ? "Out of paint. The brush still blends"
      : ink < 0.25
        ? "Running low on " + colour.name
        : "Painting with " + colour.name;
  bar.style.setProperty("--left", Math.max(0, ink));
  bar.classList.toggle("dry", !!colour && ink <= 0);
  bar.querySelector('[data-do="down"]').hidden = !colour;
  bar.querySelector('[data-do="board"]').textContent = onBoard()
    ? "Back to the mat"
    : "Paint on a canvas";
  swatches.hidden = !onBoard();
  document.body.classList.toggle("painting", !bar.hidden);
  document.documentElement.style.setProperty("--barh", bar.offsetHeight + 20 + "px");
}
/* switch which surface the brush paints on */
function use(name) {
  if (surf === surfaces[name]) return;
  if (dirty) light();
  Object.assign(surf, { W, HH, D, H, A, P, painted });
  surf = surfaces[name];
  cv = surf.cv;
  cx = surf.cx ||= cv.getContext("2d");
  ({ W = 0, HH = 0, D = 1, H, A, P, painted = false } = surf);
  dirty = null;
}
function toggleBoard() {
  const open = !onBoard();
  boardEl.hidden = !open;
  stroke = null;
  use(open ? "board" : "mat");
  sizeCanvas();
  showBar();
}
function hold(btn) {
  $(".pans .sel").forEach((b) => b.classList.remove("sel"));
  colour = btn ? { c: btn.dataset.c, name: btn.dataset.colour } : null;
  ink = colour ? 1 : 0;
  toldDry = false;
  btn?.classList.add("sel");
  $(".pans button").forEach((p, i) => swatches.children[i]?.classList.toggle("sel", p === btn));
  Object.values(surfaces).forEach((s) => s.cv.classList.toggle("on", !!colour));
  brushEl.style.visibility = colour ? "hidden" : "";
  hand.style.display = "none";
  if (colour) {
    hand.style.setProperty("--c", colour.c);
    bar.style.setProperty("--c", colour.c);
  }
  showBar();
}
$(".pans button").forEach((b) =>
  b.addEventListener("click", () => {
    hold(b);
    if (!fine) say("Now paint anywhere on the blue mat", b);
  }),
);
/* the same colours as small dots in the bar, for when the canvas covers the tin */
$(".pans button").forEach((p) => {
  const b = document.createElement("button");
  b.type = "button";
  b.style.background = p.dataset.c;
  b.title = p.dataset.colour;
  b.setAttribute("aria-label", p.getAttribute("aria-label"));
  b.addEventListener("click", () => hold(p));
  swatches.append(b);
});
bar.addEventListener("click", (e) => {
  const d = e.target.dataset.do;
  if (d === "board") toggleBoard();
  if (d === "wipe") {
    wipe();
    showBar();
  }
  if (d === "down") hold(null);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (colour) hold(null);
    $(".photo.open").forEach((p) => acts.photo(p));
  }
});
const follow = (e) => {
  if (!colour || !desk.offsetParent) return;
  const w = hand.offsetWidth || 300;
  hand.style.display = "block";
  hand.style.transform = `translate(${e.clientX - w * 0.88}px,${e.clientY - ((w * 9.4) / 16.4) * 0.162}px)`;
};
desk.addEventListener("pointermove", follow);
desk.addEventListener("pointerleave", () => (hand.style.display = "none"));
/* The paint has real thickness. For every pixel we store how thick the paint is (H), its colour
   (P) and how much it covers the mat (A). Light from the top left is then worked out from H. */
/* runsDryAfter: how far, in pixels, one dip of paint lasts before the brush is dry */
const BRUSH = { width: 17, runsDryAfter: 9000, thickness: 1, shine: 0.8 }; // try changing these
/* how paint colours mix: 0 mixes like light (blue + yellow = grey), 1 like pigment (blue + yellow = green) */
const PIGMENT = 0.65;
const blend = (a, b, t) => {
  if (t <= 0) return a;
  const lin = a + (b - a) * t;
  return lin + (a * (b / a) ** t - lin) * PIGMENT;
};
let W = 0,
  HH = 0,
  D = 1,
  H,
  A,
  P,
  dirty = null,
  drawing = 0;

/* soft random texture, used for bristles and for the dry-brush grain */
const N = 256,
  noise = new Float32Array(N * N);
{
  const raw = Float32Array.from({ length: N * N }, Math.random);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let s = 0;
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) s += raw[((y + j) & 255) * N + ((x + i) & 255)];
      noise[y * N + x] = Math.min(1, Math.max(0, (s / 9 - 0.5) * 2.4 + 0.5));
    }
}
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function sizeCanvas() {
  if (!cv.getClientRects().length || !cv.clientWidth) return;
  const d = Math.min(2, devicePixelRatio || 1),
    w = Math.round(cv.clientWidth * d),
    h = Math.round(cv.clientHeight * d);
  if (H && w === W && h === HH) return;
  const old = painted && d === D ? { W, HH, H, A, P } : null;
  if (!old) painted = false;
  W = w;
  HH = h;
  D = d;
  cv.width = w;
  cv.height = h;
  H = new Float32Array(w * h);
  A = new Float32Array(w * h);
  P = new Uint8ClampedArray(w * h * 3);
  if (old) {
    const n = Math.min(w, old.W);
    for (let y = 0; y < Math.min(h, old.HH); y++) {
      const a = y * old.W,
        b = y * w;
      H.set(old.H.subarray(a, a + n), b);
      A.set(old.A.subarray(a, a + n), b);
      P.set(old.P.subarray(a * 3, (a + n) * 3), b * 3);
    }
    touch(0, 0, w, h);
  }
}
function wipe() {
  H.fill(0);
  A.fill(0);
  cx.clearRect(0, 0, W, HH);
  painted = false;
}

/* remember which part of the canvas changed, and redraw only that */
function touch(x0, y0, x1, y1) {
  dirty = dirty
    ? [
        Math.min(dirty[0], x0),
        Math.min(dirty[1], y0),
        Math.max(dirty[2], x1),
        Math.max(dirty[3], y1),
      ]
    : [x0, y0, x1, y1];
  drawing ||= requestAnimationFrame(light);
}

/* turn thickness into light, shine and shadow */
function light() {
  drawing = 0;
  if (!dirty) return;
  const pad = Math.ceil(5 * D),
    x0 = Math.max(1, Math.floor(dirty[0]) - pad),
    y0 = Math.max(1, Math.floor(dirty[1]) - pad),
    x1 = Math.min(W - 1, Math.ceil(dirty[2]) + pad),
    y1 = Math.min(HH - 1, Math.ceil(dirty[3]) + pad);
  dirty = null;
  if (x1 <= x0 || y1 <= y0) return;
  const w = x1 - x0,
    img = cx.createImageData(w, y1 - y0),
    o = img.data,
    sx = Math.round(1.6 * D),
    sy = Math.round(2.2 * D),
    k = 1.25 * D,
    [s0, s1, s2] = surf.shade;
  for (let y = y0, q = 0; y < y1; y++)
    for (let x = x0; x < x1; x++, q += 4) {
      const i = y * W + x,
        a = A[i],
        from = x >= sx && y >= sy ? i - sy * W - sx : i,
        shadow = clamp(H[from] * A[from]) * 0.42;
      if (a < 0.004) {
        if (shadow > 0.01) {
          o[q] = s0;
          o[q + 1] = s1;
          o[q + 2] = s2;
          o[q + 3] = shadow * 255;
        }
        continue;
      }
      const nx = (H[i - 1] - H[i + 1]) * k,
        ny = (H[i - W] - H[i + W]) * k,
        l = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const lit = (-0.48 * nx - 0.56 * ny + 0.675) * l,
        glint = (-0.262 * nx - 0.306 * ny + 0.915) * l;
      const g = glint > 0 ? glint ** 34 : 0,
        shine = Math.max(0, g - 0.2) * BRUSH.shine * 150 * clamp(H[i] * 1.6),
        b = 0.42 + 0.86 * Math.max(0, lit);
      const over = a + shadow * (1 - a),
        m = a / over;
      o[q] = (P[i * 3] * b + shine) * m + s0 * (1 - m);
      o[q + 1] = (P[i * 3 + 1] * b + shine) * m + s1 * (1 - m);
      o[q + 2] = (P[i * 3 + 2] * b + shine) * m + s2 * (1 - m);
      o[q + 3] = over * 255;
    }
  cx.putImageData(img, x0, y0);
}

/* read the noise at any point, not just whole numbers */
function smooth(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let e = x - i,
    f = y - j;
  e = e * e * (3 - 2 * e);
  f = f * f * (3 - 2 * f);
  const n = (a, b) => noise[(b & 255) * N + (a & 255)];
  return (
    (n(i, j) * (1 - e) + n(i + 1, j) * e) * (1 - f) +
    (n(i, j + 1) * (1 - e) + n(i + 1, j + 1) * e) * f
  );
}
/* bristles wander as the brush travels, so grooves swell, fade and split */
function bristles(s) {
  const t = s.len / D,
    sway = (smooth(t / 70, s.seed + 40) - 0.5) * 5;
  for (let i = 0; i <= B; i++) {
    const u = i + sway;
    s.hair[i] =
      0.42 * smooth(u / 7 + 11, s.seed + t / 60) +
      0.36 * smooth(u / 2.6 + 70, s.seed + 20 + t / 34) +
      0.22 * (s.fine[i] * 0.5 + 0.5 * smooth(u / 1.1 + 150, s.seed + 50 + t / 22));
  }
  s.wide = 0.9 + 0.2 * smooth(t / 45, s.seed + 60);
  s.fat = 0.7 + 0.6 * smooth(t / 38, s.seed + 70);
}

/* a stroke: 64 bristles, each with its own height, paint and colour */
const B = 64;
function newStroke(x, y) {
  const rgb = [1, 3, 5].map((i) => parseInt(colour.c.slice(i, i + 2), 16)),
    row = (Math.random() * N) | 0;
  const s = {
    x,
    y,
    px: x,
    py: y,
    mx: x,
    my: y,
    len: 0,
    ink, // paint on the brush when this stroke began
    dir: null,
    half: BRUSH.width * (small() ? 0.62 : 1) * D,
    seed: row,
    hair: new Float32Array(B + 1),
    fine: new Float32Array(B + 1),
    wide: 1,
    fat: 1,
    end: 0,
    rag: new Float32Array(B + 1),
    col: new Float32Array((B + 1) * 3),
    base: null, // the colour each bristle was loaded with
  };
  for (let i = 0; i <= B; i++) {
    const t = (Math.random() - 0.5) * 0.12;
    s.rag[i] = smooth(i / 9, row + 90) * 0.75 + smooth(i / 2, row + 91) * 0.35 - 0.55;
    s.fine[i] = Math.random();
    for (let c = 0; c < 3; c++)
      s.col[i * 3 + c] = Math.max(3, t > 0 ? rgb[c] + (255 - rgb[c]) * t : rgb[c] * (1 + t));
  }
  s.base = s.col.slice();
  return s;
}

/* paint left on the brush partway through a stroke */
const left = (s) => Math.max(0, s.ink - s.len / (BRUSH.runsDryAfter * D));

/* press the flat brush down once at x, y */
function dab(s, x, y) {
  bristles(s);
  const R = s.half * s.wide,
    T = Math.max(2.2, R * 0.2),
    c = Math.cos(s.dir),
    n = Math.sin(s.dir),
    reach = Math.ceil(R + T * 2);
  const load = left(s),
    blob = 0.5 * Math.exp(-s.len / (10 * D)) + s.end;
  const x0 = Math.max(1, Math.floor(x - reach)),
    x1 = Math.min(W - 2, Math.ceil(x + reach)),
    y0 = Math.max(1, Math.floor(y - reach)),
    y1 = Math.min(HH - 2, Math.ceil(y + reach));
  for (let py = y0; py <= y1; py++)
    for (let px = x0; px <= x1; px++) {
      const dx = px - x,
        dy = py - y,
        v = (-dx * n + dy * c) / R;
      if (v <= -1 || v >= 1) continue;
      const f = (v + 1) * 0.5 * B,
        j = f | 0,
        e = f - j,
        u = Math.abs(dx * c + dy * n + (s.rag[j] * (1 - e) + s.rag[j + 1] * e) * T * 2.4) / T;
      if (u >= 1) continue;
      const hair = s.hair[j] * (1 - e) + s.hair[j + 1] * e;
      const foot = clamp((1 - Math.abs(v)) * R * 0.75) * clamp((1 - u) * 2.5);
      if (foot <= 0) continue;
      /* dry-brush grain: random on the mat, the weave of the cotton on a canvas */
      const grain =
        load > (surf.weave ? 0.9 : 0.75)
          ? 0.5
          : surf.weave
            ? smooth(px / D / 1.7, py / D / 1.7) * 0.4 +
              (0.5 + 0.5 * Math.sin((px * 1.571) / D) * Math.sin((py * 1.571) / D)) * 0.6
            : smooth(px / D / 1.7, py / D / 1.7);
      const i = py * W + px,
        had = A[i];
      // the last of the paint fades out to nothing
      const wet =
        clamp((load * 1.75 + hair * 1.5 + grain * 0.45 - 1.02) * 3) * clamp(load * 6) * foot;
      // a brush dragged through wet paint pushes it around and mixes it, even once it is dry
      const smear = had > 0.05 ? foot * had * (0.22 + 0.3 * hair) : 0;
      if (wet <= 0 && smear < 0.01) continue;
      if (wet > 0) {
        const rim = Math.exp(-(((Math.abs(v) - 0.9) / 0.075) ** 2));
        const h =
          BRUSH.thickness *
            (0.12 +
              (0.45 + 0.55 * load) * s.fat * (1.05 * hair + rim * 0.4 * (0.3 + hair)) +
              blob * (0.4 + hair)) +
          Math.min(0.5, H[i]) * 0.22;
        H[i] += (h - H[i]) * wet * 0.55;
        A[i] = had + (1 - had) * wet;
      } else H[i] *= 1 - smear * 0.03; // smudging softens the ridges
      // new paint mixes with what is under it instead of covering it,
      // and the brush picks up some of that colour and carries it along
      const mix = had < 0.02 ? 1 : Math.max(had > 0.3 ? 0.4 * wet : wet, smear * 0.4),
        odd = (px + py) & 1, // pick up and top up on every other pixel, at twice the rate
        take = odd && had > 0.02 ? 0.008 + smear * 0.06 : 0,
        feed = odd ? 0.008 * load : 0; // paint in the brush keeps topping the bristles up
      for (let k = 0, q = i * 3, c = j * 3 + k; k < 3; k++, c++) {
        const mine = s.col[c],
          there = Math.max(3, P[q + k]);
        P[q + k] = had < 0.02 ? mine : blend(there, mine, mix);
        if (take || feed) s.col[c] = blend(blend(mine, there, take), s.base[c], feed);
      }
    }
  touch(x0, y0, x1, y1);
}

/* follow a smooth curve through the points the pointer gives us */
function moveTo(s, x, y) {
  const ex = (s.px + x) / 2,
    ey = (s.py + y) / 2,
    L = Math.hypot(s.px - s.mx, s.py - s.my) + Math.hypot(ex - s.px, ey - s.py);
  if (L < 1) return;
  const steps = Math.ceil(L / (0.8 * D));
  let lx = s.mx,
    ly = s.my;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      r = 1 - t,
      qx = r * r * s.mx + 2 * r * t * s.px + t * t * ex,
      qy = r * r * s.my + 2 * r * t * s.py + t * t * ey,
      d = Math.hypot(qx - lx, qy - ly);
    if (d > 0.01) {
      const a = Math.atan2(qy - ly, qx - lx);
      s.dir ??= a;
      const turn = Math.atan2(Math.sin(2 * (a - s.dir)), Math.cos(2 * (a - s.dir))) / 2;
      s.dir += turn * Math.min(1, d / (s.half * 0.45));
    }
    s.len += d;
    dab(s, qx, qy);
    lx = qx;
    ly = qy;
  }
  s.mx = ex;
  s.my = ey;
  s.px = x;
  s.py = y;
}
const at = (e) => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) * D, (e.clientY - r.top) * D];
};
const onBoth = (n, f) => Object.values(surfaces).forEach((x) => x.cv.addEventListener(n, f));
onBoth("pointerdown", (e) => {
  if (!colour || e.button) return;
  e.preventDefault();
  if (e.currentTarget !== cv) return;
  if (ink <= 0 && !toldDry) {
    toldDry = true;
    say("Out of paint: the brush now blends what is there. Pick a colour for more", bar);
  }
  sizeCanvas();
  follow(e);
  cv.setPointerCapture(e.pointerId);
  stroke = newStroke(...at(e));
  painted = true;
  showBar();
});
onBoth("pointermove", (e) => {
  if (!stroke) return;
  const all = e.getCoalescedEvents?.() ?? [];
  for (const p of all.length ? all : [e]) moveTo(stroke, ...at(p));
  const was = inkState();
  ink = left(stroke);
  if (inkState() !== was) showBar();
  else bar.style.setProperty("--left", ink);
});
for (const n of ["pointerup", "pointercancel"])
  onBoth(n, () => {
    if (stroke && n === "pointerup") {
      const s = stroke;
      if (s.len < 1) {
        s.dir = 0.6;
        for (let i = -9; i <= 9; i++) dab(s, s.x + i * D, s.y + i * 0.5 * D);
        s.ink -= 0.007; // a dab uses a little paint too
      } else {
        (moveTo(s, s.px + (s.px - s.mx) * 0.5, s.py + (s.py - s.my) * 0.5),
          (s.end = 0.35),
          dab(s, s.mx, s.my),
          dab(s, s.mx, s.my));
      }
      ink = left(s);
      showBar();
    }
    stroke = null;
  });
