// Adds mouse/pointer support for the always-visible Start and Select buttons
// on the web export, and keeps them hidden when the touch controller overlay
// is already showing its own Start/Select buttons.
(function () {
  "use strict";

  var controller = document.getElementById("controller");
  var bar = document.getElementById("webStartSelect");
  var startBtn = document.getElementById("webStartBtn");
  var selectBtn = document.getElementById("webSelectBtn");
  if (!controller || !bar || !startBtn || !selectBtn) return;

  function syncVisibility() {
    var touchControlsVisible =
      window.getComputedStyle(controller).display !== "none";
    bar.hidden = touchControlsVisible;
  }

  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(syncVisibility).observe(controller, {
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  }
  window.addEventListener("resize", syncVisibility);
  window.addEventListener(
    "touchstart",
    function () {
      window.requestAnimationFrame(syncVisibility);
    },
    { passive: true },
  );
  syncVisibility();

  function getEmulator() {
    // `emulator` is a top-level binding declared in script.js (a classic
    // script), shared through the page's global lexical environment.
    try {
      return typeof emulator !== "undefined" ? emulator : null;
    } catch (_err) {
      return null;
    }
  }

  function press(button, down) {
    var emu = getEmulator();
    if (!emu) return;
    if (button === "start") emu.setJoypStart(down);
    else emu.setJoypSelect(down);
  }

  function bindButton(el, button) {
    var activePointer = null;

    function release(event) {
      if (activePointer === null) return;
      if (
        event &&
        event.pointerId !== undefined &&
        event.pointerId !== activePointer
      ) {
        return;
      }
      activePointer = null;
      el.classList.remove("is-pressed");
      press(button, false);
    }

    el.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      activePointer = event.pointerId;
      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(event.pointerId);
        } catch (_err) {
          // Ignore capture failures; window-level release handles it.
        }
      }
      el.classList.add("is-pressed");
      press(button, true);
    });
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", function () {
      release();
    });
    el.addEventListener("contextmenu", function (event) {
      event.preventDefault();
    });

    if (!window.PointerEvent) {
      el.addEventListener("mousedown", function (event) {
        event.preventDefault();
        el.classList.add("is-pressed");
        press(button, true);
      });
      el.addEventListener("mouseup", function () {
        el.classList.remove("is-pressed");
        press(button, false);
      });
      el.addEventListener("mouseleave", function () {
        el.classList.remove("is-pressed");
        press(button, false);
      });
      el.addEventListener(
        "touchstart",
        function (event) {
          event.preventDefault();
          el.classList.add("is-pressed");
          press(button, true);
        },
        { passive: false },
      );
      el.addEventListener(
        "touchend",
        function (event) {
          event.preventDefault();
          el.classList.remove("is-pressed");
          press(button, false);
        },
        { passive: false },
      );
      el.addEventListener("touchcancel", function () {
        el.classList.remove("is-pressed");
        press(button, false);
      });
    }
  }

  bindButton(startBtn, "start");
  bindButton(selectBtn, "select");
})();
