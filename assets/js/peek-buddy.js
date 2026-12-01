/* =====================================================================
   PEEK-BUDDY.JS — the little guy who follows your cursor (every page)
   ---------------------------------------------------------------------
   Asleep  (≚ᄌ≚)        with z's drifting off him
   Awake   ╰(°∇≦*)      with music notes, when you hover something fun
           (links, photos, the 🍥 New batch button, "following the music")
   Laptops with a mouse only. Phones and "reduce motion" don't get him.
   ===================================================================== */
(function () {
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || calm) return;

  // ✏️ his faces + what trails him
  var SLEEP_FACE = "(≚ᄌ≚)";
  var AWAKE_FACE = "╰(°∇≦*)";
  var ZZZ = ["ƶ", "Ƶ", "z", "Z"];
  var NOTES = ["♫", "♩", "♬", "♪"];
  var FUN = "a, button, .photo, .new-batch, .music, [role=button], .project-plates img, .project-plates video";   // ✏️ what wakes him up

  var buddy = document.createElement("div");
  buddy.className = "buddy";
  buddy.setAttribute("aria-hidden", "true");
  buddy.textContent = SLEEP_FACE;
  document.body.appendChild(buddy);

  var awake = false;
  var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, moved = false;

  document.addEventListener("mousemove", function (e) {
    tx = e.clientX + 22;                        // ✏️ where he sits next to the cursor
    ty = e.clientY + 18;
    if (!moved) { x = tx; y = ty; moved = true; buddy.classList.add("is-on"); }
  });
  document.addEventListener("mouseleave", function () { buddy.classList.remove("is-on"); });
  document.addEventListener("mouseenter", function () { if (moved) buddy.classList.add("is-on"); });

  document.addEventListener("mouseover", function (e) {
    var fun = !!e.target.closest(FUN);
    if (fun === awake) return;
    awake = fun;
    buddy.textContent = awake ? AWAKE_FACE : SLEEP_FACE;
    buddy.classList.toggle("is-awake", awake);
  });

  // he trails behind the cursor (lazy when asleep, bouncy when awake)
  function tick() {
    var ease = awake ? 0.22 : 0.08;
    x += (tx - x) * ease; y += (ty - y) * ease;
    buddy.style.transform = "translate(" + x + "px," + y + "px)";
    requestAnimationFrame(tick);
  }
  tick();

  // drop a z or a note every so often
  function puff() {
    if (moved && buddy.classList.contains("is-on") && !document.hidden) {
      var p = document.createElement("span");
      var set = awake ? NOTES : ZZZ;
      p.className = "buddy-puff " + (awake ? "is-note" : "is-z");
      p.textContent = set[Math.floor(Math.random() * set.length)];
      var w = buddy.offsetWidth;
      p.style.left = x + w * (awake ? 0.2 + Math.random() * 0.8 : 0.85) + "px";
      p.style.top = y - 6 + "px";
      p.style.setProperty("--dx", (awake ? (Math.random() * 60 - 30) : 18 + Math.random() * 14) + "px");
      p.style.setProperty("--dy", -(36 + Math.random() * 30) + "px");
      p.style.fontSize = (awake ? 14 + Math.random() * 8 : 11 + Math.random() * 9) + "px";
      document.body.appendChild(p);
      setTimeout(function () { p.remove(); }, 1600);
    }
    setTimeout(puff, awake ? 220 : 520);       // ✏️ notes come faster than z's
  }
  puff();
})();
