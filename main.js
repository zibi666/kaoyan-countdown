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

  var els = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
    lede: document.getElementById("lede"),
    clock: document.getElementById("clock"),
    bjNow: document.getElementById("bj-now"),
    srStatus: document.getElementById("sr-status"),
    liveDot: document.querySelector(".live-dot")
  };

  var beijingTime = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  var lastRendered = null;
  var lastMinuteKey = "";
  var started = false;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function setText(el, text) {
    if (el && el.textContent !== text) {
      el.textContent = text;
    }
  }

  function markStarted() {
    if (started) return;
    started = true;
    document.body.classList.add("is-started");
    setText(els.lede, "开考了，加油");
    document.title = "考研已开考 · 加油";
    if (els.clock) {
      els.clock.setAttribute("aria-label", "2026 年考研已开考");
    }
    if (els.liveDot) {
      els.liveDot.style.animation = "none";
    }
  }

  function render() {
    var now = Date.now();
    var diff = TARGET.getTime() - now;

    if (diff <= 0) {
      markStarted();
      setText(els.days, "00");
      setText(els.hours, "00");
      setText(els.minutes, "00");
      setText(els.seconds, "00");
      setText(els.srStatus, "2026 年考研已开考，加油。");
    } else {
      // 向下取整到整秒：剩余不足 1 秒时显示 1 秒，到点后归零。
      var total = Math.floor(diff / 1000);
      var days = Math.floor(total / 86400);
      var hours = Math.floor((total % 86400) / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var seconds = total % 60;

      setText(els.days, pad2(days));
      setText(els.hours, pad2(hours));
      setText(els.minutes, pad2(minutes));
      setText(els.seconds, pad2(seconds));

      if (seconds !== lastRendered && els.seconds) {
        els.seconds.classList.remove("tick");
        // 强制重排，让每秒的微弱呼吸动画重新播放
        void els.seconds.offsetWidth;
        els.seconds.classList.add("tick");
      }
      lastRendered = seconds;

      var minuteKey = days + ":" + hours + ":" + minutes;
      if (minuteKey !== lastMinuteKey) {
        lastMinuteKey = minuteKey;
        setText(
          els.srStatus,
          "距离 2026 年考研开考还有 " +
            days + " 天 " + hours + " 小时 " + minutes + " 分钟。"
        );
      }
    }

    setText(els.bjNow, beijingTime.format(new Date(now)));
  }

  render();
  window.setInterval(render, 250);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) render();
  });

  /* ── 飘雪：极慢、极淡，不干扰读数 ──────── */

  (function snow() {
    var canvas = document.getElementById("snow");
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dpr = 1;
    var width = 0;
    var height = 0;
    var flakes = [];
    var rafId = 0;
    var lastTime = 0;

    function makeFlake(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -6,
        r: 0.5 + Math.random() * 1.55,
        speed: 7 + Math.random() * 17,
        drift: 4 + Math.random() * 11,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.3
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.min(110, Math.max(38, Math.round((width * height) / 16000)));
      flakes = [];
      for (var i = 0; i < count; i++) {
        flakes.push(makeFlake(true));
      }

      drawStatic();
    }

    function paint(time) {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        var x = f.x + Math.sin(time * 0.00016 + f.phase) * f.drift;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(219, 235, 255, " + f.alpha + ")";
        ctx.fill();
      }
    }

    function drawStatic() {
      paint(0);
    }

    function frame(time) {
      var delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
      lastTime = time;

      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.speed * delta;
        f.x += Math.sin(time * 0.0002 + f.phase) * 2.2 * delta;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
      }

      paint(time);
      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);

    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(frame);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!reduceMotion) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(frame);
      }
    });
  })();
})();
