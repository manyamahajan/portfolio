/* the Generative Art page: runs a sketch from the art folder and connects its controls.
   A control named "density" changes settings.density in the sketch, and so on. */
$(".art").forEach((art) => {
  const page = art.closest(".page"),
    view = art.querySelector(".art-view"),
    form = art.querySelector("form"),
    seed = form.elements.seed;
  let frame = null;

  const send = () => {
    const next = {};
    for (const el of form.elements) {
      if (!el.name || (el.type === "radio" && !el.checked)) continue;
      next[el.name] = +el.value;
      const shown = el.parentElement.querySelector("output");
      if (shown) shown.textContent = el.dataset.words && next[el.name] === 0 ? el.dataset.words : el.value + (el.dataset.unit || "");
    }
    if ("density" in next) next.density /= 100;
    frame?.contentWindow.change?.(next);
  };
  const newSeed = () => {
    seed.value = 1 + Math.floor(Math.random() * 99999);
    send();
  };

  /* p5.js is a large file, so it only loads once this page is opened */
  const start = () => {
    if (frame || !page.classList.contains("on")) return;
    frame = document.createElement("iframe");
    frame.title = art.dataset.title;
    frame.tabIndex = -1;
    frame.src = `art/frame.html?${art.dataset.sketch}&v=${art.dataset.v}`;
    /* the sketch is ready once p5 has made its canvas */
    frame.addEventListener("load", function ready() {
      if (!frame.contentDocument.querySelector("canvas.p5Canvas")) return setTimeout(ready, 30);
      send();
      art.classList.add("ready");
    });
    view.append(frame);
  };

  form.addEventListener("input", send);
  form.addEventListener("submit", (e) => e.preventDefault());
  view.addEventListener("click", newSeed);
  art.querySelector('[data-do="new"]').addEventListener("click", newSeed);
  art.querySelector('[data-do="reset"]').addEventListener("click", () => {
    const keep = seed.value;
    form.reset();
    seed.value = keep;
    send();
  });
  art.querySelector('[data-do="save"]').addEventListener("click", () => {
    frame?.contentDocument.querySelector("canvas")?.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${art.dataset.sketch}-${seed.value}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  });
  addEventListener("hashchange", start);
  seed.value = 1 + Math.floor(Math.random() * 99999);
  start();
});
