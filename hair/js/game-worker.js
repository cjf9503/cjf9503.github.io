// 上班族關卡：五根黑髮，限時三十秒，白髮較亮且容易辨認。
startHairGame({
  blackHairs: 5,
  timeLimitSeconds: 30,
  hairPattern: "scalp-edge",
  hairLengthMin: 0.16,
  hairLengthMax: 0.26,
  selectorStartYRatio: 0.72,
  clawReachBottom: true,
  clawReachLengthRatio: 0.92,
  hairRootAnchored: true,
  whiteHairSelectionRadius: 12,
  whiteHairOpacity: 1,
  characterName: "上班族角色",
  baseImage: "./img/上班族.png",
  wrongImage: "./img/worker_wrong.png",
  correctImage: "./img/worker_right.png",
  wrongHairAudio: "./mp3/痛二.mp3",
});
