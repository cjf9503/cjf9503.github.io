(function () {
  const AXIS_THRESHOLD = 0.45;
  const buttonState = new Map();
  let navIndex = -1;
  let navDirectionTime = 0;
  let keyboardOpen = false;
  let keyboardIndex = 0;
  let keyboardInput = null;
  let keyboardButtons = [];
  let statusElement = null;
  let pressedStickDirections = new Set();
  let yButtonHeld = false;

  const style = document.createElement("style");
  style.textContent = `
    #gamepadStatus {
      position: fixed; right: 14px; bottom: 14px; z-index: 10000;
      padding: 7px 12px; border-radius: 999px;
      background: rgba(29, 25, 23, 0.82); color: #fff;
      font: 700 13px/1.2 "Noto Sans TC", sans-serif;
      pointer-events: none; opacity: 0; transition: opacity .2s;
    }
    #gamepadStatus.is-visible { opacity: 1; }
    #gamepadStatus.is-connected::before { content: ""; display: inline-block;
      width: 8px; height: 8px; margin-right: 7px; border-radius: 50%;
      background: #67c98a; }
    #gamepadVirtualKeyboard {
      position: fixed; left: 50%; bottom: 24px; z-index: 10001;
      width: min(520px, calc(100vw - 24px)); transform: translateX(-50%);
      padding: 14px; border: 3px solid #24201d; border-radius: 16px;
      background: rgba(255, 248, 226, 0.98); box-shadow: 0 12px 40px rgba(0,0,0,.35);
    }
    #gamepadVirtualKeyboard[hidden] { display: none; }
    .gamepad-keyboard-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
    .gamepad-keyboard-key {
      min-height: 44px; border: 2px solid #827568; border-radius: 8px;
      background: #fff; color: #24201d; font: 700 18px sans-serif;
    }
    .gamepad-keyboard-key.is-selected {
      outline: var(--gamepad-selection-outline-width) solid #692f3256;
      outline-offset: 0.4px;
      transform: scale(1.04);
    }
    .gamepad-keyboard-actions { display: flex; gap: 8px; margin-top: 8px; }
    .gamepad-keyboard-actions .gamepad-keyboard-key { flex: 1; }
    :root {
      /* 調整此數值可修改搖桿選取框粗細。 */
      --gamepad-selection-outline-width: 2px;
    }
    .gamepad-selected {
      outline: var(--gamepad-selection-outline-width) solid #692f32 !important;
      outline-offset: 3px;
    }
  `;
  document.head.appendChild(style);

  statusElement = document.createElement("div");
  statusElement.id = "gamepadStatus";
  statusElement.textContent = "等待搖桿連接";
  document.body.appendChild(statusElement);

  function createVirtualKeyboard() {
    const keyboard = document.createElement("section");
    keyboard.id = "gamepadVirtualKeyboard";
    keyboard.hidden = true;
    keyboard.setAttribute("aria-label", "搖桿虛擬鍵盤");
    const grid = document.createElement("div");
    grid.className = "gamepad-keyboard-grid";
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((letter) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gamepad-keyboard-key";
      button.textContent = letter;
      button.addEventListener("click", () => insertKeyboardText(letter));
      grid.appendChild(button);
    });
    keyboard.appendChild(grid);
    const actions = document.createElement("div");
    actions.className = "gamepad-keyboard-actions";
    [
      [
        "刪除",
        () => {
          if (keyboardInput) {
            keyboardInput.value = keyboardInput.value.slice(0, -1);
            keyboardInput.dispatchEvent(new Event("input", { bubbles: true }));
          }
        },
      ],
      ["空格", () => insertKeyboardText(" ")],
      ["完成", closeVirtualKeyboard],
    ].forEach(([text, action]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gamepad-keyboard-key";
      button.textContent = text;
      button.addEventListener("click", action);
      actions.appendChild(button);
    });
    keyboard.appendChild(actions);
    document.body.appendChild(keyboard);
  }

  function insertKeyboardText(text) {
    if (!keyboardInput) return;
    keyboardInput.value += text;
    keyboardInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function openVirtualKeyboard(input) {
    if (!document.querySelector("#gamepadVirtualKeyboard"))
      createVirtualKeyboard();
    keyboardInput = input;
    keyboardOpen = true;
    keyboardIndex = 0;
    const keyboard = document.querySelector("#gamepadVirtualKeyboard");
    keyboard.hidden = false;
    keyboardButtons = [...keyboard.querySelectorAll(".gamepad-keyboard-key")];
    updateKeyboardSelection();
  }

  function closeVirtualKeyboard() {
    const keyboard = document.querySelector("#gamepadVirtualKeyboard");
    if (keyboard) keyboard.hidden = true;
    keyboardOpen = false;
    keyboardButtons.forEach((button) => button.classList.remove("is-selected"));
  }

  function updateKeyboardSelection() {
    keyboardButtons.forEach((button, index) => {
      button.classList.toggle("is-selected", index === keyboardIndex);
    });
  }

  function dispatchKey(key, code, down) {
    document.dispatchEvent(
      new KeyboardEvent(down ? "keydown" : "keyup", {
        key,
        code,
        bubbles: true,
        cancelable: true,
      }),
    );
  }

  function getInteractiveElements() {
    return [
      ...document.querySelectorAll(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])",
      ),
    ].filter((element) => {
      if (element.closest("[hidden]")) return false;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
  }

  function updateNavigation() {
    const elements = getInteractiveElements();
    if (!elements.length) return;
    if (navIndex >= elements.length) navIndex = elements.length - 1;
    if (navIndex < 0) navIndex = 0;
    elements.forEach((element) => element.classList.remove("gamepad-selected"));
    elements[navIndex].classList.add("gamepad-selected");
    elements[navIndex].focus({ preventScroll: true });
  }

  function navigate(direction) {
    const elements = getInteractiveElements();
    if (!elements.length) return;
    navIndex = navIndex < 0 ? 0 : navIndex;
    if (direction === "left" || direction === "up") {
      navIndex = (navIndex - 1 + elements.length) % elements.length;
    } else {
      navIndex = (navIndex + 1) % elements.length;
    }
    updateNavigation();
  }

  function activateFocused() {
    if (keyboardOpen) return;
    const gameArea = document.querySelector("#gameArea");
    if (gameArea?.classList.contains("is-playing")) {
      dispatchKey(" ", "Space", true);
      return;
    }
    const startButton = document.querySelector("#startButton");
    if (startButton && !startButton.closest("[hidden]")) {
      startButton.click();
      return;
    }
    const elements = getInteractiveElements();
    const element = elements[navIndex] || document.activeElement;
    if (element?.matches("input")) {
      openVirtualKeyboard(element);
    } else if (element && typeof element.click === "function") {
      element.click();
    }
  }

  function releaseAllStickKeys() {
    ["w", "a", "s", "d"].forEach((key) => {
      if (pressedStickDirections.has(key)) {
        dispatchKey(key, `Key${key.toUpperCase()}`, false);
      }
    });
    pressedStickDirections.clear();
  }

  function handleGameStick(gamepad) {
    const gameArea = document.querySelector("#gameArea");
    if (!gameArea?.classList.contains("is-playing")) {
      releaseAllStickKeys();
      return;
    }
    const x = gamepad.axes[0] || 0;
    const y = gamepad.axes[1] || 0;
    const nextDirections = new Set();
    if (x < -AXIS_THRESHOLD) nextDirections.add("a");
    if (x > AXIS_THRESHOLD) nextDirections.add("d");
    if (y < -AXIS_THRESHOLD) nextDirections.add("w");
    if (y > AXIS_THRESHOLD) nextDirections.add("s");
    if (gamepad.buttons[14]?.pressed) nextDirections.add("a");
    if (gamepad.buttons[15]?.pressed) nextDirections.add("d");
    if (gamepad.buttons[12]?.pressed) nextDirections.add("w");
    if (gamepad.buttons[13]?.pressed) nextDirections.add("s");
    pressedStickDirections.forEach((key) => {
      if (!nextDirections.has(key))
        dispatchKey(key, `Key${key.toUpperCase()}`, false);
    });
    nextDirections.forEach((key) => {
      if (!pressedStickDirections.has(key)) {
        dispatchKey(key, `Key${key.toUpperCase()}`, true);
      }
    });
    pressedStickDirections = nextDirections;
  }

  function handleGamepadButton(gamepad, index, pressed) {
    const key = `${gamepad.index}-${index}`;
    const previous = buttonState.get(key) || false;
    buttonState.set(key, pressed);
    return pressed && !previous;
  }

  function handleButtons(gamepad) {
    if (handleGamepadButton(gamepad, 0, gamepad.buttons[0]?.pressed)) {
      if (keyboardOpen) {
        keyboardButtons[keyboardIndex]?.click();
      } else {
        activateFocused();
      }
    }
    if (handleGamepadButton(gamepad, 1, gamepad.buttons[1]?.pressed)) {
      if (keyboardOpen) {
        if (keyboardInput) {
          keyboardInput.value = keyboardInput.value.slice(0, -1);
          keyboardInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } else {
        document.querySelector(".back-button, .intro-back")?.click();
      }
    }
    if (handleGamepadButton(gamepad, 2, gamepad.buttons[2]?.pressed)) {
      if (keyboardOpen) closeVirtualKeyboard();
      else navigate("left");
    }
    if (handleGamepadButton(gamepad, 3, gamepad.buttons[3]?.pressed)) {
      if (keyboardOpen) {
        closeVirtualKeyboard();
      } else {
        const gameArea = document.querySelector("#gameArea");
        if (!gameArea?.classList.contains("is-playing")) navigate("right");
      }
    }
    if (handleGamepadButton(gamepad, 4, gamepad.buttons[4]?.pressed))
      navigate("left");
    if (handleGamepadButton(gamepad, 5, gamepad.buttons[5]?.pressed))
      navigate("right");
    if (handleGamepadButton(gamepad, 9, gamepad.buttons[9]?.pressed)) {
      if (keyboardOpen) closeVirtualKeyboard();
      else if (
        document.querySelector("#startButton") &&
        document
          .querySelector("#gameArea")
          ?.classList.contains("is-playing") === false
      ) {
        document.querySelector("#startButton").click();
      } else {
        document.querySelector("#introStart, #selectButton")?.click();
      }
    }
  }

  function onDpadNavigation(gamepad) {
    if (keyboardOpen) {
      const columns = 7;
      const now = performance.now();
      if (now - navDirectionTime < 160) return;
      if (gamepad.buttons[12]?.pressed)
        keyboardIndex = Math.max(0, keyboardIndex - columns);
      else if (gamepad.buttons[13]?.pressed)
        keyboardIndex = Math.min(
          keyboardButtons.length - 1,
          keyboardIndex + columns,
        );
      else if (gamepad.buttons[14]?.pressed)
        keyboardIndex = Math.max(0, keyboardIndex - 1);
      else if (gamepad.buttons[15]?.pressed)
        keyboardIndex = Math.min(keyboardButtons.length - 1, keyboardIndex + 1);
      else return;
      navDirectionTime = now;
      updateKeyboardSelection();
      return;
    }
    const gameArea = document.querySelector("#gameArea");
    if (gameArea?.classList.contains("is-playing")) return;
    const now = performance.now();
    if (now - navDirectionTime < 180) return;
    if (
      gamepad.buttons[12]?.pressed ||
      (gamepad.axes[1] || 0) < -AXIS_THRESHOLD
    ) {
      navigate("up");
      navDirectionTime = now;
    } else if (
      gamepad.buttons[13]?.pressed ||
      (gamepad.axes[1] || 0) > AXIS_THRESHOLD
    ) {
      navigate("down");
      navDirectionTime = now;
    } else if (
      gamepad.buttons[14]?.pressed ||
      (gamepad.axes[0] || 0) < -AXIS_THRESHOLD
    ) {
      navigate("left");
      navDirectionTime = now;
    } else if (
      gamepad.buttons[15]?.pressed ||
      (gamepad.axes[0] || 0) > AXIS_THRESHOLD
    ) {
      navigate("right");
      navDirectionTime = now;
    }
  }

  function poll() {
    const gamepads = navigator.getGamepads
      ? [...navigator.getGamepads()].filter(Boolean)
      : [];
    if (gamepads.length) {
      statusElement.classList.add("is-visible", "is-connected");
      statusElement.textContent = `搖桿已連接：${gamepads[0].id}`;
      handleGameStick(gamepads[0]);
      handleButtons(gamepads[0]);
      onDpadNavigation(gamepads[0]);
      const gameArea = document.querySelector("#gameArea");
      if (gameArea?.classList.contains("is-playing")) {
        if (gamepads[0].buttons[3]?.pressed && !yButtonHeld) {
          yButtonHeld = true;
          dispatchKey("p", "KeyP", true);
        } else if (!gamepads[0].buttons[3]?.pressed && yButtonHeld) {
          yButtonHeld = false;
          dispatchKey("p", "KeyP", false);
        }
      } else if (!gamepads[0].buttons[3]?.pressed) {
        yButtonHeld = false;
      }
    } else {
      statusElement.classList.remove("is-connected");
      statusElement.classList.add("is-visible");
      statusElement.textContent = "等待搖桿連接";
      releaseAllStickKeys();
    }
    requestAnimationFrame(poll);
  }

  window.addEventListener("gamepadconnected", (event) => {
    statusElement.classList.add("is-visible", "is-connected");
    statusElement.textContent = `搖桿已連接：${event.gamepad.id}`;
  });
  window.addEventListener("gamepaddisconnected", () => {
    releaseAllStickKeys();
  });
  document.addEventListener("DOMContentLoaded", updateNavigation);
  window.addEventListener("load", updateNavigation);

  createVirtualKeyboard();
  poll();
})();
