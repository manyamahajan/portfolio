const SIZE = 60;
const COLORS = ["#f21fc4", "#19a9f2", "#ff8a1f"];

function setup() {
  createCanvas(600, 600);
  noStroke();
  noLoop();
}

function draw() {
  background("#14041f");

  for (let x = 0; x < 10; x++) {
    for (let y = 0; y < 10; y++) {
      const turn = random([0,1,2,3]);                        // THE RULE: change this line
      fill(COLORS[(x + y) % 3]);             // colors go in diagonal stripes
      drawTile(x, y, turn);
    }
  }
}

// One tile: a quarter circle
function drawTile(x, y, turn) {
  push();
  translate(x * SIZE + SIZE / 2, y * SIZE + SIZE / 2); // middle of the spot
  scale(SIZE);
  rotate(turn * HALF_PI);
  arc(-0.5, 0.5, 2, 2, -HALF_PI, 0);
  pop();
}

function mousePressed() {
  if (mouseX >= 0 && mouseX < width && mouseY >= 0 && mouseY < height) {
    seed = floor(random(100000) + millis());
    redraw();
  }
}

// S = save
function keyPressed() {
  if (key === "s") saveCanvas("my-art", "png");
}
