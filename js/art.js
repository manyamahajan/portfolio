/* generative art on the Programming page: runs a sketch from the art folder and connects its controls.
   A control named "density" changes settings.density in the sketch, and so on. */
$(".art").forEach((art) => {
  const page = art.closest(".page"),
    view = art.querySelector(".art-view"),
    form = art.querySelector("form");
  const another = () => 1 + Math.floor(Math.random() * 99999);
  let frame = null,
    seed = another(); // which picture is showing, so the controls change it and do not replace it

  const send = () => {
    const next = { seed };
    for (const el of form.elements) {
      if (!el.name || (el.type === "radio" && !el.checked)) continue;
      next[el.name] = +el.value;
      const shown = el.parentElement.querySelector("output");
      if (shown) shown.textContent = el.value + (el.dataset.unit || "");
    }
    if ("density" in next) next.density /= 100;
    frame?.contentWindow.change?.(next);
  };
  const newPicture = () => {
    seed = another();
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
  view.addEventListener("click", newPicture);
  art.querySelector('[data-do="new"]').addEventListener("click", newPicture);
  art.querySelector('[data-do="reset"]').addEventListener("click", () => {
    form.reset();
    send();
  });
  art.querySelector('[data-do="save"]').addEventListener("click", () => {
    frame?.contentDocument.querySelector("canvas")?.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${art.dataset.sketch}-${seed}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  });
  addEventListener("hashchange", start);
  start();
});
