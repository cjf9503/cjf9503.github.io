(() => {
  const storageKey = "whiteHairGameRecords";
  let records = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      records = saved.filter((record) => record && typeof record.name === "string" &&
        typeof record.character === "string" && Number.isFinite(Number(record.seconds)) &&
        typeof record.createdAt === "number");
    }
  } catch {
    records = [];
  }

  document.querySelectorAll(".role-ranking").forEach((section) => {
    const character = section.dataset.character;
    const status = section.querySelector(".ranking-status");
    const list = section.querySelector(".ranking-list");
    const roleRecords = records
      .filter((record) => record.character === character)
      .sort((first, second) => Number(first.seconds) - Number(second.seconds) || first.createdAt - second.createdAt);

    status.textContent = roleRecords.length < 3
      ? `目前有 ${roleRecords.length} 筆遊玩紀錄，再累積 ${3 - roleRecords.length} 筆即可開放排名。`
      : `共 ${roleRecords.length} 筆遊玩紀錄`;
    if (roleRecords.length === 0) return;
    list.hidden = false;
    roleRecords.slice(0, 10).forEach((record, index) => {
      const row = document.createElement("li");
      const rank = document.createElement("span");
      const name = document.createElement("span");
      const seconds = document.createElement("strong");
      rank.className = "ranking-rank";
      name.className = "ranking-name";
      seconds.className = "ranking-time";
      rank.textContent = roleRecords.length >= 3 ? `${index + 1} 名` : "待排名";
      name.textContent = record.name;
      seconds.textContent = `${Number(record.seconds)} 秒`;
      row.append(rank, name, seconds);
      list.append(row);
    });
  });
})();
