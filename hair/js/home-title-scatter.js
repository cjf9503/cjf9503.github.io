(() => {
  const title = document.querySelector("#homeTitle");
  const subtitle = document.querySelector("#homeSubtitle");
  if (!title || !subtitle) return;

  const textNodes = [title, subtitle];
  let reassembleTimer = null;
  textNodes.forEach((node) => {
    const text = node.textContent;
    const characters = [...text].map((character, index) => {
      const span = document.createElement("span");
      span.className = "title-character";
      span.textContent = character;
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

  function scatterTitle() {
    textNodes.forEach((node) => node.classList.add("is-scattered"));
    window.clearTimeout(reassembleTimer);
    reassembleTimer = window.setTimeout(() => textNodes.forEach((node) => node.classList.remove("is-scattered")), 660);
  }
})();
