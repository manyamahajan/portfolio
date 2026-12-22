/* programming page: the fan rule */
const smoke = document.getElementById("smoke"),
  blades = document.getElementById("blades");
let fan = 0,
  speed = 0,
  fanRun = 0,
  last = 0;
function fanStep(t) {
  const on = smoke.value > 60 && smoke.offsetParent,
    dt = Math.min(50, t - last);
  last = t;
  speed += (((on ? 0.9 : 0) - speed) * dt) / 500;
  fan += speed * dt;
  blades.style.rotate = (fan % 360) + "deg";
  if (on || speed > 0.01) fanRun = requestAnimationFrame(fanStep);
  else {
    fanRun = 0;
    speed = 0;
  }
}
function readSmoke() {
  const on = smoke.value > 60;
  document.getElementById("lcd").textContent =
    "SMOKE  " + smoke.value + "\n" + (on ? "FAN ON" : "AIR OK");
  $("#code [data-on]").forEach((s) => s.classList.toggle("on", (s.dataset.on === "1") === on));
  if (on && !fanRun) {
    last = performance.now();
    fanRun = requestAnimationFrame(fanStep);
  }
}
smoke.addEventListener("input", readSmoke);
smoke.value = 20;
readSmoke();
