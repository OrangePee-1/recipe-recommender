/**
 * charts.js — 原生 Canvas 图表（零第三方依赖）
 */
(function (global) {
  'use strict';

  var COLORS = {
    primary: '#D2691E',
    primaryLight: '#E8A87C',
    green: '#5B8C5A',
    gray: '#C9C2B6',
    text: '#4A4038',
    grid: '#EDE7DE'
  };

  function setup(canvas) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var dpr = global.devicePixelRatio || 1;
    var w = canvas.clientWidth || 480;
    var h = canvas.clientHeight || 240;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.text;
    return { ctx: ctx, w: w, h: h };
  }

  /** 匹配度分布柱状图 */
  function drawDistribution(canvasId, buckets) {
    var s = setup(document.getElementById(canvasId));
    if (!s) return;
    var ctx = s.ctx, w = s.w, h = s.h;
    var pad = { l: 34, r: 12, t: 14, b: 44 };
    var cw = w - pad.l - pad.r, ch = h - pad.t - pad.b;
    var max = Math.max.apply(null, buckets.map(function (b) { return b.count; }).concat([1]));

    // 网格线
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (var i = 0; i <= 4; i++) {
      var y = pad.t + ch - (ch * i / 4);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#9A9086';
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(max * i / 4)), pad.l - 6, y + 4);
    }

    var barW = cw / buckets.length * 0.6;
    var gap = cw / buckets.length;
    buckets.forEach(function (b, idx) {
      var bh = max ? (b.count / max) * ch : 0;
      var x = pad.l + idx * gap + (gap - barW) / 2;
      var y = pad.t + ch - bh;
      var grad = ctx.createLinearGradient(0, y, 0, pad.t + ch);
      grad.addColorStop(0, idx < 2 ? COLORS.primary : COLORS.primaryLight);
      grad.addColorStop(1, idx < 2 ? '#E8A87C' : '#F3E4D6');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barW, bh);
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'center';
      ctx.fillText(String(b.count), x + barW / 2, y - 5);
      ctx.fillStyle = '#8C837A';
      ctx.font = '11px "Microsoft YaHei", sans-serif';
      ctx.fillText(b.label, x + barW / 2, h - pad.b + 18);
      ctx.font = '12px "Microsoft YaHei", sans-serif';
    });
  }

  /** 食材覆盖环形图 */
  function drawDonut(canvasId, canCook, total) {
    var s = setup(document.getElementById(canvasId));
    if (!s) return;
    var ctx = s.ctx, w = s.w, h = s.h;
    var cx = w / 2, cy = h / 2 - 6;
    var r = Math.min(w, h) * 0.31;
    var lw = 20;
    var pct = total ? canCook / total : 0;

    ctx.lineWidth = lw;
    ctx.strokeStyle = COLORS.grid;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    if (pct > 0) {
      ctx.strokeStyle = COLORS.green;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    ctx.fillText(total ? Math.round(pct * 100) + '%' : '0%', cx, cy + 4);
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#8C837A';
    ctx.fillText('主料齐全可开做', cx, cy + 26);
  }

  /** Top5 推荐得分横向条形图 */
  function drawTopScores(canvasId, items) {
    var top = items.slice(0, 5);
    var s = setup(document.getElementById(canvasId));
    if (!s) return;
    var ctx = s.ctx, w = s.w, h = s.h;
    var pad = { l: 96, r: 40, t: 8, b: 8 };
    var cw = w - pad.l - pad.r;
    var rowH = (h - pad.t - pad.b) / Math.max(top.length, 1);

    top.forEach(function (item, i) {
      var y = pad.t + i * rowH + rowH / 2;
      ctx.textAlign = 'right';
      ctx.fillStyle = COLORS.text;
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      var name = item.name.length > 8 ? item.name.slice(0, 8) + '…' : item.name;
      ctx.fillText(name, pad.l - 8, y + 4);
      var bw = cw * (item.match / 100);
      ctx.fillStyle = COLORS.grid;
      ctx.fillRect(pad.l, y - 8, cw, 16);
      var grad = ctx.createLinearGradient(pad.l, 0, pad.l + cw, 0);
      grad.addColorStop(0, item.canCook ? COLORS.green : COLORS.primary);
      grad.addColorStop(1, item.canCook ? '#8FB98D' : COLORS.primaryLight);
      ctx.fillStyle = grad;
      ctx.fillRect(pad.l, y - 8, bw, 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
      ctx.fillText(item.match + '%', pad.l + cw + 6, y + 4);
    });
  }

  global.Charts = {
    drawDistribution: drawDistribution,
    drawDonut: drawDonut,
    drawTopScores: drawTopScores
  };
})(window);
