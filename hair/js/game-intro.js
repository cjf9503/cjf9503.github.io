const levelGuides = {
  worker: {
    title: "上班族關卡", difficulty: "簡單難度",
    description: "白髮較容易辨認，黑髮數量較少，適合熟悉夾爪操作。",
    goal: "計時開始後，找出並夾取五根白頭髮。夾到黑頭髮會增加三秒。", game: "game-worker.html",
  },
  student: {
    title: "大學生關卡", difficulty: "中等難度",
    description: "黑髮比上班族關卡更多，請仔細找出白髮。",
    goal: "計時開始後，找出並夾取五根白頭髮。夾到黑頭髮會增加三秒。", game: "game-student.html",
  },
  homeless: {
    title: "流浪漢關卡", difficulty: "困難難度",
    description: "白髮會左右漂移，碰到夾爪時還會突然改變方向；黑髮也最多。",
    goal: "計時開始後，找出並夾取五根白頭髮。夾到黑頭髮會增加三秒。", game: "game-homeless.html",
  },
  cat: {
    title: "貓咪彩蛋關卡", difficulty: "特別關卡",
    description: "用夾爪拔短白毛，也可以伸手撫摸右側的小貓。",
    goal: "白色的小貓，是要拔白貓毛，還是...？",
    extra: "按住P鍵可以撫摸小貓。",
    game: "easter-egg.html", start: "開始彩蛋關卡",
  },
};

const role = new URLSearchParams(window.location.search).get("role") || "worker";
const guide = levelGuides[role] || levelGuides.worker;
document.title = `${guide.title}｜遊玩說明`;
document.querySelector("#introTitle").textContent = guide.title;
document.querySelector("#introDifficulty").textContent = guide.difficulty;
document.querySelector("#introDescription").textContent = guide.description;
document.querySelector("#introGoal").textContent = guide.goal;
const extra = document.querySelector("#introExtra");
if (guide.extra) {
  extra.textContent = guide.extra;
  extra.hidden = false;
}
document.querySelector("#introBack").href = `./${guide.back || "character.html"}`;
const start = document.querySelector("#introStart");
start.href = `./${guide.game}?start=1`;
start.textContent = guide.start || "了解了，開始遊戲";

