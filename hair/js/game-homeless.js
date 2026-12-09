// 流浪漢難度：黑髮最多，白髮持續漂移，增加尋找難度。
startHairGame({
  blackHairs: 156,
  timeLimitSeconds: 100,
  hairPattern: "sparse-down",
  // 髮長以遊戲區高度比例計算，可調整此範圍微調毛髮長度。
  hairLengthMin: 0.88,
  hairLengthMax: 0.127,
  selectorStartYRatio: 0.72,
  clawReachBottom: true,
  clawReachLengthRatio: 0.92,
  handTipOffsetRatio: 0.39, // 指尖朝上時的對位偏移比例。
  hairRootAnchored: true,
  whiteHairSelectionRadius: 12,
  prioritizeWhiteHairWhenOverlapped: true,
  whiteHairDodgeOnContact: true,
  whiteHairDrift: true,
  whiteHairOpacity: 0.88,
  characterName: "流浪漢角色",
  baseImage: "./img/流浪漢.png",
  wrongImage: "./img/homeless_wrong.png",
  correctImage: "./img/homeless_right.png",
  wrongHairAudio: "./mp3/痛二.mp3",
});
