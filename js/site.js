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

  // photo slots: swallow a missing file into a quiet placeholder
  // instead of showing a broken-image icon
  document.querySelectorAll(".photo img").forEach(function (img) {
    function markMissing() {
      var holder = img.closest(".photo");
      if (holder) holder.classList.add("img-missing");
    }
    if (img.complete) {
      if (img.naturalWidth === 0) markMissing();
    } else {
      img.addEventListener("error", markMissing);
    }
  });

  // ambient flowing-line animation for the hero panel.
  // Purely decorative motion (no axes, no numbers, no implied data reading).
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initFlow(canvas) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;
    var t = 0;

    var ribbons = [
      { amp: 0.14, freq: 1.6, speed: 0.28, phase: 0,   width: 2.4, alpha: 0.9, colorVar: "--accent" },
      { amp: 0.10, freq: 2.1, speed: 0.19, phase: 1.3, width: 1.6, alpha: 0.5, colorVar: "--text-on-ink-soft" },
      { amp: 0.08, freq: 2.7, speed: 0.34, phase: 2.6, width: 1.4, alpha: 0.32, colorVar: "--text-on-ink-soft" }
    ];

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function colorOf(varName, alpha) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      if (v.indexOf("#") === 0 && v.length === 7) {
        var r = parseInt(v.slice(1, 3), 16);
        var g = parseInt(v.slice(3, 5), 16);
        var b = parseInt(v.slice(5, 7), 16);
        return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
      }
      return v || "rgba(241,239,232," + alpha + ")";
    }

    function drawFrame() {
      ctx.clearRect(0, 0, w, h);
      ribbons.forEach(function (r) {
        ctx.beginPath();
        var baseline = h * 0.55;
        for (var x = 0; x <= w; x += 4) {
          var nx = x / w;
          var y = baseline + Math.sin(nx * Math.PI * r.freq + t * r.speed + r.phase) * (h * r.amp);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineWidth = r.width;
        ctx.strokeStyle = colorOf(r.colorVar, r.alpha);
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();
      });
    }

    resize();
    window.addEventListener("resize", debounce(function () { resize(); drawFrame(); }, 150));

    if (reduceMotion) {
      drawFrame();
      return;
    }

    function loop() {
      t += 0.012;
      drawFrame();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  document.querySelectorAll("canvas[data-flow]").forEach(initFlow);

  function debounce(fn, wait) {
    var t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, wait);
    };
  }
})();
