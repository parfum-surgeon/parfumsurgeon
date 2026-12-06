/* Atelier reel: posters load only as the reel nears the screen; plays only the film in view (muted), one at a time. */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll(".ps-reel video[data-reel-src]"));
  if (!vids.length) return;
  function poster(v) { if (v.dataset.poster && !v.getAttribute("poster")) v.poster = v.dataset.poster; }
  if (!("IntersectionObserver" in window)) { vids.forEach(poster); return; }
  var near = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { poster(e.target); near.unobserve(e.target); } });
  }, { rootMargin: "600px 600px" });
  vids.forEach(function (v) { near.observe(v); });
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || saveData) return; // posters only
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.intersectionRatio >= 0.6) {
        poster(v);
        if (!v.src) v.src = v.dataset.reelSrc;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.6, 1] });
  vids.forEach(function (v) { io.observe(v); });
})();
