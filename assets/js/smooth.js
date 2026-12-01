/* =====================================================================
   SMOOTH.JS — the "ease" on every page
   ---------------------------------------------------------------------
   1. EASED SCROLL: the page glides to a stop instead of stopping dead.
      Uses Lenis (assets/js/lenis.min.js), a small smooth-scroll script.
   2. FADE-UP: anything with the class  fade-up  eases into view as you
      scroll to it. Add class="fade-up" to any element in the HTML.

   Anyone whose device is set to "reduce motion" gets normal, still
   scrolling — nothing moves for them.
   ===================================================================== */
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- 1. EASED SCROLL ---- */
  if (!calm && window.Lenis) {
    var lenis = new Lenis({
      duration: 1.2,                                        // ✏️ longer = floatier, shorter = snappier
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    window.siteLenis = lenis;                                // lets other scripts pause it (the Peek lightbox does)

    // Links to a spot on the same page (#top, #works-heading) glide there too
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a || a.pathname !== location.pathname || !a.hash) return;
      var target = a.hash === "#top" ? 0 : document.querySelector(a.hash);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -24 });
    });
  }

  /* ---- 2. FADE-UP ---- */
  var io = null;
  if (!calm && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
  }
  // Call  siteReveal(elements)  for things added later by a script (the Peek photos do)
  window.siteReveal = function (els) {
    var onScreen = 0;
    Array.prototype.forEach.call(els, function (el) {
      if (!io) { el.classList.add("is-in"); return; }
      el.classList.add("fade-up");
      // things already on screen when the page opens come in one after another
      el.style.transitionDelay = el.getBoundingClientRect().top < window.innerHeight ? (onScreen++ * 70) + "ms" : "0ms";
      io.observe(el);
    });
  };
  window.siteReveal(document.querySelectorAll(".fade-up"));

  /* ---- 3. PINNED COLUMNS THAT ARE TALLER THAN THE SCREEN ----
     For anything marked  data-stick  (the project info column): if it's
     taller than the screen, it scrolls with the page until its bottom
     shows, then stays pinned — so "Next" is never out of reach. */
  var sticks = document.querySelectorAll("[data-stick]");
  function fitSticks() {
    Array.prototype.forEach.call(sticks, function (el) {
      el.style.setProperty("--stick-top", Math.min(0, window.innerHeight - el.offsetHeight) + "px");
    });
  }
  if (sticks.length) {
    fitSticks();
    window.addEventListener("resize", fitSticks);
    window.addEventListener("load", fitSticks);
    if (document.fonts) document.fonts.ready.then(fitSticks);
  }
})();
