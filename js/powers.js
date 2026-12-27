/* ============================================================
   The four enamel pins next to the GO BEYOND! note.
   Click a pin to set off its power over the whole screen:
     All Might  UNITED STATES OF SMASH: the page shakes, everything jumps
     Deku       green lightning everywhere, following the cursor
     Bakugo     explosions across the screen, then click for more
     Shoto      ice over the left half, fire up the right
   ============================================================ */
(() => {
  const desk = document.getElementById("desk"),
    pins = document.querySelectorAll(".pin[data-power]");
  if (!desk || !pins.length) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    rand = (a, b) => a + Math.random() * (b - a),
    pick = (list) => list[(Math.random() * list.length) | 0],
    TAU = Math.PI * 2;

  /* a full-screen layer to draw on, and one for the name of the move */
  const fx = document.createElement("canvas");
  fx.className = "fx";
  fx.setAttribute("aria-hidden", "true");
  const title = document.createElement("div");
  title.className = "fx-title";
  title.hidden = true;
  title.setAttribute("aria-live", "polite");
  title.innerHTML = "<span></span>";
  document.body.append(fx, title);
  const g = fx.getContext("2d");
  let W = 0,
    H = 0,
    busy = false,
    pointer = null,
    from = null; // the pin that was clicked

  function size() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    fx.width = W * d;
    fx.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  const centreOf = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  function shout(text, colour, edge, ms, split = false) {
    const s = title.firstChild;
    s.innerHTML = text;
    title.classList.toggle("split", split);
    title.style.setProperty("--c", colour);
    title.style.setProperty("--edge", edge);
    title.style.setProperty("--t", ms + "ms");
    title.hidden = false;
    s.style.animation = "none";
    void s.offsetWidth;
    s.style.animation = "";
  }

  /* shake the whole opening page; it moves by top/left so nothing fixed inside it jumps */
  function shake(ms, px) {
    if (calm) return;
    const n = Math.max(6, Math.round(ms / 40));
    desk.animate(
      Array.from({ length: n + 1 }, (_, i) => {
        const k = i === n ? 0 : px * (1 - i / n);
        return { top: rand(-k, k) + "px", left: rand(-k, k) + "px" };
      }),
      { duration: ms, easing: "linear" },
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
        g.clearRect(0, 0, W, H);
        fx.classList.remove("on", "live");
        title.hidden = true;
        from.classList.remove("charged");
        busy = false;
      }
    };
    requestAnimationFrame(step);
  }
  const fadeOut = (k, from = 0.85) => (k > from ? (1 - k) / (1 - from) : 1);

  /* ---------- All Might: UNITED STATES OF SMASH ---------- */
  function smash() {
    const [cx, cy] = [W / 2, H / 2],
      [ox, oy] = centreOf(from),
      hit = 800, // ms of wind-up before the punch lands
      things = [...desk.querySelectorAll(".item, .centre .note, .stickers a, .beyond, .pin")],
      dust = [],
      reach = Math.hypot(W, H);
    shake(hit, 3); // the wind-up rumble
    setTimeout(() => {
      shout("UNITED STATES<br />OF SMASH!", "#ffd23f", "#1b2f6b", 2700);
      shake(1700, 30);
      things.forEach((el) => {
        const [x, y] = centreOf(el),
          [jx = "0px", jy = "0px"] = (getComputedStyle(el).translate.replace("none", "") || "0px").split(" ");
        el.style.setProperty("--jx", jx);
        el.style.setProperty("--jy", jy);
        el.style.setProperty("--jump", (calm ? 16 : rand(160, 320)) + "px");
        el.style.animationDelay = Math.min(300, Math.hypot(x - ox, y - oy) * 0.18) + "ms";
        el.classList.remove("jumping");
        void el.offsetWidth;
        el.classList.add("jumping");
      });
      setTimeout(() => shake(500, 14), 950); // everything lands: thud
      setTimeout(() => things.forEach((el) => el.classList.remove("jumping")), 1500);
      for (let i = 0; i < (calm ? 40 : 160); i++) {
        const a = rand(0, TAU),
          v = rand(4, 26);
        dust.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(4, 16), life: 1, d: rand(0.008, 0.02) });
      }
    }, hit);
    loop(3600, (t) => {
      if (t < hit) {
        // wind-up: speed lines rushing in to the centre
        const k = t / hit;
        g.fillStyle = `rgba(4, 14, 32, ${0.35 * k})`;
        g.fillRect(0, 0, W, H);
        g.fillStyle = `rgba(255, 255, 255, ${0.55 * k})`;
        for (let i = 0; i < 70; i++) {
          const a = rand(0, TAU),
            r0 = rand(0.25, 0.55) * reach * (1 - k * 0.5),
            w = rand(0.004, 0.014);
          g.beginPath();
          g.moveTo(cx + Math.cos(a - w) * reach, cy + Math.sin(a - w) * reach);
          g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          g.lineTo(cx + Math.cos(a + w) * reach, cy + Math.sin(a + w) * reach);
          g.fill();
        }
        return;
      }
      const s = t - hit;
      // white flash
      if (s < 420) {
        g.fillStyle = `rgba(255, 252, 235, ${1 - s / 420})`;
        g.fillRect(0, 0, W, H);
      }
      // rings of air blasting out across the whole screen
      for (const [lag, width, colour] of [
        [0, 60, "255, 226, 110"],
        [120, 30, "255, 255, 255"],
        [260, 44, "120, 170, 255"],
        [420, 18, "255, 80, 70"],
      ]) {
        const k = (s - lag) / 1300;
        if (k <= 0 || k >= 1) continue;
        g.strokeStyle = `rgba(${colour}, ${0.85 * (1 - k)})`;
        g.lineWidth = width * (1 - k * 0.5);
        g.beginPath();
        g.arc(ox, oy, reach * (1 - (1 - k) ** 3), 0, TAU);
        g.stroke();
      }
      // wind streaks
      if (s < 1600) {
        g.strokeStyle = `rgba(255, 255, 255, ${0.5 * (1 - s / 1600)})`;
        g.lineWidth = 2;
        for (let i = 0; i < 24; i++) {
          const y = rand(0, H),
            x = rand(-200, W);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + rand(120, 320), y);
          g.stroke();
        }
      }
      for (const p of dust) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.12;
        p.life -= p.d;
        if (p.life <= 0) continue;
        g.fillStyle = `rgba(235, 220, 190, ${0.7 * p.life})`;
        g.beginPath();
        g.arc(p.x, p.y, p.r * (1.6 - p.life * 0.6), 0, TAU);
        g.fill();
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
  function drawBolt(pts, a, wide) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineJoin = "round";
    g.shadowColor = "#3dff9a";
    g.shadowBlur = 26;
    g.strokeStyle = `rgba(61, 255, 154, ${0.6 * a})`;
    g.lineWidth = wide;
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = `rgba(240, 255, 245, ${a})`;
    g.lineWidth = wide / 3.5;
    g.stroke();
  }
  function lightning() {
    let bolts = [],
      sparks = [],
      last = 0;
    const edge = () => {
      const side = (Math.random() * 4) | 0;
      return side === 0 ? [rand(0, W), -20] : side === 1 ? [W + 20, rand(0, H)] : side === 2 ? [rand(0, W), H + 20] : [-20, rand(0, H)];
    };
    shout("FULL COWL!", "#3dff9a", "#0f241a", 2600);
    shake(400, 8);
    loop(6000, (t, k) => {
      const [px, py] = pointer || centreOf(from),
        fade = fadeOut(k);
      // green glow at the edges of the screen, pulsing
      const pulse = 0.25 + 0.12 * Math.sin(t / 90);
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2);
      v.addColorStop(0, "rgba(61, 255, 154, 0)");
      v.addColorStop(1, `rgba(61, 255, 154, ${pulse * fade})`);
      g.fillStyle = v;
      g.fillRect(0, 0, W, H);
      if (t - last > 60) {
        last = t;
        bolts = bolts.filter((b) => t - b.t < 180);
        // big bolts across the whole screen
        for (let i = 0; i < (calm ? 1 : 3); i++) {
          const [x1, y1] = edge(),
            [x2, y2] = Math.random() < 0.5 ? edge() : [px, py];
          bolts.push({ t, w: 11, p: bolt(x1, y1, x2, y2, Math.hypot(x2 - x1, y2 - y1) / 5) });
        }
        // crackling around the cursor
        for (let i = 0; i < 5; i++) {
          const a = rand(0, TAU),
            len = rand(80, 220);
          bolts.push({ t, w: 7, p: bolt(px, py, px + Math.cos(a) * len, py + Math.sin(a) * len, len / 3) });
        }
        for (let i = 0; i < 6; i++) sparks.push({ x: px, y: py, vx: rand(-9, 9), vy: rand(-9, 9), life: 1 });
        // a flash now and then
        if (Math.random() < 0.08 && k < 0.8) bolts.push({ t, flash: true });
      }
      const glow = g.createRadialGradient(px, py, 0, px, py, 220);
      glow.addColorStop(0, `rgba(61, 255, 154, ${0.35 * fade})`);
      glow.addColorStop(1, "rgba(61, 255, 154, 0)");
      g.fillStyle = glow;
      g.fillRect(px - 220, py - 220, 440, 440);
      for (const b of bolts) {
        const a = fade * (1 - (t - b.t) / 180);
        if (b.flash) {
          g.fillStyle = `rgba(200, 255, 225, ${0.3 * a})`;
          g.fillRect(0, 0, W, H);
        } else drawBolt(b.p, a, b.w);
      }
      g.fillStyle = "#eafff2";
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.06;
        if (s.life > 0) g.fillRect(s.x, s.y, 3 * s.life + 1, 3 * s.life + 1);
      }
      sparks = sparks.filter((s) => s.life > 0);
    });
  }

  /* ---------- Bakugo: explosions ---------- */
  function explosions() {
    let bits = [],
      flashes = [];
    const big = Math.max(1, Math.min(W, H) / 700);
    const boom = (x, y, size = 1) => {
      const z = size * big;
      flashes.push({ x, y, t: performance.now(), r: 320 * z });
      for (let i = 0; i < (calm ? 30 : 90); i++) {
        const a = rand(0, TAU),
          v = rand(3, 22) * z;
        bits.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          r: rand(7, 24) * z,
          life: 1,
          decay: rand(0.014, 0.032),
          c: pick(["255,248,200", "255,200,70", "255,130,30", "235,70,20"]),
        });
      }
      for (let i = 0; i < 26; i++)
        bits.push({
          x: x + rand(-30, 30) * z,
          y: y + rand(-30, 30) * z,
          vx: rand(-2.5, 2.5) * z,
          vy: rand(-4, -0.5) * z,
          r: rand(18, 40) * z,
          life: 1,
          decay: rand(0.006, 0.012),
          smoke: true,
        });
      shake(380, 16 * size);
    };
    const tap = (e) => {
      e.preventDefault();
      boom(e.clientX, e.clientY, 1);
    };
    shout("HOWITZER IMPACT!", "#ff8a1f", "#141414", 2600);
    fx.classList.add("live");
    fx.addEventListener("pointerdown", tap);
    // a chain of explosions across the screen, then a big one in the middle
    const chain = calm ? 3 : 9;
    for (let i = 0; i < chain; i++)
      setTimeout(() => boom(rand(0.08, 0.92) * W, rand(0.1, 0.9) * H, rand(0.7, 1.1)), i * 110);
    setTimeout(() => boom(W / 2, H / 2, 1.8), chain * 110 + 120);
    loop(
      8000,
      (t, k) => {
        const now = performance.now();
        for (const f of flashes) {
          const a = 1 - (now - f.t) / 260;
          if (a <= 0) continue;
          const glow = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          glow.addColorStop(0, `rgba(255, 250, 225, ${a})`);
          glow.addColorStop(0.4, `rgba(255, 170, 50, ${0.7 * a})`);
          glow.addColorStop(1, "rgba(255, 120, 30, 0)");
          g.fillStyle = glow;
          g.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        }
        flashes = flashes.filter((f) => now - f.t < 260);
        for (const b of bits) {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.92;
          b.vy = b.vy * 0.92 + (b.smoke ? -0.03 : 0.08);
          b.life -= b.decay;
          if (b.life <= 0) continue;
          if (b.smoke) {
            b.r += 0.6;
            g.fillStyle = `rgba(60, 54, 50, ${0.38 * b.life})`;
          } else {
            g.globalCompositeOperation = "lighter";
            g.fillStyle = `rgba(${b.c}, ${b.life})`;
          }
          g.beginPath();
          g.arc(b.x, b.y, b.smoke ? b.r : b.r * (0.4 + b.life * 0.6), 0, TAU);
          g.fill();
          g.globalCompositeOperation = "source-over";
        }
        bits = bits.filter((b) => b.life > 0);
        if (k > 0.88) fx.classList.remove("live"); // nearly over: stop taking clicks
      },
      () => fx.removeEventListener("pointerdown", tap),
    );
  }

  /* ---------- Shoto: ice on the left, fire on the right ---------- */
  function iceAndFire() {
    const half = W / 2,
      grow = 1300,
      speed = half / grow,
      lines = [],
      shards = [];
    function branch(x, y, a, len, t, depth) {
      if (lines.length > 3500) return;
      for (let s = 0; s < 6 && x < half && y > -40 && y < H + 40; s++) {
        const nx = x + Math.cos(a) * len,
          ny = y + Math.sin(a) * len;
        lines.push([x, y, nx, ny, t, t + len / speed, depth]);
        t += len / speed;
        if (depth < 3 && Math.random() < 0.6) branch(nx, ny, a + pick([-1, 1]) * rand(0.9, 1.2), len * 0.6, t, depth + 1);
        x = nx;
        y = ny;
        a += rand(-0.25, 0.25);
        if (!depth) a = Math.max(-0.7, Math.min(0.7, a)); // main stems keep heading right
      }
      if (depth === 0 && x < half && y > -40 && y < H + 40) branch(x, y, a, len, t, 0);
    }
    for (let i = 0; i < Math.max(12, H / 40); i++) branch(0, rand(0, H), rand(-0.5, 0.5), rand(30, 52), rand(0, 250), 0);
    // big ice spikes bursting up from the bottom of the left half
    for (let i = 0; i < 9; i++) {
      const x = rand(0.03, 0.95) * half,
        h = rand(0.25, 0.6) * H;
      shards.push({ x, w: rand(30, 70), h, t: rand(150, 900) });
    }
    let flames = [];
    shout("HALF-COLD<br />HALF-HOT!", "#fff", "#1b2f6b", 3200, true);
    shake(500, 10);
    loop(7000, (t, k) => {
      const fade = fadeOut(k),
        reach = Math.min(1, t / grow);
      // ice: a cold wash over the left half
      const ice = g.createLinearGradient(0, 0, half, 0);
      ice.addColorStop(0, `rgba(230, 245, 255, ${0.75 * fade})`);
      ice.addColorStop(Math.max(0.01, reach * 0.9), `rgba(185, 222, 255, ${0.5 * fade})`);
      ice.addColorStop(Math.min(1, reach * 0.9 + 0.1), "rgba(185, 222, 255, 0)");
      g.fillStyle = ice;
      g.fillRect(0, 0, half, H);
      for (const s of shards) {
        const p = Math.min(1, Math.max(0, (t - s.t) / 350)),
          top = H - s.h * (1 - (1 - p) ** 3);
        if (p <= 0) continue;
        g.beginPath();
        g.moveTo(s.x - s.w / 2, H);
        g.lineTo(s.x, top);
        g.lineTo(s.x + s.w / 2, H);
        g.fillStyle = `rgba(215, 240, 255, ${0.85 * fade})`;
        g.fill();
        g.beginPath();
        g.moveTo(s.x, top);
        g.lineTo(s.x + s.w / 2, H);
        g.lineTo(s.x + s.w * 0.1, H);
        g.fillStyle = `rgba(150, 200, 240, ${0.6 * fade})`;
        g.fill();
      }
      g.lineCap = "round";
      for (const [x1, y1, x2, y2, s, e, d] of lines) {
        if (t < s) continue;
        const p = Math.min(1, (t - s) / (e - s));
        g.strokeStyle = `rgba(255, 255, 255, ${(0.95 - d * 0.18) * fade})`;
        g.lineWidth = 3 - d * 0.6;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
        g.stroke();
      }
      // fire: heat over the right half and flames rising all the way up
      const heat = g.createLinearGradient(0, H, 0, 0);
      heat.addColorStop(0, `rgba(255, 100, 20, ${0.6 * fade * Math.min(1, t / 500)})`);
      heat.addColorStop(1, `rgba(255, 60, 20, ${0.18 * fade * Math.min(1, t / 500)})`);
      g.fillStyle = heat;
      g.fillRect(half, 0, W - half, H);
      if (k < 0.85)
        for (let i = 0; i < (calm ? 3 : 11); i++)
          flames.push({ x: rand(half + 8, W - 8), y: H + 30, vy: rand(-12, -5), r: rand(30, 80), life: 1, decay: rand(0.007, 0.014), wob: rand(0, 6) });
      g.globalCompositeOperation = "lighter";
      for (const f of flames) {
        f.y += f.vy;
        f.life -= f.decay;
        if (f.life <= 0) continue;
        const x = f.x + Math.sin(t / 110 + f.wob) * 10,
          r = f.r * (0.4 + f.life * 0.6),
          c = f.life > 0.65 ? "255, 220, 110" : f.life > 0.35 ? "255, 120, 30" : "200, 40, 20";
        const glow = g.createRadialGradient(x, f.y, 0, x, f.y, r);
        glow.addColorStop(0, `rgba(${c}, ${0.42 * f.life * fade})`);
        glow.addColorStop(1, `rgba(${c}, 0)`);
        g.fillStyle = glow;
        g.fillRect(x - r, f.y - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = "source-over";
      flames = flames.filter((f) => f.life > 0);
      // where ice meets fire: a bright seam
      const seam = g.createLinearGradient(half - 24, 0, half + 24, 0);
      seam.addColorStop(0, "rgba(190, 230, 255, 0)");
      seam.addColorStop(0.5, `rgba(255, 255, 255, ${0.7 * fade * reach})`);
      seam.addColorStop(1, "rgba(255, 140, 60, 0)");
      g.fillStyle = seam;
      g.fillRect(half - 24, 0, 48, H);
    });
  }

  const powers = { allmight: smash, deku: lightning, bakugo: explosions, shoto: iceAndFire };
  pins.forEach((pin) =>
    pin.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      from = pin;
      size();
      fx.classList.add("on");
      pin.classList.add("charged");
      powers[pin.dataset.power]();
    }),
  );
  addEventListener("pointermove", (e) => (pointer = [e.clientX, e.clientY]), { passive: true });
  addEventListener("pointerdown", (e) => (pointer = [e.clientX, e.clientY]), { passive: true });
  addEventListener("resize", () => busy && size());
})();
