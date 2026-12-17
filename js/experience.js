(function () {
  var cfg = window.PRI_PALOJI || {};
  var seqs = cfg.sequences || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var mobile = window.matchMedia("(max-width: 799px)").matches;
  var phone = window.matchMedia("(max-width: 768px)").matches;

  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  onReady(function () {
    try {
      if (reduce || !window.gsap || !window.ScrollTrigger) {
        document.documentElement.classList.add("is-reduced");
        enableVideos();
        removePreloader(true);
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      if (fine && !mobile) document.body.classList.add("has-cursor");
      runPreloader().then(start).catch(function () {
        removePreloader(true);
        start();
      });
    } catch (err) {
      removePreloader(true);
    }
  });

  function enableVideos() {
    document.querySelectorAll("video[data-src]").forEach(function (video) {
      if (!video.getAttribute("src")) video.src = video.getAttribute("data-src");
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    });
  }

  function removePreloader(immediate) {
    var el = document.getElementById("preloader");
    document.body.classList.add("is-ready");
    if (!el) return;
    if (immediate) {
      el.remove();
      return;
    }
    el.classList.add("is-done");
    window.setTimeout(function () { el.remove(); }, 720);
  }

  function sizeCanvas(canvas, cssW, cssH) {
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5);
    var w = Math.max(1, Math.round(cssW * dpr));
    var h = Math.max(1, Math.round(cssH * dpr));
    var cap = mobile ? 900 : 1400;
    if (w > cap) {
      h = Math.round(h * cap / w);
      w = cap;
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function runPreloader() {
    return new Promise(function (resolve) {
      var canvas = document.getElementById("preloader-drop");
      var mark = document.querySelector(".preloader-mark");
      if (!canvas) {
        removePreloader(true);
        resolve();
        return;
      }
      var ctx = canvas.getContext("2d");
      var start = performance.now();
      var dur = 2800;
      function paint(t) {
        var w = canvas.width;
        var h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        var y;
        var stretch;
        var scale;
        if (t < 0.34) {
          var k = t / 0.34;
          y = h * 0.34;
          scale = 0.15 + k * 0.85;
          stretch = 0.8 + k * 0.7;
        } else if (t < 0.72) {
          var k2 = (t - 0.34) / 0.38;
          y = h * (0.34 + k2 * 0.34);
          scale = 1;
          stretch = 1.5 + k2 * 1.1;
        } else {
          var k3 = (t - 0.72) / 0.28;
          y = h * (0.68 + k3 * 0.16);
          scale = 1 - k3 * 0.25;
          stretch = 2.4 - k3 * 1.3;
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.86, 18 + k3 * 36, 4 + k3 * 3, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(74, 42, 18, " + (0.7 - k3 * 0.7) + ")";
          ctx.stroke();
        }
        var rx = 26 * scale;
        var ry = 34 * scale * stretch;
        var grd = ctx.createRadialGradient(w / 2 - rx * 0.3, y - ry * 0.35, 2, w / 2, y, ry);
        grd.addColorStop(0, "#3d5a1a");
        grd.addColorStop(0.45, "#1f3a12");
        grd.addColorStop(1, "#0b1408");
        ctx.beginPath();
        ctx.moveTo(w / 2, y - ry);
        ctx.bezierCurveTo(w / 2 + rx, y - ry * 0.2, w / 2 + rx * 0.92, y + ry * 0.45, w / 2, y + ry);
        ctx.bezierCurveTo(w / 2 - rx * 0.92, y + ry * 0.45, w / 2 - rx, y - ry * 0.2, w / 2, y - ry);
        ctx.fillStyle = grd;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "#4a2a12";
        ctx.stroke();
      }
      function frame(now) {
        var rect = canvas.getBoundingClientRect();
        sizeCanvas(canvas, rect.width || 280, rect.height || 420);
        var t = Math.min(1, (now - start) / dur);
        paint(t);
        if (mark) mark.style.opacity = String(Math.max(0, Math.min(1, (t - 0.42) / 0.28)));
        if (t < 1) requestAnimationFrame(frame);
        else {
          removePreloader(false);
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function pad(n, width) {
    var s = String(n);
    while (s.length < width) s = "0" + s;
    return s;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function createSequence(canvas, spec) {
    var count = spec.count || 1;
    var step = mobile ? (spec.mobileStep || 1) : 1;
    var indices = [];
    var i;
    for (i = 0; i < count; i += step) indices.push(i);
    if (indices[indices.length - 1] !== count - 1) indices.push(count - 1);
    var images = new Array(count);
    var loadedAny = false;
    var swell = Math.max(0, (spec.swellFrame || 1) - 1);
    var snapped = swell - (swell % step);
    var priority = [0, snapped, count - 1].filter(function (n, idx, arr) {
      return n >= 0 && n < count && indices.indexOf(n) !== -1 && arr.indexOf(n) === idx;
    });
    var queue = priority.concat(indices.filter(function (n) { return priority.indexOf(n) === -1; }));
    var active = 0;
    var maxC = mobile ? 3 : 5;
    var current = 0;
    var zoom = 1;
    var focusX = spec.focusX == null ? 0.5 : spec.focusX;
    var focusY = spec.focusY == null ? 0.5 : spec.focusY;
    var ctx = canvas.getContext("2d", { alpha: false });
    var stage = canvas.parentNode;

    function pump() {
      while (active < maxC && queue.length) {
        (function (idx) {
          active += 1;
          var img = new Image();
          img.decoding = "async";
          img.onload = function () {
            images[idx] = img;
            loadedAny = true;
            active -= 1;
            if (images[0] && stage) stage.classList.add("is-live");
            draw();
            pump();
          };
          img.onerror = function () {
            active -= 1;
            pump();
          };
          img.src = spec.dir + spec.prefix + pad(idx + 1, spec.pad || 3) + spec.ext;
        })(queue.shift());
      }
    }

    function nearest(index) {
      if (images[index]) return images[index];
      var d;
      for (d = 1; d < count; d += 1) {
        if (images[index - d]) return images[index - d];
        if (images[index + d]) return images[index + d];
      }
      return null;
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      sizeCanvas(canvas, rect.width || window.innerWidth, rect.height || window.innerHeight);
      draw();
    }

    function draw() {
      var w = canvas.width;
      var h = canvas.height;
      if (!w || !h) return;
      ctx.fillStyle = "#070605";
      ctx.fillRect(0, 0, w, h);
      var img = nearest(current);
      if (!img) return;
      var iw = img.naturalWidth;
      var ih = img.naturalHeight;
      var crop = phone && spec.mobileCrop;
      if (crop) {
        var sx = crop.x * iw;
        var sy = crop.y * ih;
        var sw = crop.w * iw;
        var sh = crop.h * ih;
        var fit = Math.min(w / sw, h / sh);
        var dwc = sw * fit;
        var dhc = sh * fit;
        ctx.drawImage(img, sx, sy, sw, sh, (w - dwc) / 2, (h - dhc) / 2, dwc, dhc);
        return;
      }
      var useContain = spec.fit === "contain";
      var z = zoom || 1;
      if (useContain) z = Math.min(z, spec.maxZoom == null ? 1 : spec.maxZoom);
      var base = useContain ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);
      var dw = iw * base * z;
      var dh = ih * base * z;
      var dx = useContain ? (w - dw) / 2 : w * focusX - iw * focusX * base * z;
      var dy = useContain ? (h - dh) / 2 : h * focusY - ih * focusY * base * z;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    window.setTimeout(function () {
      if (!loadedAny && stage) {
        stage.classList.add("is-fallback");
        var video = stage.querySelector("video");
        if (video && video.getAttribute("data-src")) {
          video.src = video.getAttribute("data-src");
          var play = video.play();
          if (play && play.catch) play.catch(function () {});
        }
      }
    }, 3500);

    pump();
    return {
      count: count,
      swell: swell,
      resize: resize,
      set: function (frame, z) {
        current = Math.max(0, Math.min(count - 1, frame | 0));
        zoom = z || 1;
        draw();
      }
    };
  }

  function dropState(progress, count) {
    var last = count - 1;
    return { frame: Math.round(lerp(0, last, progress)), zoom: 1 };
  }

  function start() {
    var lenis = null;
    if (!mobile && window.Lenis) {
      lenis = new Lenis({ lerp: 0.055, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;
    }

    setupCursor();
    var pourCanvas = document.getElementById("pour-canvas");
    var pour = pourCanvas && seqs.pour ? createSequence(pourCanvas, seqs.pour) : null;
    var drop = seqs.drop ? createSequence(document.getElementById("drop-canvas"), seqs.drop) : null;

    document.querySelectorAll(".line-inner").forEach(function (inner) {
      var text = inner.textContent;
      inner.textContent = "";
      Array.from(text).forEach(function (ch) {
        var span = document.createElement("span");
        span.className = "char";
        span.textContent = ch === " " ? "\u00a0" : ch;
        inner.appendChild(span);
      });
    });
    gsap.from(".hero-copy .char", {
      yPercent: 110,
      stagger: 0.028,
      duration: 1.35,
      ease: "power2.out",
      onComplete: function () {
        document.querySelectorAll(".hero-copy .line").forEach(function (line) {
          line.style.overflow = "visible";
        });
      }
    });
    gsap.from(".hero-copy .kicker, .hero-copy .lede, .hero-actions", {
      y: 22, opacity: 0, stagger: 0.12, duration: 1.3, delay: 0.45, ease: "power2.out"
    });

    if (pour) {
      ScrollTrigger.create({
        id: "pour-pin",
        trigger: "#hero",
        start: "top top",
        end: mobile ? "+=120%" : "+=200%",
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        onUpdate: function (self) {
          pour.set(Math.round(self.progress * (pour.count - 1)), 1);
        }
      });
    }
    if (drop && !mobile) {
      ScrollTrigger.create({
        id: "drop-pin",
        trigger: "#kaplja",
        start: "top top",
        end: "+=230%",
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        onToggle: function (self) { dropParticles(self.isActive); },
        onUpdate: function (self) {
          var state = dropState(self.progress, drop.count);
          drop.set(state.frame, state.zoom);
        }
      });
    }

    gsap.utils.toArray(".essay p, .verse-line").forEach(function (el) {
      gsap.from(el, {
        y: 28,
        duration: 1.45,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
    if (!phone) {
      gsap.fromTo(".story-still", { yPercent: 8 }, {
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: ".story-hero", start: "top bottom", end: "bottom top", scrub: true }
      });
    }
    gsap.utils.toArray(".rise > span").forEach(function (el) {
      gsap.from(el, {
        yPercent: 110,
        duration: 1.35,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onComplete: function () {
          gsap.set(el, { clearProps: "transform" });
          if (el.parentNode) el.parentNode.style.overflow = "visible";
        }
      });
    });
    if (!phone) {
      gsap.utils.toArray(".reveal-img").forEach(function (img) {
        gsap.fromTo(img, { clipPath: "inset(10% 0% 10% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: { trigger: img, start: "top 92%", end: "top 48%", scrub: 0.8 }
        });
      });
    }

    document.querySelectorAll(".mark").forEach(function (svg) {
      svg.querySelectorAll("path, circle").forEach(function (shape) {
        var len = 120;
        if (shape.getTotalLength) {
          try { len = shape.getTotalLength(); } catch (e) { len = 120; }
        }
        shape.style.strokeDasharray = String(len);
        shape.style.strokeDashoffset = String(len);
      });
      ScrollTrigger.create({
        trigger: svg,
        start: "top 82%",
        once: true,
        onEnter: function () {
          svg.querySelectorAll("path, circle").forEach(function (shape) {
            gsap.to(shape, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" });
          });
        }
      });
    });

    setupDust();
    setupFaq();
    setupDrips();

    function syncHeader() {
      var header = document.querySelector(".site-header");
      if (!header || !document.elementsFromPoint) return;
      var nodes = document.elementsFromPoint(Math.min(96, window.innerWidth * 0.22), 28);
      var overImage = false;
      var overLight = false;
      var i, node;
      for (i = 0; i < nodes.length; i += 1) {
        node = nodes[i];
        if (!node || node === header || header.contains(node)) continue;
        if (node.closest && node.closest(".grain, .cursor, .dust, .particles, .vignette")) continue;
        if (node.closest && node.closest(".plate-split img")) overLight = true;
        if (node.closest && node.closest(".imagery, .pin-stage")) overImage = true;
        break;
      }
      header.classList.toggle("is-solid", !overImage);
      header.classList.toggle("is-ink", overLight);
    }
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: syncHeader });
    syncHeader();

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (pour) pour.resize();
        if (drop) drop.resize();
        ScrollTrigger.refresh();
      }, 150);
    });
    if (pour) pour.resize();
    if (drop) drop.resize();
    ScrollTrigger.refresh();
  }

  var particlesOn = false;
  var mouseX = 0;
  var mouseY = 0;
  var bits = [];

  function dropParticles(active) {
    particlesOn = active;
    if (active && !bits.length) seedBits();
  }

  function seedBits() {
    var count = mobile ? 14 : 36;
    var n;
    bits = [];
    for (n = 0; n < count; n += 1) {
      bits.push({
        x: Math.random(),
        y: Math.random(),
        r: 6 + Math.random() * (mobile ? 16 : 28),
        s: 0.15 + Math.random() * 0.6,
        seed: Math.random() > 0.62,
        a: Math.random() * Math.PI
      });
    }
  }

  function setupCursor() {
    var cursor = document.getElementById("cursor");
    var glow = document.getElementById("hero-glow");
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    window.addEventListener("pointermove", function (event) {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (glow) {
        glow.style.left = event.clientX + "px";
        glow.style.top = event.clientY + "px";
      }
    });
    if (cursor && document.body.classList.contains("has-cursor")) {
      document.querySelectorAll("a, button, summary, label.choice").forEach(function (el) {
        el.addEventListener("pointerenter", function () { cursor.classList.add("is-hot"); });
        el.addEventListener("pointerleave", function () { cursor.classList.remove("is-hot"); });
      });
    }
    gsap.ticker.add(function () {
      cx += (mouseX - cx) * 0.12;
      cy += (mouseY - cy) * 0.12;
      if (cursor && document.body.classList.contains("has-cursor")) {
        cursor.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
      }
      if (particlesOn) drawBits();
      drawDust();
    });
  }

  function drawBits() {
    var canvas = document.getElementById("drop-particles");
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    sizeCanvas(canvas, rect.width, rect.height);
    var ctx = canvas.getContext("2d");
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var px = (mouseX / window.innerWidth - 0.5);
    var py = (mouseY / window.innerHeight - 0.5);
    bits.forEach(function (bit) {
      bit.y -= 0.00045 * bit.s;
      if (bit.y < -0.05) bit.y = 1.05;
      var x = (bit.x + px * bit.s * 0.08) * w;
      var y = (bit.y + py * bit.s * 0.05) * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bit.a);
      if (bit.seed) {
        ctx.fillStyle = "rgba(31, 58, 18, 0.55)";
        ctx.beginPath();
        ctx.ellipse(0, 0, bit.r * 0.45, bit.r * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, bit.r);
        g.addColorStop(0, "rgba(61, 90, 26, 0.35)");
        g.addColorStop(1, "rgba(11, 20, 8, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, bit.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  var dust = [];
  var dustOn = false;
  function setupDust() {
    var canvas = document.getElementById("gift-dust");
    if (!canvas) return;
    var count = mobile ? 10 : 22;
    var n;
    for (n = 0; n < count; n += 1) {
      dust.push({ x: Math.random(), y: Math.random(), v: 0.15 + Math.random() * 0.5, s: Math.random() * 1.6 + 0.4 });
    }
    ScrollTrigger.create({
      trigger: "#darilo",
      start: "top bottom",
      end: "bottom top",
      onToggle: function (self) { dustOn = self.isActive; }
    });
  }
  function drawDust() {
    if (!dustOn) return;
    var canvas = document.getElementById("gift-dust");
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    sizeCanvas(canvas, rect.width, rect.height);
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dust.forEach(function (speck) {
      speck.y -= 0.0008 * speck.v;
      if (speck.y < 0) speck.y = 1;
      ctx.fillStyle = "rgba(201, 163, 91, 0.35)";
      ctx.fillRect(speck.x * canvas.width, speck.y * canvas.height, speck.s, speck.s);
    });
  }

  function setupFaq() {
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var body = item.querySelector(".faq-body");
      var summary = item.querySelector("summary");
      if (!body || !summary) return;
      body.style.height = "0px";
      summary.addEventListener("click", function (event) {
        event.preventDefault();
        if (item.open) {
          gsap.to(body, {
            height: 0,
            duration: 0.8,
            ease: "power2.inOut",
            onComplete: function () { item.open = false; }
          });
        } else {
          item.open = true;
          gsap.fromTo(body, { height: 0 }, { height: "auto", duration: 0.9, ease: "power2.inOut" });
        }
      });
    });
  }

  function setupDrips() {
    document.querySelectorAll(".drip-path").forEach(function (path) {
      var len = 1600;
      if (path.getTotalLength) {
        try { len = path.getTotalLength(); } catch (e) { len = 1600; }
      }
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      ScrollTrigger.create({
        trigger: path,
        start: "top 90%",
        once: true,
        onEnter: function () {
          gsap.to(path, { strokeDashoffset: 0, duration: 1.3, ease: "power2.out" });
        }
      });
    });
  }
})();
