// 大學生難度：黑髮增加，白髮亮度降低，辨識難度中等。
startHairGame({
  blackHairs: 60,
  timeLimitSeconds: 60,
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
  whiteHairOpacity: 0.76,
  characterName: "大學生角色",
  baseImage: "./img/大學生.png",
  wrongImage: "./img/student_wrong.png",
  correctImage: "./img/student_right.png",
  wrongHairAudio: "./mp3/痛一.mp3",
});
