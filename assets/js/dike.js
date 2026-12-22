/* The dike-opening movie on the home page: eruption E2, 14 January 2024 (Li et al., 2025, Science).
   Colours follow the paper: white to YlOrRd for opening (0 to 180 cm), viridis for earthquakes of the past hour. */
(function () {
  var root = document.getElementById("dike-movie");
  if (!root || !window.fetch) return;
  var canvas = root.querySelector("canvas"),
    slider = root.querySelector("input"),
    button = root.querySelector("button"),
    label = root.querySelector("[data-when]");
  var RAMP = [
    [0, 255, 255, 255],
    [0.062, 255, 255, 242],
    [0.125, 255, 255, 229],
    [0.188, 255, 255, 216],
    [0.25, 255, 255, 204],
    [0.312, 255, 243, 175],
    [0.375, 255, 231, 147],
    [0.438, 254, 217, 118],
    [0.5, 254, 191, 90],
    [0.562, 254, 165, 70],
    [0.625, 253, 140, 60],
    [0.688, 252, 97, 47],
    [0.75, 243, 59, 37],
    [0.812, 225, 25, 29],
    [0.875, 200, 7, 35],
    [0.938, 166, 0, 38],
    [1, 128, 0, 38],
  ];
  var VIRIDIS = [
    [68, 1, 84],
    [59, 82, 139],
    [33, 145, 140],
    [94, 201, 98],
    [253, 231, 37],
  ];
  var PEAKS = [
    ["Hagafell", 5.22, "right"],
    ["Sundhnúkur", 6.12, "left"],
    ["Stóra Skógfell", 8.94, "center"],
  ];
  var X0 = -2.2,
    X1 = 11.7,
    DEPTH = 6,
    HOLD = 14,
    data = null,
    frame = 0,
    last = 0,
    timer = null;

  function ramp(v) {
    var i = 1;
    while (i < RAMP.length - 1 && v > RAMP[i][0]) i++;
    var a = RAMP[i - 1],
      b = RAMP[i],
      k = (v - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map(function (j) {
      return a[j] + (b[j] - a[j]) * k;
    });
  }
  function viridis(k) {
    var p = k * 4,
      i = Math.min(3, Math.floor(p)),
      u = p - i;
    return (
      "rgb(" +
      [0, 1, 2]
        .map(function (j) {
          return Math.round(VIRIDIS[i][j] + (VIRIDIS[i + 1][j] - VIRIDIS[i][j]) * u);
        })
        .join(",") +
      ")"
    );
  }
  function now() {
    return Math.min(last, frame);
  }
  function span(m) {
    var h = Math.floor(m / 60),
      r = m % 60;
    return (h ? h + " h " : "") + (r || !h ? r + " min" : "");
  }
  function when(t) {
    t = Math.round(t);
    if (Math.abs(t) < 3) return "The fissure opens";
    return t < 0 ? span(-t).trim() + " before the eruption" : span(t).trim() + " into the eruption";
  }

  function draw() {
    if (!data) return;
    var d = data,
      f = now(),
      t = d.t[f],
      css = canvas.clientWidth || 650,
      r = 2,
      small = css < 480;
    var W = Math.round(css * r),
      S = W / (X1 - X0),
      top = 38 * r,
      H = Math.round(top + DEPTH * S),
      px = (small ? 12 : 14) * r;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    var g = canvas.getContext("2d"),
      w = 278,
      h = 120,
      o = document.createElement("canvas");
    o.width = w;
    o.height = h;
    var og = o.getContext("2d"),
      im = og.createImageData(w, h),
      off = f * d.nx * d.nz;
    function at(x, y) {
      return x < 0 || x >= d.nx ? 0 : d.b[off + Math.max(0, Math.min(d.nz - 1, y)) * d.nx + x];
    }
    for (var y = 0; y < h; y++)
      for (var x = 0; x < w; x++) {
        var fx = (X0 + ((x + 0.5) / w) * (X1 - X0)) / 0.35 - 0.5,
          fy = ((y + 0.5) / h) * d.nz - 0.5,
          a = Math.floor(fx),
          b = Math.floor(fy);
        var sx = fx - a,
          sy = fy - b,
          kx = sx * sx * (3 - 2 * sx),
          ky = sy * sy * (3 - 2 * sy);
        var v = (at(a, b) * (1 - kx) + at(a + 1, b) * kx) * (1 - ky) + (at(a, b + 1) * (1 - kx) + at(a + 1, b + 1) * kx) * ky;
        var c = ramp(Math.min(1, ((v / 255) * d.max) / 180)),
          n = (y * w + x) * 4;
        im.data[n] = c[0];
        im.data[n + 1] = c[1];
        im.data[n + 2] = c[2];
        im.data[n + 3] = 255;
      }
    og.putImageData(im, 0, 0);
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(o, 0, top, W, H - top);

    var k = Math.max(0.6, css / 650) * r;
    d.q.forEach(function (q) {
      // minutes from the eruption, km along the dike, depth, magnitude
      if (q[0] > t) return;
      var age = (t - q[0]) / 60,
        fresh = age < 1;
      g.beginPath();
      g.arc((q[1] - X0) * S, top + q[2] * S, (1.2 + Math.pow(Math.max(0, q[3]), 1.5) * 0.75) * k, 0, 7);
      g.fillStyle = fresh ? viridis(1 - age) : "rgba(200,204,208,0.75)";
      g.fill();
      g.lineWidth = 0.6 * r;
      g.strokeStyle = fresh ? "#16202b" : "#8d959d";
      g.stroke();
    });

    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, top);
    g.fillStyle = "#16202b";
    g.fillRect(0, top - r, W, 1.5 * r);
    g.font = "500 " + px + 'px "Source Sans 3", sans-serif';
    g.lineJoin = "round";
    PEAKS.forEach(function (m) {
      if (small && m[2] === "left") return;
      var x = (m[1] - X0) * S,
        s = 5 * r,
        shift = m[2] === "right" ? 4 * r : m[2] === "left" ? -4 * r : 0;
      g.beginPath();
      g.moveTo(x - s, top - r);
      g.lineTo(x + s, top - r);
      g.lineTo(x, top - 11 * r);
      g.closePath();
      g.fillStyle = "#e0202a";
      g.fill();
      g.fillStyle = "#16202b";
      g.textAlign = m[2];
      g.fillText(m[0], x + shift, top - 16 * r);
    });
    function text(s, x, y) {
      g.lineWidth = 4 * r;
      g.strokeStyle = "#fff";
      g.strokeText(s, x, y);
      g.fillStyle = "#16202b";
      g.fillText(s, x, y);
    }
    g.textAlign = "left";
    [2, 4].forEach(function (z) {
      var y = top + z * S;
      g.fillStyle = "#16202b";
      g.fillRect(0, y - r / 2, 8 * r, 1.5 * r);
      text(z + " km", 12 * r, y + px * 0.34);
    });
    var bx = W - 14 * r - 2 * S,
      by = H - 12 * r;
    g.fillStyle = "#16202b";
    g.fillRect(bx, by, 2 * S, 2 * r);
    g.textAlign = "center";
    text("2 km", bx + S, by - 6 * r);

    slider.value = f;
    label.textContent = when(t);
    slider.setAttribute("aria-valuetext", when(t));
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    button.textContent = "Play";
  }
  function play() {
    if (frame >= last) frame = 0;
    clearInterval(timer);
    button.textContent = "Pause";
    timer = setInterval(function () {
      frame = frame > last + HOLD ? 0 : frame + 1;
      draw();
    }, 110);
  }

  fetch(root.getAttribute("data-src"))
    .then(function (r) {
      return r.json();
    })
    .then(function (d) {
      var s = atob(d.f);
      d.b = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) d.b[i] = s.charCodeAt(i);
      data = d;
      last = d.t.length - 1;
      slider.max = last;
      button.addEventListener("click", function () {
        if (timer) stop();
        else play();
      });
      slider.addEventListener("input", function () {
        stop();
        frame = Number(slider.value);
        draw();
      });
      window.addEventListener("resize", draw);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (calm.addEventListener)
        calm.addEventListener("change", function () {
          if (calm.matches && timer) stop();
        });
      if (calm.matches) {
        frame = last;
        stop();
        draw();
      } else {
        draw();
        play();
      }
    });
})();
