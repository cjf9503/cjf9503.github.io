(() => {
  const title = document.querySelector("#homeTitle");
  const subtitle = document.querySelector("#homeSubtitle");
  if (!title || !subtitle) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const characterDelay = 70;
  const characterDuration = 40;
  const titleCharacterCount = [...title.textContent.trim()].length;
  const textNodes = [title, subtitle];
  let reassembleTimer = null;

  textNodes.forEach((node) => {
    const text = node.textContent.trim();
    const characters = [...text].map((character, index) => {
      const span = document.createElement("span");
      span.className = "title-character";
      span.textContent = character;
      if (node === title && !prefersReducedMotion) {
        span.style.setProperty("--type-delay", `${index * characterDelay}ms`);
      }
      const centerOffset = index - (text.length - 1) / 2;
      const direction = centerOffset < 0 ? -1 : 1;
      span.style.setProperty("--scatter-x", `${direction * (12 + Math.random() * 32)}px`);
      span.style.setProperty("--scatter-y", `${(Math.random() - 0.5) * 60}px`);
      span.style.setProperty("--scatter-rotate", `${(Math.random() - 0.5) * 50}deg`);
      return span;
    });
    node.replaceChildren(...characters);
    node.addEventListener("mouseenter", scatterTitle);
    node.addEventListener("focus", scatterTitle);
  });

  if (prefersReducedMotion) {
    document.body.classList.remove("home-intro-pending");
  } else {
    window.setTimeout(() => {
      document.body.classList.remove("home-intro-pending");
    }, titleCharacterCount * characterDelay + characterDuration);
  }

  function scatterTitle() {
    textNodes.forEach((node) => node.classList.add("is-scattered"));
    window.clearTimeout(reassembleTimer);
    reassembleTimer = window.setTimeout(() => textNodes.forEach((node) => node.classList.remove("is-scattered")), 660);
  }
})();
