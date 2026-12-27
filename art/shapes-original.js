function setup() {
  createCanvas(700, 700);
  noStroke();
  noLoop();
}

function draw() {
  const colors = random([
    ["#14041f", "#f21fc4", "#19a9f2", "#ff8a1f"],
    ["#f4ecdf", "#e63946", "#1d3557", "#f4a261"],
    ["#071f1c", "#c6f432", "#ff6f91", "#29c7f0"]
  ]);
  background(colors[0]); // the first color is the background

  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) {
      const c = color(random([colors[1], colors[2], colors[3]])); // color for this spot
      const type = random(["square", "circle", "triangle", "cross", "quarter"]);
      const r = random(); // one number, used for both checks

      if (r < 0.65) {
        c.setAlpha(255); // solid
        fill(c);
        drawShape(x, y, type);
      } else if (r < 0.85) {
        c.setAlpha(80); // see-through
        fill(c);
        drawShape(x, y, type);
      } // end of if
    } // end of y loop
  } // end of x loop
} // end of draw function

function drawShape(x, y, type) {
  push();
  translate(170 + x * 90, 170 + y * 90); // move to the middle of the spot
  scale(90); // now 1 = one full shape
  rotate(random([0, 1, 2, 3]) * HALF_PI);

  if (type === "square") rect(-0.5, -0.5, 1, 1);
  if (type === "circle") circle(0, 0, 1);
  if (type === "triangle") triangle(-0.5, -0.5, 0.5, 0.5, -0.5, 0.5);
  if (type === "cross") {
    rect(-0.5, -1 / 6, 1, 1 / 3);      // wide bar
    rect(-1 / 6, -0.5, 1 / 3, 1 / 3);  // top piece
    rect(-1 / 6, 1 / 6, 1 / 3, 1 / 3); // bottom piece
  }
  if (type === "quarter") arc(-0.5, 0.5, 2, 2, -HALF_PI, 0);
  pop();
} // end of drawShape function

function mousePressed() {
  redraw();
} // end of mousePressed function
