(() => {
  let music = document.querySelector("#homepageBackgroundMusic");
  const requestedVolume = Number.parseFloat(document.body.dataset.backgroundVolume);
  const volume = Number.isFinite(requestedVolume) ? Math.max(0, Math.min(1, requestedVolume)) : 0.4;

  function startMusic() {
    if (!music || !music.paused || (music.ended && !music.loop)) return;
    music.play().catch(() => {
      // Autoplay may be blocked; retry after the next user gesture.
    });
  }

  window.setBackgroundMusic = (source, options = {}) => {
    if (music) {
      music.pause();
      music.currentTime = 0;
    }
    if (!source) {
      music = null;
      return;
    }
    if (!music) music = new Audio();
    const resolvedSource = new URL(source, document.baseURI).href;
    if (music.src !== resolvedSource) music.src = source;
    music.volume = volume;
    music.loop = options.loop !== false;
    music.preload = "auto";
    music.autoplay = true;
    music.playsInline = true;
    music.addEventListener("canplay", startMusic, { once: true });
    music.load();
    startMusic();
  };

  window.setBackgroundMusic(document.body.dataset.backgroundMusic);
  document.addEventListener("pointerdown", startMusic);
  document.addEventListener("keydown", startMusic);
  window.addEventListener("pageshow", startMusic);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") startMusic();
  });
})();
