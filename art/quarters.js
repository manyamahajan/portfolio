/* The quarter circles sketch as it runs on the Generative Art page.
   Same drawing as quarters-original.js, plus settings the page's controls can change. */
var settings = {
  seed: 1, // which picture: the page sends a new number for each new picture
  palette: 0, // which palette below
  grid: 10, // tiles across and down
};
const palettes = [
  ["#14041f", "#f21fc4", "#19a9f2", "#ff8a1f"], // the original colors
  ["#f4ecdf", "#e63946", "#1d3557", "#f4a261"],
  ["#071f1c", "#c6f432", "#ff6f91", "#29c7f0"],
];

function setup() {
  createCanvas(600, 600);
  noStroke();
  noLoop();
}

/* called by the page whenever a control moves */
function change(next) {
  Object.assign(settings, next);
  redraw();
}

function draw() {
  randomSeed(settings.seed); // so changing the colors keeps the same picture
  const colors = palettes[settings.palette];
  background(colors[0]); // the first color is the background

  for (let x = 0; x < settings.grid; x++) {
    for (let y = 0; y < settings.grid; y++) {
      const turn = random([0, 1, 2, 3]); // THE RULE: change this line
      fill(colors[1 + ((x + y) % 3)]); // colors go in diagonal stripes
      drawTile(x, y, turn);
    }
  }
}

// One tile: a quarter circle
function drawTile(x, y, turn) {
  const size = width / settings.grid;
  push();
  translate(x * size + size / 2, y * size + size / 2); // middle of the spot
  scale(size);
  rotate(turn * HALF_PI);
  arc(-0.5, 0.5, 2, 2, -HALF_PI, 0);
  pop();
}
