// 取得所有頭髮按鈕
const hairItems = document.querySelectorAll(".hair-item");

// 監聽每一根頭髮
hairItems.forEach(function (hairItem) {
  hairItem.addEventListener("click", function (event) {
    // 阻止連結立即跳轉
    event.preventDefault();

    // 取得目前點擊的頭髮圖片
    const hairImage = hairItem.querySelector(".hair-image");

    // 取得原本設定的跳轉網址
    const targetPage = hairItem.getAttribute("href");

    // 避免重複點擊
    if (hairItem.classList.contains("is-pulling")) {
      return;
    }

    // 加入拔頭髮動畫
    hairItem.classList.add("is-pulling");

    // 動畫結束後跳轉頁面
    setTimeout(function () {
      window.location.href = targetPage;
    }, 800);
  });
});

// 滑鼠移到角落貓咪時播放專案中的貓叫音檔。
const catButton = document.querySelector(".easter-egg-button");
const catMeowAudio = new Audio("./mp3/cat1a.mp3");
catMeowAudio.preload = "auto";

function playCatMeow() {
  if (!catMeowAudio.paused) return;
  catMeowAudio.currentTime = 0;
  catMeowAudio.play().catch(() => {
    // 音效被瀏覽器封鎖時，保留貓咪按鈕與彈跳效果。
  });
}

if (catButton) {
  catButton.addEventListener("mouseenter", playCatMeow);
  // 點擊也觸發一次，讓封鎖自動播放的瀏覽器取得使用者操作授權。
  catButton.addEventListener("pointerdown", playCatMeow);
  let isNavigatingToEasterEgg = false;
  catButton.addEventListener("click", (event) => {
    event.preventDefault();
    if (isNavigatingToEasterEgg) return;
    isNavigatingToEasterEgg = true;
    const goToEasterEgg = () => { window.location.href = catButton.href; };

    if (!catMeowAudio.paused) {
      catMeowAudio.addEventListener("ended", goToEasterEgg, { once: true });
      return;
    }

    catMeowAudio.currentTime = 0;
    catMeowAudio.addEventListener("ended", goToEasterEgg, { once: true });
    catMeowAudio.play().catch(() => {
      catMeowAudio.removeEventListener("ended", goToEasterEgg);
      goToEasterEgg();
    });
  });
}

document.querySelectorAll(".home-secondary-button").forEach((button) => {
  button.addEventListener("click", (event) => {
    if (button.classList.contains("is-sliding")) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    button.classList.add("is-sliding");
    const image = document.createElement("img");
    image.className = "home-action-flight";
    image.src = button.dataset.slideImage;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    const initialDestination = button.getBoundingClientRect();
    image.style.left = `${initialDestination.left + initialDestination.width / 2}px`;
    image.style.top = `calc(100vh + 40vh)`;
    document.body.append(image);
    image.addEventListener("load", () => {
      const destination = button.getBoundingClientRect();
      void image.offsetWidth;
      requestAnimationFrame(() => {
        const offsetY = Number(button.dataset.slideOffsetY) || 0;
        image.style.top = `${destination.top + destination.height / 2 + offsetY}px`;
      });
      window.setTimeout(() => {
        window.location.href = button.href;
      }, 850);
    }, { once: true });
    image.addEventListener("error", () => {
      window.location.href = button.href;
    }, { once: true });
  });
});
