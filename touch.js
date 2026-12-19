// Music notes float up from wherever the screen is touched or clicked.
(() => {
  const NOTES = ["\u266A", "\u266B", "\u266C", "\u2669"];
  const layer = document.createElement("div");
  layer.className = "notes";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  // dx, dy: where each note drifts to; size in px; delay in ms
  const BURST = [[-38, -66, 44, 0], [34, -86, 36, 90], [6, -122, 30, 170]];

  addEventListener("pointerdown", (event) => {
    const burst = document.createElement("div");
    burst.className = "note-burst";
    burst.style.left = event.clientX + "px";
    burst.style.top = event.clientY + "px";
    burst.append(Object.assign(document.createElement("i"), { className: "note-ring" }));
    for (const [dx, dy, size, delay] of BURST) {
      const note = document.createElement("span");
      note.textContent = NOTES[Math.floor(Math.random() * NOTES.length)];
      note.style.cssText = `--dx:${dx}px; --dy:${dy}px; font-size:${size}px; animation-delay:${delay}ms`;
      burst.append(note);
    }
    layer.append(burst);
    if (layer.childElementCount > 14) layer.firstElementChild.remove();
    setTimeout(() => burst.remove(), 1400);
  }, true);
})();
