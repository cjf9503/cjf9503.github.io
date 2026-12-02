/* =========================
   取得 HTML 元素
========================= */

const cards = document.querySelectorAll(".character-card");

const track = document.querySelector("#carouselTrack");

const prevButton = document.querySelector("#prevButton");
const nextButton = document.querySelector("#nextButton");

const selectButton = document.querySelector("#selectButton");

const characterHint = document.querySelector("#characterHint");

/* =========================
   遊戲變數
========================= */

// 目前選擇的角色
let currentIndex = 0;

// 角色總數
const totalCharacters = cards.length;

// 角色與專屬遊戲頁面的對應
const characterPages = {
  student: "./game-intro.html?role=student",
  worker: "./game-intro.html?role=worker",
  homeless: "./game-intro.html?role=homeless",
};

/* =========================
   更新角色畫面
========================= */

function updateCarousel() {
  // 更新每張角色卡片
  cards.forEach(function (card, index) {
    card.classList.remove("active");

    if (index === currentIndex) {
      card.classList.add("active");
    }
  });

  // 計算輪播位置
  const cardWidth = cards[0].offsetWidth;

  const windowWidth = document.querySelector(".carousel-window").offsetWidth;

  const moveDistance =
    currentIndex * cardWidth - windowWidth / 2 + cardWidth / 2;

  track.style.transform = `translateX(-${moveDistance}px)`;

  // 更新角色名稱
  const selectedName = cards[currentIndex].querySelector("h2").textContent;

  characterHint.textContent = "目前選擇：" + selectedName;
}

/* =========================
   切換上一個角色
========================= */

function previousCharacter() {
  currentIndex = Math.max(0, currentIndex - 1);

  updateCarousel();
}

/* =========================
   切換下一個角色
========================= */

function nextCharacter() {
  currentIndex = Math.min(totalCharacters - 1, currentIndex + 1);

  updateCarousel();
}

/* =========================
   選擇角色
========================= */

function selectCharacter() {
  const selectedCard = cards[currentIndex];

  const targetPage = characterPages[selectedCard.dataset.character];

  if (!targetPage) {
    return;
  }

  // 前往該角色的遊戲頁面
  window.location.href = targetPage;
}

/* =========================
   點擊角色圖片
========================= */

cards.forEach(function (card, index) {
  card.addEventListener("click", function () {
    // 先切換到點擊的角色
    currentIndex = index;

    updateCarousel();

    // 選擇角色並進入遊戲
    selectCharacter();
  });
});

/* =========================
   左右按鈕
========================= */

prevButton.addEventListener("click", previousCharacter);

nextButton.addEventListener("click", nextCharacter);

/* =========================
   選擇按鈕
========================= */

selectButton.addEventListener("click", selectCharacter);

/* =========================
   鍵盤操作
========================= */

document.addEventListener("keydown", function (event) {
  // 左方向鍵
  if (event.key === "ArrowLeft") {
    event.preventDefault();

    previousCharacter();
  }

  // 右方向鍵
  else if (event.key === "ArrowRight") {
    event.preventDefault();

    nextCharacter();
  }

  // 空白鍵選擇角色
  else if (event.code === "Space") {
    event.preventDefault();

    selectCharacter();
  }
});

/* =========================
   初始化
========================= */

updateCarousel();
