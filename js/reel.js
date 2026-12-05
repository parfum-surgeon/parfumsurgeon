/* Atelier reel: plays only the product film that is in view (muted), never more than one at a time. */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll(".ps-reel video[data-reel-src]"));
  if (!vids.length || !("IntersectionObserver" in window)) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || saveData) return; // posters only
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.intersectionRatio >= 0.6) {
        if (!v.src) v.src = v.dataset.reelSrc;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.6, 1] });
  vids.forEach(function (v) { io.observe(v); });
})();
