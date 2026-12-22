/* the desk: objects stay still, but any of them can be picked up, and some do something when clicked */
const desk = document.getElementById("desk"),
  fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const small = () => matchMedia("(max-width:820px)").matches;
$(".item", desk).forEach((el) => {
  let from = null,
    moved = false;
  el.pos = [0, 0];
  el.move = (x, y) => {
    el.pos = [x, y];
    el.style.setProperty("--dx", x + "px");
    el.style.setProperty("--dy", y + "px");
  };
  el.addEventListener("pointerdown", (e) => {
    moved = false;
    if (!fine || e.button || el.classList.contains("open")) return;
    if (e.target === el || e.target.tagName !== "BUTTON") e.preventDefault();
    from = [e.clientX - el.pos[0], e.clientY - el.pos[1], e.clientX, e.clientY];
  });
  el.addEventListener("pointermove", (e) => {
    if (!from) return;
    if (!moved) {
      if (Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 5) return;
      moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("held");
      tip.classList.remove("on");
    }
    el.move(e.clientX - from[0], e.clientY - from[1]);
  });
  const drop = () => {
    if (moved && el.dataset.act === "gear") {
      el.dropped = true;
      mesh(el);
    }
    from = null;
    el.classList.remove("held");
  };
  el.addEventListener("pointerup", drop);
  el.addEventListener("pointercancel", drop);
  el.addEventListener(
    "click",
    (e) => {
      if (moved) {
        moved = false;
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      acts[el.dataset.act]?.(el);
    },
    true,
  );
  el.addEventListener("keydown", (e) => {
    if (e.target === el && el.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      acts[el.dataset.act]?.(el);
    }
  });
  if (el.dataset.tip) {
    el.addEventListener(
      "pointerenter",
      () => fine && !el.classList.contains("open") && say(el.dataset.tip, el, 1800),
    );
    el.addEventListener("focus", () => el.matches(":focus-visible") && say(el.dataset.tip, el));
  }
});
const horns = [0, 90, -45, 45];
let horn = 0,
  ledT = [];
const acts = {
  servo(el) {
    horn = (horn + 1) % horns.length;
    el.querySelector(".horn .sprite").style.rotate = horns[horn] + "deg";
  },
  board(el) {
    /* H I in Morse code */
    ledT.forEach(clearTimeout);
    ledT = [];
    const led = el.querySelector(".led");
    let t = 0;
    led.style.opacity = 0;
    for (const letter of ["....", ".."]) {
      for (const _ of letter) {
        ledT.push(
          setTimeout(() => (led.style.opacity = 1), t),
          setTimeout(() => (led.style.opacity = 0), t + 200),
        );
        t += 400;
      }
      t += 500;
    }
    say("That is Morse code for HI", el, t + 1500);
  },
  photo(el) {
    el.classList.toggle("open");
    tip.classList.remove("on");
    el.setAttribute(
      "aria-label",
      el.classList.contains("open")
        ? document.querySelector(".photo .back").textContent.trim()
        : "Flip the photo to read about me",
    );
  },
  gear(el) {
    spin(el);
  },
  brush() {
    hold($(".pans button")[1]);
  },
};

/* gears: teeth line up when two gears touch, and turning one turns the rest */
const gears = $(".gear", desk);
gears.forEach((g) => {
  g.a = 0;
  g.n = +g.dataset.n;
  g.f = +g.dataset.f;
});
const mid = (g) => {
  const r = g.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: g.offsetWidth * g.f };
};
const turn = (g, a) => {
  g.a = a;
  g.firstElementChild.style.rotate = a + "deg";
};
function place(b, a, deg) {
  /* put gear b against gear a, in direction deg, with teeth between teeth */
  const A = mid(a),
    B = mid(b),
    t = (deg * Math.PI) / 180,
    d = A.r + B.r;
  b.move(b.pos[0] + A.x + Math.cos(t) * d - B.x, b.pos[1] + A.y + Math.sin(t) * d - B.y);
  turn(b, deg + 180 - (360 / b.n) * (0.5 - ((deg - a.a) * a.n) / 360));
}
function mesh(b) {
  let best = null,
    gap = 0.3;
  for (const a of gears) {
    if (a === b) continue;
    const A = mid(a),
      B = mid(b),
      g = Math.abs(Math.hypot(A.x - B.x, A.y - B.y) / (A.r + B.r) - 1);
    if (g < gap) {
      gap = g;
      best = a;
    }
  }
  if (best) {
    const A = mid(best),
      B = mid(b);
    place(b, best, (Math.atan2(B.y - A.y, B.x - A.x) * 180) / Math.PI);
  }
}
const touching = (a, b) => {
  const A = mid(a),
    B = mid(b);
  return Math.abs(Math.hypot(A.x - B.x, A.y - B.y) / (A.r + B.r) - 1) < 0.02;
};
let spinning = 0;
function spin(first) {
  if (spinning) return;
  const set = new Map([[first, 1]]),
    todo = [first];
  while (todo.length) {
    const a = todo.pop();
    for (const b of gears)
      if (!set.has(b) && touching(a, b)) {
        set.set(b, (-set.get(a) * a.n) / b.n);
        todo.push(b);
      }
  }
  const from = new Map([...set.keys()].map((g) => [g, g.a])),
    T = 3600,
    total = (200 * 28) / first.n;
  let t0;
  if (set.size === 1) say("Drag me next to another gear", first);
  const step = (t) => {
    t0 ??= t;
    const k = Math.min(1, (t - t0) / T),
      e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    for (const [g, ratio] of set) turn(g, from.get(g) + total * ratio * e);
    spinning = k < 1 ? requestAnimationFrame(step) : 0;
  };
  spinning = requestAnimationFrame(step);
}
function setGears() {
  if (!desk.offsetParent || gears.some((g) => g.dropped)) return;
  const [b, m, s] = gears;
  b.move(0, 0);
  place(m, b, small() ? 12 : 142);
  place(s, m, small() ? -30 : 205);
}
