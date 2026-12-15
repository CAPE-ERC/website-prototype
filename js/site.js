// CAPE Economic Research and Consulting — prototype interactions

(function () {
  "use strict";

  // mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // index/sparkline canvas renderer
  // usage: <canvas data-spark="12,14,13,16,20,18,22,19,24,27,25,29" data-spark-color="accent"></canvas>
  function resolveColor(name) {
    var styles = getComputedStyle(document.documentElement);
    var map = {
      accent: styles.getPropertyValue("--accent").trim() || "#c47a1f",
      ink: styles.getPropertyValue("--text").trim() || "#1a1f2b",
      soft: styles.getPropertyValue("--text-on-ink-soft").trim() || "#b9c0d4"
    };
    return map[name] || map.accent;
  }

  function drawSpark(canvas) {
    var raw = canvas.getAttribute("data-spark");
    if (!raw) return;
    var values = raw.split(",").map(function (v) { return parseFloat(v); });
    var colorKey = canvas.getAttribute("data-spark-color") || "accent";
    var color = resolveColor(colorKey);
    var gridColor = "rgba(150,150,150,0.18)";

    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(rect.width, 200);
    var h = Math.max(rect.height, 80);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var range = max - min || 1;
    var padX = 6;
    var padY = 12;
    var step = (w - padX * 2) / (values.length - 1);

    function point(i) {
      var x = padX + i * step;
      var y = padY + (h - padY * 2) * (1 - (values[i] - min) / range);
      return [x, y];
    }

    // baseline grid
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (var g = 0; g < 3; g++) {
      var gy = padY + ((h - padY * 2) / 2) * g;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // area fill
    ctx.beginPath();
    var p0 = point(0);
    ctx.moveTo(p0[0], p0[1]);
    for (var i = 1; i < values.length; i++) {
      var p = point(i);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.lineTo(point(values.length - 1)[0], h - padY);
    ctx.lineTo(p0[0], h - padY);
    ctx.closePath();
    ctx.fillStyle = color + "22";
    ctx.fill();

    // line
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    for (var j = 1; j < values.length; j++) {
      var pj = point(j);
      ctx.lineTo(pj[0], pj[1]);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.lineJoin = "round";
    ctx.stroke();

    // endpoint dot
    var last = point(values.length - 1);
    ctx.beginPath();
    ctx.arc(last[0], last[1], 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function renderAllSparks() {
    document.querySelectorAll("canvas[data-spark]").forEach(drawSpark);
  }

  renderAllSparks();
  window.addEventListener("resize", debounce(renderAllSparks, 150));

  function debounce(fn, wait) {
    var t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, wait);
    };
  }
})();
