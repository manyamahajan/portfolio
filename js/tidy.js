/* The "Clean up" button on the desk.
   It straightens the loose objects and lines them up down both sides of the screen.
   The title, notes, stickers, photo, brush and paint tin stay where they are. */
const tidy = (() => {
  const button = document.getElementById("tidy"),
    find = (s) => desk.querySelector(".item" + s);
  /* turn = degrees that straighten the picture, box = its edges after that,
     measured from its middle, in widths of the picture */
  const thing = (el, turn, box) => ({ el, turn, box }),
    round = (g) => thing(g, 0, [-g.f, -g.f, g.f, g.f]);
  const T = {
    red: thing(find(".s-tube_red"), -17, [-0.367, -0.14, 0.393, 0.139]),
    yellow: thing(find(".s-tube_yel"), 14, [-0.365, -0.132, 0.429, 0.13]),
    pencil: thing(find(".s-pencil"), 9, [-0.39, -0.025, 0.387, 0.024]),
    knife: thing(find(".s-knife"), 38, [-0.423, -0.032, 0.415, 0.031]),
    ruler: thing(find(".s-ruler"), -32, [-0.488, -0.081, 0.487, 0.081]),
    tape: thing(find(".s-tape"), 0, [-0.363, -0.363, 0.42, 0.363]),
    wheel: thing(find(".s-wheel"), 0, [-0.375, -0.375, 0.275, 0.275]),
    board: thing(find('[data-act="board"]'), 8, [-0.37, -0.261, 0.347, 0.26]),
    servo: thing(find('[data-act="servo"]'), -12, [-0.435, -0.15, 0.399, 0.15]),
    wires: thing(find(".s-wires"), 0, [-0.474, -0.241, 0.433, 0.233]),
    bearing: thing(find(".s-bearing"), 0, [-0.377, -0.377, 0.374, 0.377]),
    arm: thing(find(".part"), 0, [-0.275, -1.032, 0.269, 0.893]),
    bolt: thing(find(".s-bolt"), -34, [-0.331, -0.091, 0.363, 0.092]),
    nut: thing(find(".s-nut"), 0, [-0.246, -0.246, 0.239, 0.246]),
  };
  const all = [...Object.values(T), ...gears.map(round)];
  const left = [[T.red], [T.yellow], [T.pencil], [T.knife], [T.ruler], [T.tape, T.wheel], gears.map(round)],
    right = [[T.board, T.wires], [T.servo], [T.bearing, T.arm, T.bolt, T.nut]],
    /* narrow sides (a tablet held upright): the long tools stand on end */
    upright = ({ el, turn, box: [a, b, c, d] }) => thing(el, turn + 90, [-d, a, -b, c]),
    [big, middle, little] = gears.map(round),
    leftNarrow = [T.red, T.yellow, T.pencil, T.knife, T.ruler].map((t) => [upright(t)]),
    rightNarrow = [[T.board], [upright(T.servo)], [T.wires], [T.tape], [T.wheel], [T.bearing], [big], [middle, little], [T.arm], [T.bolt, T.nut]];
  let on = false,
    laid = false;
  try {
    on = localStorage.getItem("desk-tidy") === "1";
  } catch {}

  /* fill one side of the desk with rows of objects */
  function stack(rows, x0, x1, y0, y1) {
    const W = x1 - x0,
      H = y1 - y0,
      gap = 12;
    const set = rows
      .map((row) => row.filter(({ el }) => el.offsetWidth))
      .filter((row) => row.length)
      .map((row) => {
        const wide = row.map(({ el, box }) => (box[2] - box[0]) * el.offsetWidth),
          tall = row.map(({ el, box }) => (box[3] - box[1]) * el.offsetWidth),
          k = Math.min(0.8, (W - gap * (row.length - 1)) / wide.reduce((a, b) => a + b));
        return { row, wide, k, h: Math.max(...tall) * k };
      });
    const sum = set.reduce((a, r) => a + r.h, 0),
      fit = Math.min(1, (H - gap * (set.length - 1)) / sum),
      space = Math.min(44, (H - sum * fit) / Math.max(1, set.length - 1));
    let y = y0 + (H - sum * fit - space * (set.length - 1)) / 2;
    for (const { row, wide, k, h } of set) {
      const s = k * fit,
        used = wide.reduce((a, b) => a + b) * s,
        between = row.length > 1 ? Math.min(34, (W - used) / (row.length - 1)) : 0;
      let x = x0 + (W - used - between * (row.length - 1)) / 2;
      row.forEach(({ el, turn, box }, i) => {
        const w = el.offsetWidth * s,
          cx = x - box[0] * w,
          cy = y + (h * fit) / 2 - ((box[1] + box[3]) / 2) * w;
        el.style.setProperty("--ts", s);
        el.style.setProperty("--tr", turn + "deg");
        el.move(cx - el.offsetLeft - el.offsetWidth / 2, cy - el.offsetTop - el.offsetHeight / 2);
        x += wide[i] * s + between;
      });
      y += h * fit + space;
    }
  }
  function lay() {
    if (!desk.offsetParent) return;
    const now = on && !small();
    button.textContent = now ? "Put back" : "Clean up";
    desk.classList.toggle("tidied", now);
    if (now) {
      const d = desk.getBoundingClientRect(),
        notes = [...desk.querySelectorAll(".centre .note, .photo")].map((n) => n.getBoundingClientRect()),
        l = Math.min(...notes.map((r) => r.left)) - d.left,
        r = Math.max(...notes.map((r) => r.right)) - d.left,
        brush = find('[data-act="brush"]'),
        foot = brush.offsetTop;
      const narrow = l < 170;
      stack(narrow ? leftNarrow : left, narrow ? 12 : 20, l - 8, 22, desk.offsetHeight - 22);
      stack(narrow ? rightNarrow : right, r + 8, d.width - (narrow ? 12 : 20), 22, foot);
    } else if (laid) {
      all.forEach(({ el }) => el.move(0, 0));
      gears.forEach((g) => (g.dropped = false));
    }
    laid = now;
  }
  button.addEventListener("click", () => {
    on = !on;
    try {
      localStorage.setItem("desk-tidy", on ? "1" : "0");
    } catch {}
    desk.classList.add("moving"); // glide to the new places
    clearTimeout(button.t);
    button.t = setTimeout(() => desk.classList.remove("moving"), 900);
    settle();
  });
  return { lay, on: () => laid };
})();
