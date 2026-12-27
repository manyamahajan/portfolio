/* ============================================================
   The four enamel pins, one on each main page (there are none on the desk).
   Click a pin and one simple effect sweeps the whole screen:
     All Might  a ring of air; the page shakes and everything hops
     Deku       green lightning
     Bakugo     one explosion that burns itself out
     Shoto      ice from the left, fire from the right
   The pictures are drawn by the small shader below. LENGTH sets how
   long each one lasts, in seconds.
   ============================================================ */
(() => {
  const pins = document.querySelectorAll(".pin[data-power]");
  if (!pins.length) return;

  const LENGTH = { allmight: 1.7, deku: 2.1, bakugo: 1.9, shoto: 3.6 },
    MODE = { allmight: 0, deku: 1, bakugo: 2, shoto: 3 },
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SHADER = `
precision highp float;
uniform vec2 res, org;   // screen size and the pin, in px from the top left
uniform float t, seed, far, u;   // seconds, random, px to the farthest corner, px scale
uniform int mode;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 17.7)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 11.; a *= .5; } return s / .9375; }
vec4 over(vec4 a, vec3 c, float k) { return vec4(mix(a.rgb, c, k), k + a.a * (1. - k)); } // a.rgb is premultiplied
float edge(float a, float x) { return smoothstep(a - .008, a + .008, x); }

vec4 air(vec2 p) {
  float s = t - .22; if (s < 0.) return vec4(0);
  float k = clamp(s / .95, 0., 1.), r = far * 1.1 * (1. - pow(1. - k, 2.6)), d = length(p - org) - r;
  float w = mix(16., 90., k) * u, fade = pow(1. - k, .8);
  float front = smoothstep(-w, 0., d) * smoothstep(3. * u, 0., d);
  float trail = smoothstep(-w * 4., -w, d) * smoothstep(0., -w, d);
  vec4 c = vec4(0.);
  c = over(c, vec3(.01, .05, .14), trail * .28 * fade);
  return over(c, vec3(1.), front * front * .85 * fade);
}

float sway(float l, float id) {
  float a = 0., k = 150. * u, f = 1. / (210. * u);
  for (int i = 0; i < 5; i++) {
    float x = l * f + id * 7.3, n = floor(x);
    a += (mix(hash(vec2(n, id)), hash(vec2(n + 1., id)), x - n) - .5) * k; // straight kinks, not curves
    k *= .5; f *= 2.1;
  }
  return a * smoothstep(0., 160. * u, l);
}
float bolt(vec2 p, vec2 a, float ang, float id, float head, float w) {
  vec2 dir = vec2(cos(ang), sin(ang)), q = p - a;
  float l = dot(q, dir), s = dot(q, vec2(-dir.y, dir.x));
  if (l < 0. || l > head) return 1e4;
  return abs(s - sway(l, id)) / (w * mix(1., .35, l / max(head, 1.)));
}
vec4 lightning(vec2 p) {
  float env = smoothstep(0., .12, t) * smoothstep(2.1, 1.5, t);
  vec4 c = over(vec4(0), vec3(.0, .07, .06), .62 * env);
  float core = 0., glow = 0.;
  for (int s = 0; s < 3; s++) {
    float fs = float(s), st = t - .12 - fs * .5;
    if (st < 0. || st > .75) continue;
    float life = pow(1. - st / .75, 1.6), head = far * 1.2 * smoothstep(0., .09, st);
    for (int b = 0; b < 3; b++) {
      float fb = float(b), id = seed + fs * 13. + fb * 5.;
      float ang = -2.75 + (fb + .2 + .6 * hash(vec2(id, 3.))) * .79;
      vec2 dir = vec2(cos(ang), sin(ang));
      float d = bolt(p, org, ang, id, head, 3.2 * u);
      float l0 = far * (.22 + .25 * hash(vec2(id, 9.)));
      vec2 fork = org + dir * l0 + vec2(-dir.y, dir.x) * sway(l0, id);
      float d2 = bolt(p, fork, ang + (hash(vec2(id, 5.)) > .5 ? .55 : -.55), id + 2.7, max(0., head - l0) * .55, 2. * u);
      core += (smoothstep(1.2, .4, d) + .8 * smoothstep(1.2, .4, d2)) * life;
      glow += (exp(-d * .16) + .5 * exp(-d2 * .2)) * life;
    }
  }
  c = over(c, vec3(.16, .95, .56), clamp(glow * .6, 0., .85));
  return over(c, vec3(.93, 1., .96), clamp(core, 0., 1.));
}

float billow(vec2 p) { // round, cloud-like lumps
  float s = 0., a = .55; for (int i = 0; i < 3; i++) { s += a * (1. - abs(noise(p) * 2. - 1.)); p = p * 2.1 + 5.; a *= .45; } return s / .91;
}
vec4 explosion(vec2 p) {
  vec2 q = (p - org) / far; float d = length(q), k = clamp(t / 1.15, 0., 1.);
  float grow = 1.3 * (1. - pow(1. - k, 2.8));
  vec2 z = q / (.35 + grow * .75); // the lumps swell with the blast
  float n = billow(z * 3.4 + seed), m = billow(z * 7. + seed + 9. - t * .4), puff = n * .68 + m * .32;
  float inside = grow - d + (puff - .6) * .34 * smoothstep(0., .25, grow);
  // it burns away from the middle outwards
  float burn = (t - .7) * 1.5 - d * .75 + (.55 - puff) * .9 - .12;
  float a = edge(0., inside) * (1. - edge(.1, burn));
  float heat = 1.12 - d / max(grow, .01) * .85 - t * .22 + (puff - .6) * .95;
  vec3 c = vec3(.62, .13, .08);
  c = mix(c, vec3(.91, .33, .10), edge(.10, heat));
  c = mix(c, vec3(.99, .62, .17), edge(.36, heat));
  c = mix(c, vec3(1., .83, .40), edge(.62, heat));
  c = mix(c, vec3(1., .96, .84), edge(.86, heat));
  c = mix(c, vec3(.62, .13, .08), edge(.045, burn)); // charred rim
  return vec4(c, 1.) * a;
}

vec4 icefire(vec2 p) {
  vec2 q = p / res.y; float mid = res.x / res.y * .5;
  float in_ = smoothstep(0., 1.15, t), out_ = smoothstep(2.45, 3.55, t);
  float seam = mid + (fbm(vec2(q.y * 5., t * .8)) - .5) * .09;
  if (q.x < seam) {
    // flat facets of ice that freeze over from the left edge
    vec2 g = (mat2(.82, -.57, .57, .82) * q) * vec2(3.2, 8.), i = floor(g), f = fract(g), id = vec2(0); float a = 9., b = 9.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(x, y), r = o + hash2(i + o + 3.) - f; float d = dot(r, r);
      if (d < a) { b = a; a = d; id = i + o; } else if (d < b) b = d;
    }
    float h = hash(id + 3.7), cx = dot((id + .5) / vec2(3.2, 8.), vec2(.82, .57)) / mid; // the shard's place on screen
    float on = smoothstep(0., .16, in_ * 1.65 - cx - h * .25) * (1. - smoothstep(0., .2, out_ * 1.3 - h));
    float line = smoothstep(.035, .012, sqrt(b) - sqrt(a));
    float sheen = (g.y - id.y - .5) * .12;
    vec3 c = mix(vec3(.50, .76, .93), vec3(.90, .97, 1.), h) + sheen;
    vec4 o = over(vec4(0), c, .80 * on);
    return over(o, vec3(1.), line * .9 * on);
  }
  // three flat tones of flame climbing the right half
  float y = 1. - q.y, lift = in_ * 1.3 - out_ * 1.75 - .35;
  float n = fbm(vec2(q.x * 5.2 + seed, q.y * 1.5 + t * 1.7)) * .74 + fbm(vec2(q.x * 12., q.y * 3.4 + t * 2.9)) * .26;
  float f = lift - y + (n - .5) * 1.15;
  vec4 o = over(vec4(0), vec3(.80, .15, .10), edge(0., f) * .94);
  o = over(o, vec3(.95, .40, .11), edge(.26, f));
  o = over(o, vec3(1., .72, .22), edge(.62, f + (n - .5) * .5));
  return o;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  gl_FragColor = mode == 0 ? air(p) : mode == 1 ? lightning(p) : mode == 2 ? explosion(p) : icefire(p);
}`;

  /* one see-through layer over the whole screen */
  const fx = document.createElement("canvas");
  fx.className = "fx";
  fx.setAttribute("aria-hidden", "true");
  document.body.append(fx);

  let gl, at;
  function start() {
    if (gl !== undefined) return;
    gl = fx.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }"],
      [gl.FRAGMENT_SHADER, SHADER],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("powers:", gl.getProgramInfoLog(prog) || "shader did not compile");
      gl = null;
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    at = (name) => gl.getUniformLocation(prog, name);
  }

  const centreOf = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  /* a jolt that rings out smoothly. It moves top/left so nothing fixed inside the page jumps */
  function shake(sheet, px, ms, delay = 0) {
    if (calm) return;
    const n = 40;
    sheet.animate(
      Array.from({ length: n + 1 }, (_, i) => {
        const s = i / n,
          k = px * (1 - s) ** 2.2;
        return { left: k * Math.sin(s * 44) + "px", top: k * Math.cos(s * 37) * (i ? 0.8 : 0) + "px" };
      }),
      { duration: ms, delay, easing: "linear" },
    );
  }

  /* everything loose on the page hops as the ring of air passes under it */
  function hop(sheet, [ox, oy], far) {
    if (calm) return;
    for (const el of sheet.querySelectorAll(".tabs a, .prop, .part, .memo, .snap, .note, .piece, .role, .soon, .pin")) {
      const [x, y] = centreOf(el),
        d = Math.hypot(x - ox, y - oy) || 1,
        k0 = Math.min(1, d / far), // things off the screen count as at its edge
        push = 26 * (1 - 0.6 * k0),
        now = getComputedStyle(el).translate,
        [bx = "0px", by = "0px"] = now === "none" ? [] : now.split(" "),
        to = (k, up) =>
          `calc(${bx} + ${(((x - ox) / d) * push * k).toFixed(1)}px) calc(${by} + ${(((y - oy) / d) * push * k - up).toFixed(1)}px)`;
      el.animate(
        [
          { translate: to(0, 0), easing: "cubic-bezier(.2,.7,.4,1)" },
          { translate: to(1, 34), offset: 0.32, easing: "cubic-bezier(.6,0,.9,.6)" },
          { translate: to(0.6, 0), offset: 0.62, easing: "ease-out" },
          { translate: to(0.3, 5), offset: 0.76, easing: "ease-in-out" },
          { translate: to(0, 0) },
        ],
        { duration: 760, delay: 240 + k0 * 300 },
      );
    }
  }

  let busy = false;
  function fire(pin) {
    if (busy) return;
    busy = true;
    start();
    const power = pin.dataset.power,
      W = innerWidth,
      H = innerHeight,
      s = Math.min(1.5, devicePixelRatio || 1),
      sheet = pin.closest(".wrap"),
      o = centreOf(pin),
      far = Math.hypot(Math.max(o[0], W - o[0]), Math.max(o[1], H - o[1]));
    if (gl) {
      fx.width = Math.round(W * s);
      fx.height = Math.round(H * s);
      gl.viewport(0, 0, fx.width, fx.height);
      gl.uniform2f(at("res"), fx.width, fx.height);
      gl.uniform2f(at("org"), o[0] * s, o[1] * s);
      gl.uniform1f(at("far"), far * s);
      gl.uniform1f(at("u"), s * Math.max(0.6, Math.min(1.4, far / 1000)));
      gl.uniform1f(at("seed"), Math.random() * 40);
      gl.uniform1i(at("mode"), MODE[power]);
      fx.classList.add("on");
    }
    if (power === "allmight") {
      shake(sheet, 26, 1150, 220);
      hop(sheet, o, far);
    }
    if (power === "bakugo") shake(sheet, 12, 700, 40);

    const page = location.hash,
      t0 = performance.now();
    const step = (now) => {
      const t = Math.max(0, (now - t0) / 1000);
      if (t < LENGTH[power] && location.hash === page) {
        if (gl) {
          gl.uniform1f(at("t"), t);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        requestAnimationFrame(step);
      } else {
        fx.classList.remove("on");
        busy = false;
      }
    };
    requestAnimationFrame(step);
  }
  pins.forEach((pin) => pin.addEventListener("click", () => fire(pin)));
})();
