/* The shapes sketch as it runs on the Generative Art page.
   Same drawing as shapes-original.js, plus settings the page's controls can change. */
var settings = {
  seed: 1, // the same seed always gives the same picture
  palette: -1, // which palette below, or -1 to let the seed choose
  density: 0.85, // how many spots get a shape: 0.85 is the original
  grid: 5, // spots across and down
  speed: 0, // how many shapes change each second: 0 stands still
};
const palettes = [
  ["#14041f", "#f21fc4", "#19a9f2", "#ff8a1f"],
  ["#f4ecdf", "#e63946", "#1d3557", "#f4a261"],
  ["#071f1c", "#c6f432", "#ff6f91", "#29c7f0"],
];
const types = ["square", "circle", "triangle", "cross", "quarter"];
let spots = [],
  seedPalette = 0,
  nextChange = 0;

function setup() {
  createCanvas(700, 700);
  noStroke();
  restart();
}

/* the random choices for one spot */
function pick() {
  return {
    color: random([1, 2, 3]),
    type: random(types),
    r: random(), // one number, decides solid, see-through or empty
    turn: random([0, 1, 2, 3]),
    born: -1000,
  };
}
function restart() {
  randomSeed(settings.seed);
  seedPalette = random([0, 1, 2]);
  spots = [];
  for (let i = 0; i < settings.grid * settings.grid; i++) spots.push(pick());
  redraw();
}

/* called by the page whenever a control moves */
function change(next) {
  const fresh = next.seed !== settings.seed || next.grid !== settings.grid;
  Object.assign(settings, next);
  if (fresh) restart();
  if (settings.speed > 0) loop();
  else {
    spots.forEach((s) => (s.born = -1000)); // finish any shape that is still growing
    noLoop();
    redraw();
  }
}

function draw() {
  if (settings.speed > 0 && millis() > nextChange) {
    const spot = pick();
    spot.born = millis();
    spots[floor(random(spots.length))] = spot;
    nextChange = millis() + 1000 / settings.speed;
  }

  const colors = palettes[settings.palette < 0 ? seedPalette : settings.palette];
  background(colors[0]); // the first color is the background

  const solid = settings.density * (0.65 / 0.85); // the rest are see-through
  for (let x = 0; x < settings.grid; x++) {
    for (let y = 0; y < settings.grid; y++) {
      const spot = spots[x * settings.grid + y];
      if (spot.r >= settings.density) continue; // this spot stays empty
      const c = color(colors[spot.color]);
      c.setAlpha(spot.r < solid ? 255 : 80);
      fill(c);
      drawShape(x, y, spot);
    }
  }
}

function drawShape(x, y, spot) {
  const size = 450 / settings.grid,
    age = min(1, (millis() - spot.born) / 350), // a new shape grows into place
    grow = 1 - (1 - age) ** 3,
    type = spot.type;
  push();
  translate(125 + (x + 0.5) * size, 125 + (y + 0.5) * size); // move to the middle of the spot
  scale(size * max(grow, 0.001)); // now 1 = one full shape
  rotate(spot.turn * HALF_PI);

  if (type === "square") rect(-0.5, -0.5, 1, 1);
  if (type === "circle") circle(0, 0, 1);
  if (type === "triangle") triangle(-0.5, -0.5, 0.5, 0.5, -0.5, 0.5);
  if (type === "cross") {
    rect(-0.5, -1 / 6, 1, 1 / 3); // wide bar
    rect(-1 / 6, -0.5, 1 / 3, 1 / 3); // top piece
    rect(-1 / 6, 1 / 6, 1 / 3, 1 / 3); // bottom piece
  }
  if (type === "quarter") arc(-0.5, 0.5, 2, 2, -HALF_PI, 0);
  pop();
}
