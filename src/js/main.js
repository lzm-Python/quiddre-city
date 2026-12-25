/* Quiddre City 1.0 — 只有一个游戏的壳：进来就是城，结束就重开 */
(function () {
  'use strict';
  var Q = window.Q;

  var canvas = document.getElementById('stage');
  Q.view.init(canvas);

  var soundBtn = document.getElementById('sound');
  Q.save.load();

  var inst = null;
  var state = 'playing';          /* playing / over */
  var overInfo = null, overAt = 0;
  var raf = 0, lastT = 0;
  var bgGrad = null;

  function stageBg(ctx) {
    if (!bgGrad) {
      bgGrad = ctx.createLinearGradient(0, 0, 0, Q.H);
      bgGrad.addColorStop(0, '#080b12');
      bgGrad.addColorStop(0.55, '#0b1220');
      bgGrad.addColorStop(1, '#0e1826');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, Q.W, Q.H);
  }

  /* ---------------- host ---------------- */
  var host = {
    W: Q.W, H: Q.H, ctx: Q.view.ctx, session: 1,
    audio: Q.audio, save: Q.save, pointer: Q.input,
    key: function (c) { return Q.input.key(c); },
    take: function (c) { return Q.input.take(c); },
    takeClick: function () { return Q.input.takeClick(); },
    takeTap: function () { return Q.input.takeTap(); },
    swipe: function () { return Q.input.takeSwipe(); },
    gameOver: function (score, note) {
      if (state !== 'playing') return;
      overInfo = { score: Math.max(0, Math.round(score || 0)), note: note || '' };
      overAt = performance.now();
      state = 'over';
    }
  };

  /* ---------------- 结束画面 ---------------- */
  function drawOver(ctx) {
    ctx.fillStyle = 'rgba(4,6,10,.78)';
    ctx.fillRect(0, 0, Q.W, Q.H);

    var pw = 400, ph = 290;
    var px = (Q.W - pw) / 2, py = (Q.H - ph) / 2;
    Q.panel(ctx, px, py, pw, ph, 22, 'rgba(16,24,38,.96)', 'rgba(255,255,255,.08)');

    var win = overInfo.score >= 15000;
    Q.text(ctx, win ? '这座城立住了' : '城市停摆', Q.W / 2, py + 46, 15, '#6f7f95', 'center', 500);

    Q.text(ctx, String(overInfo.score), Q.W / 2, py + 116, 58, '#eaf6ff', 'center', 800);
    Q.text(ctx, '最终人口', Q.W / 2, py + 158, 12, '#5d6c82', 'center', 400);

    if (overInfo.note) {
      Q.text(ctx, overInfo.note, Q.W / 2, py + 198, 12, '#7f8ea3', 'center', 400);
    }

    var a = 0.55 + Math.sin(performance.now() / 380) * 0.35;
    ctx.globalAlpha = a;
    Q.text(ctx, '点击任意处 重开一城', Q.W / 2, py + ph - 34, 13, '#cfdcec', 'center', 500);
    ctx.globalAlpha = 1;
  }

  /* ---------------- 循环 ---------------- */
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (!lastT) lastT = t;
    var dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.05) dt = 0.05;

    var ctx = Q.view.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    stageBg(ctx);

    if (state === 'playing') {
      inst.update(dt);
      inst.render(ctx);
    } else {
      inst.render(ctx);
      drawOver(ctx);
      if (t - overAt > 600 && (Q.input.takeClick() || Q.input.take('Space') || Q.input.take('Enter'))) {
        restart();
      }
    }
  }

  function start() {
    inst = Q.byId.city.create(host);
    state = 'playing';
    overInfo = null;
    Q.input.reset();
    Q.view.fit();
    requestAnimationFrame(function () { Q.view.fit(); });
    lastT = 0;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function restart() {
    if (inst && inst.destroy) inst.destroy();
    start();
  }

  /* ---------------- 事件 ---------------- */
  soundBtn.textContent = Q.save.muted ? '静音' : '声音';
  soundBtn.addEventListener('click', function () {
    Q.save.muted = !Q.save.muted;
    soundBtn.textContent = Q.save.muted ? '静音' : '声音';
    if (!Q.save.muted) Q.audio.blip(660, 0.08, 'triangle');
    Q.view.fit();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) Q.input.reset();
  });

  start();

  /* 给外壳（安卓返回键 / 调试）用 */
  window.QG = {
    state: function () { return state; },
    restart: restart
  };
})();
