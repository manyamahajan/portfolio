/* ============================================================
   Hidden powers of the GO BEYOND! note.
   Set one off by typing PLUS ULTRA on the opening page, or by
   clicking the note 10 times quickly. Which power you get depends
   on the note's current look:
     All Might  a shockwave throws everything on the desk up
     Deku       green lightning crackles and follows the cursor
     Bakugo     click anywhere for explosions
     Shoto      frost on the left half, flames on the right
   ============================================================ */
(() => {
  const note = document.getElementById("beyond"),
    desk = document.getElementById("desk");
  if (!note || !desk) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    rand = (a, b) => a + Math.random() * (b - a),
    pick = (list) => list[(Math.random() * list.length) | 0];

  /* one full-screen layer to draw the effects on */
  const fx = document.createElement("canvas");
  fx.className = "fx";
  fx.setAttribute("aria-hidden", "true");
  document.body.append(fx);
  const g = fx.getContext("2d");
  let W = 0,
    H = 0;
  function size() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    fx.width = W * d;
    fx.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  const names = {
    allmight: "Shockwave",
    deku: "Lightning",
    bakugo: "Explosions",
    shoto: "Ice and fire",
  };
  let busy = false,
    pointer = null;

  function fire() {
    if (busy || !note.offsetParent) return;
    busy = true;
    const look = note.dataset.theme in names ? note.dataset.theme : "allmight";
    size();
    fx.classList.add("on");
    note.classList.add("charged");
    found(look);
    ({ allmight: shockwave, deku: lightning, bakugo: explosions, shoto: iceAndFire })[look]();
  }
  function done() {
    g.clearRect(0, 0, W, H);
    fx.classList.remove("on", "live");
    note.classList.remove("charged");
    busy = false;
  }

  /* remember which powers this visitor has found */
  function found(look) {
    let seen = [];
    try {
      seen = JSON.parse(localStorage.getItem("powers") || "[]");
    } catch {}
    if (!seen.includes(look)) seen.push(look);
    try {
      localStorage.setItem("powers", JSON.stringify(seen));
    } catch {}
    const n = seen.length;
    say(
      n === 4
        ? `${names[look]}! You have found all four powers. PLUS ULTRA!`
        : `Power found: ${names[look]} (${n} of 4). Change the note's colour to find the others.`,
      note,
      look === "bakugo" ? 6500 : 4200,
    );
  }

  /* run a drawing loop for ms milliseconds, then clean up */
  function loop(ms, draw, after) {
    const t0 = performance.now();
    const step = (now) => {
      const t = now - t0;
      g.clearRect(0, 0, W, H);
      draw(t, Math.min(1, t / ms));
      if (t < ms) requestAnimationFrame(step);
      else {
        after?.();
        done();
      }
    };
    requestAnimationFrame(step);
  }

  /* the whole desk jolts (moves by top/left so nothing fixed inside it shifts) */
  function shake(ms = 260, px = 9) {
    if (calm) return;
    desk.animate(
      Array.from({ length: 7 }, (_, i) =>
        i === 6
          ? { top: "0px", left: "0px" }
          : { top: rand(-px, px) + "px", left: rand(-px, px) + "px" },
      ),
      { duration: ms, easing: "linear" },
    );
  }

  const centreOf = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  /* ---------- All Might: shockwave ---------- */
  function shockwave() {
    const [cx, cy] = centreOf(note),
      things = [...desk.querySelectorAll(".item, .centre .note, .stickers a, .beyond")];
    shake(220, 6);
    things.forEach((el) => {
      const [x, y] = centreOf(el),
        far = Math.hypot(x - cx, y - cy);
      el.style.setProperty("--jump", (calm ? 14 : rand(70, 150)) + "px");
      // jump from wherever it sits now, including where a visitor dragged it
      const [jx = "0px", jy = "0px"] = (getComputedStyle(el).translate.replace("none", "") || "0px").split(" ");
      el.style.setProperty("--jx", jx);
      el.style.setProperty("--jy", jy);
      el.style.animationDelay = Math.min(450, far * 0.35) + "ms";
      el.classList.remove("jumping");
      void el.offsetWidth;
      el.classList.add("jumping");
    });
    // everything lands at about the same time: thud
    setTimeout(() => shake(300, 10), 950);
    setTimeout(() => things.forEach((el) => el.classList.remove("jumping")), 1600);
    const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    loop(1300, (t) => {
      for (const [lag, width] of [
        [0, 18],
        [140, 8],
      ]) {
        const k = Math.max(0, (t - lag) / 900);
        if (k <= 0 || k >= 1) continue;
        const r = reach * (1 - (1 - k) ** 3);
        g.strokeStyle = `rgba(255, 236, 140, ${0.75 * (1 - k)})`;
        g.lineWidth = width * (1 - k * 0.6);
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = `rgba(255, 255, 255, ${0.6 * (1 - k)})`;
        g.lineWidth = 2;
        g.stroke();
      }
      if (t < 160) {
        g.fillStyle = `rgba(255, 245, 200, ${0.35 * (1 - t / 160)})`;
        g.fillRect(0, 0, W, H);
      }
    });
  }

  /* ---------- Deku: green lightning ---------- */
  function bolt(x1, y1, x2, y2, rough) {
    let pts = [
      [x1, y1],
      [x2, y2],
    ];
    for (let r = rough; r > 2; r /= 2) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1],
          [bx, by] = pts[i];
        next.push([(ax + bx) / 2 + rand(-r, r), (ay + by) / 2 + rand(-r, r)], pts[i]);
      }
      pts = next;
    }
    return pts;
  }
  function drawBolt(pts, a) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineJoin = "round";
    g.shadowColor = "#3dff9a";
    g.shadowBlur = 18;
    g.strokeStyle = `rgba(61, 255, 154, ${0.55 * a})`;
    g.lineWidth = 6;
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = `rgba(235, 255, 240, ${a})`;
    g.lineWidth = 1.8;
    g.stroke();
  }
  function lightning() {
    let bolts = [],
      last = 0;
    loop(
      5200,
      (t, k) => {
        const [px, py] = pointer || centreOf(note),
          fade = k > 0.85 ? (1 - k) / 0.15 : 1;
        if (t - last > 55) {
          last = t;
          bolts = bolts.filter((b) => t - b.t < 160);
          // around the cursor
          for (let i = 0; i < 4; i++) {
            const a = rand(0, Math.PI * 2),
              len = rand(70, 180);
            bolts.push({ t, p: bolt(px, py, px + Math.cos(a) * len, py + Math.sin(a) * len, len / 3) });
          }
          // across the mat now and then
          if (Math.random() < 0.55) {
            const x = rand(0, W);
            bolts.push({ t, p: bolt(x, rand(0, H * 0.3), x + rand(-200, 200), rand(H * 0.5, H), 90) });
          }
        }
        // a green glow around the cursor
        const glow = g.createRadialGradient(px, py, 0, px, py, 130);
        glow.addColorStop(0, `rgba(61, 255, 154, ${0.28 * fade})`);
        glow.addColorStop(1, "rgba(61, 255, 154, 0)");
        g.fillStyle = glow;
        g.fillRect(px - 130, py - 130, 260, 260);
        for (const b of bolts) drawBolt(b.p, fade * (1 - (t - b.t) / 160));
      },
    );
  }

  /* ---------- Bakugo: click for explosions ---------- */
  function explosions() {
    let bits = [],
      flashes = [];
    const boom = (x, y) => {
      flashes.push({ x, y, t: performance.now() });
      for (let i = 0; i < 46; i++) {
        const a = rand(0, Math.PI * 2),
          v = rand(2, 12);
        bits.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          r: rand(4, 12),
          life: 1,
          decay: rand(0.018, 0.04),
          c: pick(["255,246,190", "255,190,60", "255,120,30", "230,60,20"]),
        });
      }
      for (let i = 0; i < 14; i++)
        bits.push({
          x: x + rand(-14, 14),
          y: y + rand(-14, 14),
          vx: rand(-1.2, 1.2),
          vy: rand(-2.6, -0.6),
          r: rand(8, 18),
          life: 1,
          decay: rand(0.008, 0.016),
          smoke: true,
        });
      shake(240, 8);
    };
    const tap = (e) => {
      e.preventDefault();
      boom(e.clientX, e.clientY);
    };
    fx.classList.add("live");
    fx.addEventListener("pointerdown", tap);
    boom(...centreOf(note));
    loop(
      7000,
      (t, k) => {
        const now = performance.now();
        for (const f of flashes) {
          const a = 1 - (now - f.t) / 220;
          if (a <= 0) continue;
          const glow = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 120);
          glow.addColorStop(0, `rgba(255, 250, 220, ${a})`);
          glow.addColorStop(1, "rgba(255, 160, 40, 0)");
          g.fillStyle = glow;
          g.fillRect(f.x - 120, f.y - 120, 240, 240);
        }
        flashes = flashes.filter((f) => now - f.t < 220);
        for (const b of bits) {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.93;
          b.vy = b.vy * 0.93 + (b.smoke ? -0.02 : 0.05);
          b.life -= b.decay;
          if (b.smoke) {
            b.r += 0.35;
            g.fillStyle = `rgba(70, 64, 60, ${0.3 * b.life})`;
          } else {
            g.globalCompositeOperation = "lighter";
            g.fillStyle = `rgba(${b.c}, ${b.life})`;
          }
          g.beginPath();
          g.arc(b.x, b.y, b.smoke ? b.r : b.r * (0.4 + b.life * 0.6), 0, Math.PI * 2);
          g.fill();
          g.globalCompositeOperation = "source-over";
        }
        bits = bits.filter((b) => b.life > 0);
        // when the time is nearly up, stop taking clicks
        if (k > 0.9) fx.classList.remove("live");
      },
      () => fx.removeEventListener("pointerdown", tap),
    );
  }

  /* ---------- Shoto: ice on the left, fire on the right ---------- */
  function iceAndFire() {
    const half = W / 2,
      grow = 1500, // ms for the frost to reach the middle
      speed = half / grow,
      lines = [];
    // frost: branching crystals growing in from the left edge
    function branch(x, y, a, len, t, depth) {
      if (lines.length > 2500) return;
      for (let s = 0; s < 6 && x < half && y > -40 && y < H + 40; s++) {
        const nx = x + Math.cos(a) * len,
          ny = y + Math.sin(a) * len;
        lines.push([x, y, nx, ny, t, t + len / speed, depth]);
        t += len / speed;
        if (depth < 3 && Math.random() < 0.55) branch(nx, ny, a + pick([-1, 1]) * rand(0.9, 1.2), len * 0.6, t, depth + 1);
        x = nx;
        y = ny;
        a += rand(-0.25, 0.25);
        if (!depth) a = Math.max(-0.7, Math.min(0.7, a)); // main stems keep heading right
      }
      if (depth === 0 && x < half && y > -40 && y < H + 40) branch(x, y, a, len, t, 0);
    }
    for (let i = 0; i < Math.max(8, H / 55); i++) branch(0, rand(0, H), rand(-0.5, 0.5), rand(26, 44), rand(0, 300), 0);
    let flames = [];
    const ms = 6500;
    loop(ms, (t, k) => {
      const fade = k > 0.85 ? (1 - k) / 0.15 : 1,
        reach = Math.min(1, t / grow);
      // icy wash over the left half
      const ice = g.createLinearGradient(0, 0, half, 0);
      ice.addColorStop(0, `rgba(225, 242, 255, ${0.55 * fade})`);
      ice.addColorStop(Math.max(0.01, reach * 0.95), `rgba(190, 225, 255, ${0.3 * fade})`);
      ice.addColorStop(Math.min(1, reach * 0.95 + 0.05), "rgba(190, 225, 255, 0)");
      g.fillStyle = ice;
      g.fillRect(0, 0, half, H);
      g.lineCap = "round";
      for (const [x1, y1, x2, y2, s, e, d] of lines) {
        if (t < s) continue;
        const p = Math.min(1, (t - s) / (e - s));
        g.strokeStyle = `rgba(255, 255, 255, ${(0.9 - d * 0.18) * fade})`;
        g.lineWidth = 2.4 - d * 0.5;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
        g.stroke();
      }
      // warm glow and flames rising up the right half
      const heat = g.createLinearGradient(0, H, 0, H * 0.35);
      heat.addColorStop(0, `rgba(255, 110, 30, ${0.38 * fade * Math.min(1, t / 600)})`);
      heat.addColorStop(1, "rgba(255, 110, 30, 0)");
      g.fillStyle = heat;
      g.fillRect(half, 0, W - half, H);
      if (k < 0.85)
        for (let i = 0; i < (calm ? 3 : 9); i++)
          flames.push({
            x: rand(half + 10, W - 10),
            y: H + 10,
            vy: rand(-7, -3),
            r: rand(18, 42),
            life: 1,
            decay: rand(0.008, 0.016),
            wob: rand(0, 6),
          });
      g.globalCompositeOperation = "lighter";
      for (const f of flames) {
        f.y += f.vy;
        f.life -= f.decay;
        if (f.life <= 0) continue;
        const x = f.x + Math.sin(t / 120 + f.wob) * 6,
          r = f.r * f.life,
          c = f.life > 0.6 ? "255, 214, 90" : f.life > 0.3 ? "255, 120, 30" : "200, 40, 20";
        const glow = g.createRadialGradient(x, f.y, 0, x, f.y, r);
        glow.addColorStop(0, `rgba(${c}, ${0.55 * f.life})`);
        glow.addColorStop(1, `rgba(${c}, 0)`);
        g.fillStyle = glow;
        g.fillRect(x - r, f.y - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = "source-over";
      flames = flames.filter((f) => f.life > 0 && f.x > half);
    });
  }

  /* ---------- ways to set it off ---------- */
  addEventListener("pointermove", (e) => (pointer = [e.clientX, e.clientY]), { passive: true });
  addEventListener("pointerdown", (e) => (pointer = [e.clientX, e.clientY]), { passive: true });
  addEventListener("resize", () => busy && size());

  let typed = "";
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, [contenteditable]")) return;
    if (!/^[a-z]$/i.test(e.key)) return;
    typed = (typed + e.key.toUpperCase()).slice(-9);
    if (typed === "PLUSULTRA") {
      typed = "";
      fire();
    }
  });

  // 10 clicks in a row, each less than a second after the last
  let taps = 0,
    lastTap = 0;
  note.addEventListener("click", () => {
    const now = performance.now();
    taps = now - lastTap < 1000 ? taps + 1 : 1;
    lastTap = now;
    if (taps >= 10) {
      taps = 0;
      fire();
    }
  });
})();
