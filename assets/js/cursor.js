/* =====================================================================
   CURSOR.JS — the custom cursor (laptops with a mouse only)
   ---------------------------------------------------------------------
   • A small dot follows the mouse. It flips colour against whatever is
     under it (mix-blend-mode: difference), so it shows on any image.
   • Over anything clickable it grows into a ring, with a tiny label
     ("View", "Peek", "Shuffle"…).
   • Click anywhere: a little burst of four-point stars in the poster
     colours.
   Phones, tablets and "reduce motion" users keep their normal cursor.

   ✏️ LABELS: add  data-cursor="Your word"  to any link or button in the
      HTML to give it its own label. The automatic ones are below.
   ===================================================================== */
(function () {
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine) return;

  document.documentElement.classList.add("has-cursor");

  var dot = document.createElement("div");
  dot.className = "cur";
  var label = document.createElement("span");
  label.className = "cur-label";
  dot.appendChild(label);
  document.body.appendChild(dot);

  // ✏️ automatic labels: which things get which word
  var LABELS = [
    [".contents-row a", "View"],
    [".float-eye a, .play-door", "Peek"],
    [".new-batch", "Shuffle"],
    [".photo", "Open"],
    [".project-next", "Next"],
    ["a[target=_blank]", "↗"]
  ];
  function labelFor(el) {
    var own = el.closest("[data-cursor]");
    if (own) return own.getAttribute("data-cursor");
    for (var i = 0; i < LABELS.length; i++) {
      if (el.closest(LABELS[i][0])) return LABELS[i][1];
    }
    return "";
  }

  // follow the mouse, with a little glide
  var x = -100, y = -100, tx = -100, ty = -100;
  document.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; });
  function tick() {
    x += (tx - x) * (calm ? 1 : 0.35);
    y += (ty - y) * (calm ? 1 : 0.35);
    dot.style.transform = "translate(" + x + "px," + y + "px)";
    requestAnimationFrame(tick);
  }
  tick();

  // grow over clickable things
  document.addEventListener("mouseover", function (e) {
    var hit = e.target.closest("a, button, [role=button], .photo, label, summary");
    dot.classList.toggle("is-link", !!hit);
    var word = hit ? labelFor(hit) : "";
    label.textContent = word;
    dot.classList.toggle("has-label", !!word);
  });
  document.addEventListener("mouseleave", function () { dot.style.opacity = "0"; });
  document.addEventListener("mouseenter", function () { dot.style.opacity = ""; });
  document.addEventListener("mousedown", function () { dot.classList.add("is-down"); });
  document.addEventListener("mouseup", function () { dot.classList.remove("is-down"); });

  // ✦ click burst — the four-point star from "Selected work", in poster colours
  if (calm) return;
  var COLOURS = ["#EF529C", "#FCDC0B", "#30AB68", "#4369B4"];   // ✏️ pink, yellow, green, blue
  var STAR = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1c.9 6.4 4.6 10.1 11 11-6.4.9-10.1 4.6-11 11-.9-6.4-4.6-10.1-11-11 6.4-.9 10.1-4.6 11-11z" fill="currentColor"/></svg>';
  document.addEventListener("click", function (e) {
    var n = 6;                                                   // ✏️ stars per click
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      s.className = "cur-star";
      s.innerHTML = STAR;
      s.style.color = COLOURS[i % COLOURS.length];
      var size = 12 + Math.random() * 12;            // ✏️ star size
      var angle = (Math.PI * 2 * i) / n + Math.random() * 0.6;
      var dist = 40 + Math.random() * 45;            // ✏️ how far they fly
      s.style.width = s.style.height = size + "px";
      s.style.left = e.clientX - size / 2 + "px";
      s.style.top = e.clientY - size / 2 + "px";
      s.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      s.style.setProperty("--rot", (Math.random() * 180 - 90) + "deg");
      document.body.appendChild(s);
      setTimeout(function (el) { el.remove(); }, 800, s);
    }
  });
})();
