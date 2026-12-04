/* Lightweight scroll reveal for pages that don't load main.js.
   Content stays visible if JS or IntersectionObserver is unavailable. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var els = document.querySelectorAll("[data-reveal]");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el, i) {
    el.classList.add("ps-reveal");
    el.style.transitionDelay = (i % 3) * 90 + "ms";
    io.observe(el);
  });
})();
