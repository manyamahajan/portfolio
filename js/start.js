/* Runs last: sets up the desk and keeps it right when the window or page changes. */
const settle = () => {
  sizeCanvas();
  tidy.lay();
  setGears();
};
addEventListener("resize", () => {
  settle();
  if (build.open) drawStage();
});
addEventListener("hashchange", () => {
  hold(null);
  tip.classList.remove("on");
  settle();
});
addEventListener("DOMContentLoaded", settle);
addEventListener("load", settle);
