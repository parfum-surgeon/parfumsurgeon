/* =====================================================================
   FILMS.JS — ambient campaign films
   - picks the portrait cut on phones, landscape elsewhere
   - loads a film only when it approaches the viewport
   - plays while visible, pauses off-screen
   - honours reduced-motion / data-saver (poster image only)
   - Pause / Play control per film
   ===================================================================== */
(function () {
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const isPhone = () => window.matchMedia("(max-width: 860px)").matches;

  function pickSource(video) {
    const mobile = video.dataset.srcMobile;
    return isPhone() && mobile ? mobile : video.dataset.srcDesktop;
  }

  function pickPoster(video) {
    if (isPhone() && video.dataset.posterMobile) video.poster = video.dataset.posterMobile;
    else if (!video.getAttribute("poster") && video.dataset.posterDesktop) video.poster = video.dataset.posterDesktop;
  }

  function load(video) {
    if (video.dataset.loaded) return;
    const src = pickSource(video);
    if (!src) return;
    video.dataset.loaded = "1";
    video.src = src;
    video.load();
  }

  function setToggle(video, paused) {
    document.querySelectorAll(`[data-film-toggle="${video.id}"]`).forEach(btn => {
      btn.classList.toggle("is-paused", paused);
      btn.textContent = paused ? "Play" : "Pause";
      btn.setAttribute("aria-label", (paused ? "Play " : "Pause ") + "film");
    });
  }

  function init() {
    const films = Array.from(document.querySelectorAll("video.ps-film"));
    if (!films.length) return;

    films.forEach(video => {
      video.muted = true;
      video.setAttribute("muted", "");
      pickPoster(video);
    });

    if (reduceMotion || saveData) {
      films.forEach(video => setToggle(video, true));
      document.querySelectorAll("[data-film-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          const video = document.getElementById(btn.dataset.filmToggle);
          if (!video) return;
          load(video);
          if (video.paused) { video.play().catch(() => {}); setToggle(video, false); }
          else { video.pause(); video.dataset.userPaused = "1"; setToggle(video, true); }
        });
      });
      return;
    }

    const playIfAllowed = video => {
      if (video.dataset.userPaused) return;
      load(video);
      const p = video.play();
      if (p && p.catch) p.catch(() => setToggle(video, true));
    };

    if ("IntersectionObserver" in window) {
      const nearObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) load(e.target); });
      }, { rootMargin: "600px 0px" });
      const playObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) playIfAllowed(e.target);
          else if (!e.target.paused) e.target.pause();
        });
      }, { threshold: 0.2 });
      films.forEach(v => { nearObs.observe(v); playObs.observe(v); });
    } else {
      films.forEach(playIfAllowed);
    }

    films.forEach(video => {
      video.addEventListener("play", () => setToggle(video, false));
      video.addEventListener("pause", () => { if (video.dataset.userPaused) setToggle(video, true); });
    });

    document.querySelectorAll("[data-film-toggle]").forEach(btn => {
      btn.addEventListener("click", () => {
        const video = document.getElementById(btn.dataset.filmToggle);
        if (!video) return;
        if (video.paused) {
          delete video.dataset.userPaused;
          playIfAllowed(video);
        } else {
          video.dataset.userPaused = "1";
          video.pause();
          setToggle(video, true);
        }
      });
    });

    document.addEventListener("visibilitychange", () => {
      films.forEach(v => { if (document.hidden && !v.paused) v.pause(); });
    });
  }

  /* Store dashboard overrides: an uploaded hero video replaces the film;
     an uploaded hero image (without a video) replaces the film with that still. */
  function applyHeroSettings(s) {
    s = s || {};
    const video = document.getElementById("heroFilm");
    const img = document.getElementById("heroBannerImg");
    if (!video) return;
    if (s.hero_video) {
      if (video.dataset.srcDesktop !== s.hero_video) {
        video.dataset.srcDesktop = s.hero_video;
        delete video.dataset.srcMobile;
        delete video.dataset.loaded;
        if (s.hero_image) video.poster = s.hero_image;
        load(video);
        video.play().catch(() => {});
      }
      video.hidden = false;
      if (img) img.hidden = true;
    } else if (s.hero_image) {
      video.pause();
      video.hidden = true;
      if (img) { img.src = s.hero_image; img.hidden = false; }
      document.querySelectorAll('[data-film-toggle="heroFilm"]').forEach(b => (b.hidden = true));
    }
  }
  document.addEventListener("store:settings-updated", e => applyHeroSettings(e && e.detail));
  try {
    const cached = localStorage.getItem("ps_cached_settings_v1");
    if (cached) applyHeroSettings(JSON.parse(cached));
  } catch (err) { /* storage unavailable */ }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
