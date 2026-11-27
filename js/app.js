/**
 * app.js — 主交互逻辑
 */
(function () {
  'use strict';

  var PREFERENCES = ['快手', '清淡', '下饭', '素食', '宴客', '养生', '经典', '麻辣'];
  var COMMON_COMBO = ['鸡蛋', '西红柿', '土豆', '青椒', '猪肉', '葱', '姜', '蒜', '盐', '酱油', '食用油', '醋'];
  var DEMO_COMBO = ['鸡蛋', '西红柿', '土豆', '青椒', '猪肉', '黄瓜', '葱', '姜', '蒜', '盐', '糖', '酱油', '醋', '食用油'];

  var state = {
    owned: Store.getOwned(),
    preferences: Store.getPreferences(),
    favorites: Store.getFavorites(),
    results: [],
    expanded: {},
    searchTerm: ''
  };

  var $ = function (id) { return document.getElementById(id); };

  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ---------------- 食材库渲染 ---------------- */
  function renderLibrary() {
    var container = $('ingredient-library');
    container.innerHTML = '';
    Object.keys(RecipeData.INGREDIENT_LIBRARY).forEach(function (cat) {
      var items = RecipeData.INGREDIENT_LIBRARY[cat];
      var block = document.createElement('div');
      block.className = 'ing-category';
      var title = document.createElement('div');
      title.className = 'ing-category-title';
      title.textContent = cat;
      var chips = document.createElement('div');
      chips.className = 'ing-chips';
      items.forEach(function (name) {
        var chip = document.createElement('span');
        chip.className = 'ing-chip' + (state.owned.indexOf(name) !== -1 ? ' selected' : '');
        chip.textContent = name;
        chip.dataset.name = name;
        chip.addEventListener('click', function () { toggleIngredient(name); });
        chips.appendChild(chip);
      });
      block.appendChild(title);
      block.appendChild(chips);
      container.appendChild(block);
    });
    applySearch();
  }

  function applySearch() {
    var term = state.searchTerm.trim();
    document.querySelectorAll('.ing-chip').forEach(function (chip) {
      chip.classList.toggle('hidden', term !== '' && chip.dataset.name.indexOf(term) === -1);
    });
  }

  function renderSelected() {
    var box = $('selected-ingredients');
    box.innerHTML = '';
    if (state.owned.length === 0) {
      box.innerHTML = '<span class="empty-hint">还没有选择食材</span>';
    } else {
      state.owned.forEach(function (name) {
        var item = document.createElement('span');
        item.className = 'selected-item';
        item.textContent = name + ' ×';
        item.title = '点击移除';
        item.addEventListener('click', function () { toggleIngredient(name); });
        box.appendChild(item);
      });
    }
    $('owned-count').textContent = '已选 ' + state.owned.length + ' 种';
  }

  function toggleIngredient(name) {
    var i = state.owned.indexOf(name);
    if (i === -1) state.owned.push(name); else state.owned.splice(i, 1);
    Store.setOwned(state.owned);
    document.querySelectorAll('.ing-chip').forEach(function (chip) {
      if (chip.dataset.name === name) chip.classList.toggle('selected', i === -1);
    });
    renderSelected();
  }

  /* ---------------- 偏好标签 ---------------- */
  function renderPreferences() {
    var box = $('preference-tags');
    box.innerHTML = '';
    PREFERENCES.forEach(function (tag) {
      var chip = document.createElement('span');
      chip.className = 'pref-chip' + (state.preferences.indexOf(tag) !== -1 ? ' selected' : '');
      chip.textContent = tag;
      chip.addEventListener('click', function () {
        var i = state.preferences.indexOf(tag);
        if (i === -1) state.preferences.push(tag); else state.preferences.splice(i, 1);
        Store.setPreferences(state.preferences);
        chip.classList.toggle('selected', i === -1);
      });
      box.appendChild(chip);
    });
  }

  /* ---------------- 推荐主流程 ---------------- */
  function runRecommendation() {
    if (state.owned.length === 0) { toast('请先选择至少一样食材'); return; }
    var options = {
      preferences: state.preferences,
      category: $('filter-category').value,
      maxTime: $('filter-time').value ? parseInt($('filter-time').value, 10) : 0,
      onlyCanCook: $('filter-can-cook').checked
    };
    state.results = Recommender.recommend(state.owned, options);
    renderResults();
    $('empty-state').hidden = true;
    $('result-content').hidden = false;
    toast('已生成 ' + state.results.length + ' 条推荐');
  }

  function renderResults() {
    var results = state.results;
    var stats = Recommender.summarize(results);

    $('stat-total').textContent = stats.total;
    $('stat-cook').textContent = stats.canCook;
    $('stat-avg').textContent = stats.avgMatch + '%';
    $('stat-ing').textContent = state.owned.length;

    Charts.drawDistribution('chart-distribution', stats.buckets);
    Charts.drawDonut('chart-donut', stats.canCook, stats.total);
    Charts.drawTopScores('chart-top', results);

    // 补充食材洞察
    var insights = Recommender.ingredientInsights(results);
    var insightBox = $('insight-box');
    if (insights.length) {
      insightBox.hidden = false;
      var list = $('insight-list');
      list.innerHTML = '';
      insights.forEach(function (ins) {
        var d = document.createElement('div');
        d.className = 'insight-item';
        d.innerHTML = '<strong>' + ins.name + '</strong> 可解锁 ' + ins.count + ' 道菜';
        d.title = '相关菜谱：' + ins.recipes.join('、');
        list.appendChild(d);
      });
    } else {
      insightBox.hidden = true;
    }

    // 菜谱列表
    var box = $('recipe-list');
    box.innerHTML = '';
    if (results.length === 0) {
      box.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>当前条件下没有匹配的菜谱，试试放宽筛选或减少偏好。</p></div>';
      return;
    }
    results.forEach(function (r) { box.appendChild(buildRecipeCard(r)); });
  }

  function buildRecipeCard(r) {
    var card = document.createElement('article');
    card.className = 'recipe-card';

    var main = document.createElement('div');
    main.className = 'recipe-main';

    var titleRow = document.createElement('div');
    titleRow.className = 'recipe-title-row';
    var h3 = document.createElement('h3');
    h3.className = 'recipe-name';
    h3.textContent = r.name;
    var star = document.createElement('button');
    star.className = 'btn-star' + (state.favorites.indexOf(r.id) !== -1 ? ' active' : '');
    star.textContent = state.favorites.indexOf(r.id) !== -1 ? '★' : '☆';
    star.title = '收藏';
    star.addEventListener('click', function () { toggleFavorite(r.id, star); });
    titleRow.appendChild(h3);
    titleRow.appendChild(star);

    var meta = document.createElement('div');
    meta.className = 'recipe-meta';
    meta.innerHTML = '<span>' + r.category + '</span><span>⏱ ' + r.time + ' 分钟</span><span>难度 ' + '★'.repeat(r.difficulty) + '</span>';

    var reason = document.createElement('div');
    reason.className = 'reason-line' + (r.canCook ? '' : ' not-ready');
    reason.textContent = (r.canCook ? '✓ ' : '△ ') + r.reason + ' · 匹配度 ' + r.match + '%';

    var tags = document.createElement('div');
    tags.className = 'ingredient-tags';
    r.owned.slice(0, 8).forEach(function (i) {
      var s = document.createElement('span');
      s.className = 'itag have';
      s.textContent = i.name;
      tags.appendChild(s);
    });
    r.missing.slice(0, 5).forEach(function (i) {
      var s = document.createElement('span');
      s.className = 'itag miss';
      s.textContent = i.name;
      tags.appendChild(s);
    });

    var track = document.createElement('div');
    track.className = 'progress-track';
    var fill = document.createElement('div');
    fill.className = 'progress-fill' + (r.canCook ? ' can-cook' : '');
    fill.style.width = r.match + '%';
    track.appendChild(fill);

    main.appendChild(titleRow);
    main.appendChild(meta);
    main.appendChild(reason);
    main.appendChild(tags);
    main.appendChild(track);

    var toggle = document.createElement('button');
    toggle.className = 'recipe-toggle';
    toggle.textContent = '查看做法 ▾';
    var detail = document.createElement('div');
    detail.className = 'recipe-detail';
    detail.hidden = true;
    detail.innerHTML =
      '<h4>所需食材</h4><div class="ingredient-tags">' +
      r.owned.map(function (i) { return '<span class="itag have">' + i.name + ' ' + i.amount + '</span>'; }).join('') +
      r.missing.map(function (i) { return '<span class="itag miss">' + i.name + ' ' + i.amount + '</span>'; }).join('') +
      '</div><h4>制作步骤</h4><ol>' + r.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div class="recipe-tip">💡 ' + r.tip + '</div>';
    toggle.addEventListener('click', function () {
      detail.hidden = !detail.hidden;
      toggle.textContent = detail.hidden ? '查看做法 ▾' : '收起做法 ▴';
    });

    card.appendChild(main);
    card.appendChild(toggle);
    card.appendChild(detail);
    return card;
  }

  /* ---------------- 收藏 ---------------- */
  function toggleFavorite(id, btn) {
    var i = state.favorites.indexOf(id);
    if (i === -1) { state.favorites.push(id); toast('已加入收藏'); }
    else { state.favorites.splice(i, 1); toast('已取消收藏'); }
    Store.setFavorites(state.favorites);
    btn.classList.toggle('active', i === -1);
    btn.textContent = i === -1 ? '★' : '☆';
    renderFavorites();
  }

  function renderFavorites() {
    var box = $('favorite-list');
    box.innerHTML = '';
    $('fav-count').textContent = state.favorites.length + ' 道';
    if (!state.favorites.length) {
      box.innerHTML = '<span class="empty-hint">点击菜谱卡片的 ☆ 收藏</span>';
      return;
    }
    state.favorites.forEach(function (id) {
      var recipe = RecipeData.getById(id);
      if (!recipe) return;
      var item = document.createElement('div');
      item.className = 'fav-item';
      var name = document.createElement('span');
      name.textContent = recipe.name;
      var del = document.createElement('button');
      del.textContent = '×';
      del.title = '移除收藏';
      del.addEventListener('click', function () {
        state.favorites = state.favorites.filter(function (x) { return x !== id; });
        Store.setFavorites(state.favorites);
        renderFavorites();
        renderResults();
      });
      item.appendChild(name);
      item.appendChild(del);
      box.appendChild(item);
    });
  }

  /* ---------------- 导入导出 ---------------- */
  function exportConfig() {
    var data = JSON.stringify(Store.exportAll(), null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '我的菜谱配置.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('配置已导出');
  }

  function importConfig(file) {
    var reader = new FileReader();
    reader.onload = function (e) {
      try {
        Store.importAll(JSON.parse(e.target.result));
        state.owned = Store.getOwned();
        state.preferences = Store.getPreferences();
        state.favorites = Store.getFavorites();
        renderLibrary(); renderSelected(); renderPreferences(); renderFavorites();
        toast('配置导入成功');
      } catch (err) {
        toast('导入失败：' + err.message);
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    renderLibrary();
    renderSelected();
    renderPreferences();
    renderFavorites();

    $('ingredient-search').addEventListener('input', function (e) { state.searchTerm = e.target.value; applySearch(); });
    $('btn-recommend').addEventListener('click', runRecommendation);
    $('btn-clear').addEventListener('click', function () {
      state.owned = []; Store.setOwned(state.owned); renderLibrary(); renderSelected(); toast('已清空食材');
    });
    $('btn-common').addEventListener('click', function () {
      COMMON_COMBO.forEach(function (n) { if (state.owned.indexOf(n) === -1) state.owned.push(n); });
      Store.setOwned(state.owned); renderLibrary(); renderSelected(); toast('已填入常用食材组合');
    });
    $('btn-demo').addEventListener('click', function () {
      DEMO_COMBO.forEach(function (n) { if (state.owned.indexOf(n) === -1) state.owned.push(n); });
      Store.setOwned(state.owned); renderLibrary(); renderSelected(); runRecommendation();
    });
    $('btn-export').addEventListener('click', exportConfig);
    $('btn-import').addEventListener('click', function () { $('file-import').click(); });
    $('file-import').addEventListener('change', function (e) {
      if (e.target.files[0]) importConfig(e.target.files[0]);
      e.target.value = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
