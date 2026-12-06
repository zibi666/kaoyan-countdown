/* ─────────────────────────────────────────────
   考研倒计时 · 2026
   目标时刻使用带 +08:00 偏移的绝对时刻，
   与访客浏览器所在的本地时区无关。
   ───────────────────────────────────────────── */

(function () {
  "use strict";

  // 2026-12-19 08:30:00 北京时间（UTC+8）。
  // 这里必须保留 +08:00；不能写成不带偏移的本地时间字符串。
  var TARGET = new Date("2026-12-19T08:30:00+08:00");
  var TARGET_MS = TARGET.getTime();
  var TICK_MS = 280;
  var DAY_TICK_MS = 600;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var els = {
    heading: document.getElementById("heading"),
    clock: document.getElementById("clock"),
    days: document.getElementById("days"),
    dayValue: document.getElementById("day-value"),
    dayLabel: document.getElementById("day-label"),
    time: document.getElementById("time"),
    bjNow: document.getElementById("bj-now"),
    srStatus: document.getElementById("sr-status")
  };

  var slotNames = ["h0", "h1", "m0", "m1", "s0", "s1"];
  var slots = {};

  slotNames.forEach(function (name) {
    var slot = document.querySelector('[data-slot="' + name + '"]');
    if (!slot) return;
    slots[name] = slot;
    var digit = document.createElement("span");
    digit.className = "digit";
    digit.textContent = "";
    slot.appendChild(digit);
  });

  // 去掉模板换行产生的空白文本节点，让时分秒读数为连续文本。
  Array.prototype.slice.call(els.time.childNodes).forEach(function (node) {
    if (node.nodeType === 3 && !node.textContent.trim()) {
      els.time.removeChild(node);
    }
  });

  var beijingTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  var currentDayNode = els.dayValue;
  var lastDays = null;
  var lastAriaKey = "";
  var started = false;
  var entryDone = reduceMotion.matches;
  var tickTimer = null;

  if (!entryDone) {
    window.setTimeout(function () {
      entryDone = true;
    }, 900);
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function makeDigit(text, className) {
    var node = document.createElement("span");
    node.className = className;
    node.textContent = text;
    return node;
  }

  function removeChildrenExcept(parent, keep) {
    Array.prototype.slice.call(parent.children).forEach(function (node) {
      if (node !== keep) parent.removeChild(node);
    });
  }

  /* 单个数字槽：只替换发生变化的那一位，旧数向上、新数自下进入。 */
  function setSlot(slot, text, duration) {
    if (!slot) return;

    var current = slot.querySelector(".digit:not(.is-leaving)");
    if (!current) {
      current = makeDigit("", "digit");
      slot.appendChild(current);
    }

    if (current.textContent === text) return;

    if (!duration || reduceMotion.matches) {
      removeChildrenExcept(slot, current);
      current.textContent = text;
      current.classList.remove("is-entering", "is-leaving");
      current.style.animationDuration = "";
      return;
    }

    removeChildrenExcept(slot, current);

    var next = makeDigit(text, "digit is-entering");
    next.style.animationDuration = duration + "ms";

    current.classList.add("is-leaving");
    current.style.animationDuration = duration + "ms";
    slot.appendChild(next);

    var previous = current;
    window.setTimeout(function () {
      if (previous.parentNode === slot) slot.removeChild(previous);
      next.classList.remove("is-entering");
      next.style.animationDuration = "";
    }, duration + 20);
  }

  /* 天数整块做 600ms 的遮罩替换。 */
  function setDays(value, duration) {
    var text = String(value);
    if (currentDayNode.textContent === text) return;

    if (!duration || reduceMotion.matches) {
      removeChildrenExcept(els.days, currentDayNode);
      currentDayNode.textContent = text;
      currentDayNode.classList.remove("is-entering", "is-leaving");
      currentDayNode.style.animationDuration = "";
      return;
    }

    removeChildrenExcept(els.days, currentDayNode);

    var next = makeDigit(text, "day-number is-entering");
    // 让当前天数节点始终保留 id，过渡期间旧节点暂时让出。
    currentDayNode.removeAttribute("id");
    next.id = "day-value";
    next.style.animationDuration = duration + "ms";

    currentDayNode.classList.add("is-leaving");
    currentDayNode.style.animationDuration = duration + "ms";
    els.days.appendChild(next);

    var previous = currentDayNode;
    currentDayNode = next;
    els.dayValue = next;

    window.setTimeout(function () {
      if (previous.parentNode === els.days) els.days.removeChild(previous);
      next.classList.remove("is-entering");
      next.style.animationDuration = "";
    }, duration + 20);
  }

  function setTimeDigits(hours, minutes, seconds, animate) {
    var h = pad2(hours);
    var m = pad2(minutes);
    var s = pad2(seconds);
    var duration = animate ? TICK_MS : 0;

    setSlot(slots.h0, h.charAt(0), duration);
    setSlot(slots.h1, h.charAt(1), duration);
    setSlot(slots.m0, m.charAt(0), duration);
    setSlot(slots.m1, m.charAt(1), duration);
    setSlot(slots.s0, s.charAt(0), duration);
    setSlot(slots.s1, s.charAt(1), duration);
  }

  function sinkDayLabel() {
    if (reduceMotion.matches || !els.dayLabel) return;
    els.dayLabel.classList.remove("is-sinking");
    // 强制重排，保证相邻两次日切都能重新播放
    void els.dayLabel.offsetWidth;
    els.dayLabel.classList.add("is-sinking");
    window.setTimeout(function () {
      els.dayLabel.classList.remove("is-sinking");
    }, DAY_TICK_MS + 20);
  }

  /* 读屏只在小时变化和日切时更新，不逐秒播报。 */
  function updateAria(days, hours, isStarted) {
    var key = isStarted ? "started" : days + ":" + hours;
    if (key === lastAriaKey) return;
    lastAriaKey = key;

    if (isStarted) {
      els.srStatus.textContent = "2026 年考研已开考。";
    } else {
      els.srStatus.textContent =
        "距离 2026 年考研开考还有 " + days + " 天 " + hours + " 小时。";
    }
  }

  function markStarted() {
    if (started) return;
    started = true;
    document.body.classList.add("is-started");
    els.heading.textContent = "已开考";
    document.title = "已开考 · 2026 考研";
    els.clock.setAttribute("aria-label", "2026 年考研已开考");
    updateAria(0, 0, true);
  }

  function render(instant) {
    var now = Date.now();
    var diff = TARGET_MS - now;
    var isStarted = diff <= 0;

    // 到期后一律按 0 处理，绝不出现负数。
    var total = isStarted ? 0 : Math.floor(diff / 1000);
    if (total < 0) total = 0;

    // 用剩余总秒数取整到天：每天北京时间 08:30 自然减一。
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;

    var animate =
      !instant && entryDone && !document.hidden && !reduceMotion.matches;
    var dayDecreased = lastDays !== null && days < lastDays;

    if (isStarted) markStarted();

    setDays(days, animate && dayDecreased ? DAY_TICK_MS : 0);
    if (dayDecreased && animate) sinkDayLabel();
    setTimeDigits(hours, minutes, seconds, animate);

    lastDays = days;
    updateAria(days, hours, isStarted);
    els.bjNow.textContent = beijingTime.format(new Date(now));
  }

  function clearTick() {
    if (tickTimer !== null) {
      window.clearTimeout(tickTimer);
      tickTimer = null;
    }
  }

  /* 对齐到下一整秒之后再更新，留极小余量确保已经跨过秒边界。 */
  function scheduleTick() {
    clearTick();
    var now = Date.now();
    var delay = 1000 - (now % 1000);
    if (delay < 1) delay = 1;
    tickTimer = window.setTimeout(function () {
      tickTimer = null;
      render(false);
      scheduleTick();
    }, delay + 10);
  }

  // 首次 render 用即时模式：在入场动画开始前写入正确剩余，不播放数位动画。
  render(true);
  // 数字已就位，移除首帧占位保护，随后由 CSS 做淡入上移。
  document.documentElement.classList.remove("is-booting");
  scheduleTick();

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      // 后台不再保留过期计时器，回前台时重新按 Date.now() 对齐。
      clearTick();
      return;
    }
    // 回到页面时直接显示正确值，不补播一长串数位动画。
    render(true);
    scheduleTick();
  });

  // 往返缓存（bfcache）或从后台恢复时同样立即校准。
  window.addEventListener("pageshow", function () {
    render(true);
    scheduleTick();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function () {
      render(true);
      scheduleTick();
    });
  }
})();
