/**
 * recommend.js — 基于食材匹配的菜谱推荐算法
 *
 * 两阶段推荐架构：
 *   1) 召回阶段：用 Jaccard 相似度从全量菜谱中筛出候选集
 *   2) 排序阶段：用「角色加权覆盖率 + 主料完整度 + 标签偏好」精排
 *
 * 设计思想：
 *   - 主料决定"能不能做"，权重最高；调料可替代，权重最低
 *   - 召回与排序分离，兼顾计算效率与推荐质量
 */
(function (global) {
  'use strict';

  var DATA = global.RecipeData;
  var WEIGHT = DATA.ROLE_WEIGHT; // { main: 0.6, aux: 0.3, seasoning: 0.1 }

  /** 集合交集大小 */
  function intersectionSize(setA, setB) {
    var n = 0;
    setA.forEach(function (x) { if (setB.has(x)) n++; });
    return n;
  }

  /** 集合并集大小 */
  function unionSize(setA, setB) {
    var u = new Set(setA);
    setB.forEach(function (x) { u.add(x); });
    return u.size;
  }

  /**
   * Jaccard 相似度：|A ∩ B| / |A ∪ B|
   * 用于召回阶段衡量用户食材集合与菜谱食材集合的整体重合度
   */
  function jaccard(setA, setB) {
    var u = unionSize(setA, setB);
    return u === 0 ? 0 : intersectionSize(setA, setB) / u;
  }

  /**
   * 角色加权覆盖率
   * Σ(已拥有的角色权重) / Σ(全部食材的角色权重)
   * 主料缺失造成的扣分远大于调料缺失
   */
  function weightedCoverage(recipe, ownedSet) {
    var got = 0, total = 0;
    recipe.ingredients.forEach(function (item) {
      var w = WEIGHT[item.role] || 0.1;
      total += w;
      if (ownedSet.has(item.name)) got += w;
    });
    return total === 0 ? 0 : got / total;
  }

  /** 主料完整度：拥有的主料数 / 主料总数 */
  function mainCompleteness(recipe, ownedSet) {
    var mains = recipe.ingredients.filter(function (i) { return i.role === 'main'; });
    if (mains.length === 0) return 1;
    var got = mains.filter(function (i) { return ownedSet.has(i.name); }).length;
    return got / mains.length;
  }

  /** 生成人类可读的推荐理由 */
  function buildReason(recipe, ownedSet) {
    var missingMain = recipe.ingredients.filter(function (i) { return i.role === 'main' && !ownedSet.has(i.name); });
    var missingOther = recipe.ingredients.filter(function (i) { return i.role !== 'main' && !ownedSet.has(i.name); });
    if (missingMain.length === 0 && missingOther.length === 0) return '食材齐全，现在就能做';
    if (missingMain.length === 0) return '主料齐全，只差 ' + missingOther.length + ' 样配料';
    if (missingOther.length === 0) return '配料齐全，还缺 ' + missingMain.length + ' 样主料';
    return '缺 ' + missingMain.length + ' 样主料、' + missingOther.length + ' 样配料';
  }

  /**
   * 主推荐入口
   * @param {string[]} ownedIngredients 用户拥有的食材名称数组
   * @param {object}   options 可选：{ preferences: string[], category: string, maxTime: number, recallSize: number }
   * @returns {object[]} 排序后的推荐结果
   */
  function recommend(ownedIngredients, options) {
    options = options || {};
    var ownedSet = new Set(ownedIngredients || []);
    var preferences = options.preferences || [];
    var recallSize = options.recallSize || 12;
    var results = [];

    // ---------- 阶段 1：召回 ----------
    DATA.RECIPES.forEach(function (recipe) {
      var recipeSet = new Set(recipe.ingredients.map(function (i) { return i.name; }));
      var sim = jaccard(ownedSet, recipeSet);
      // 至少要有一样食材重合才进入候选，避免完全无关的菜谱
      if (sim > 0) {
        results.push({ recipe: recipe, jaccard: sim, recipeSet: recipeSet });
      }
    });

    results.sort(function (a, b) { return b.jaccard - a.jaccard; });
    var candidates = results.slice(0, recallSize);

    // ---------- 阶段 2：精排 ----------
    var ranked = candidates.map(function (c) {
      var recipe = c.recipe;
      var cov = weightedCoverage(recipe, ownedSet);
      var complete = mainCompleteness(recipe, ownedSet);

      // 标签偏好命中：体现基于内容的推荐（content-based filtering）
      var tagHit = 0;
      if (preferences.length) {
        tagHit = recipe.tags.filter(function (t) { return preferences.indexOf(t) !== -1; }).length;
        tagHit = Math.min(tagHit, 2) * 0.025; // 最多加 5 分
      }

      // 匹配度只反映食材匹配程度；偏好加分仅用于排序，不污染匹配度语义
      var baseScore = 0.75 * cov + 0.25 * complete;
      var score = Math.max(0, Math.min(1, baseScore + tagHit));

      var owned = [], missingMain = [], missingOther = [];
      recipe.ingredients.forEach(function (item) {
        if (ownedSet.has(item.name)) owned.push(item);
        else if (item.role === 'main') missingMain.push(item);
        else missingOther.push(item);
      });

      return {
        id: recipe.id,
        name: recipe.name,
        category: recipe.category,
        time: recipe.time,
        difficulty: recipe.difficulty,
        tags: recipe.tags,
        steps: recipe.steps,
        tip: recipe.tip,
        score: score,
        match: Math.round(baseScore * 100),
        jaccard: c.jaccard,
        coverage: cov,
        mainComplete: complete,
        owned: owned,
        missing: missingMain.concat(missingOther),
        missingMain: missingMain,
        missingOther: missingOther,
        canCook: missingMain.length === 0,
        reason: buildReason(recipe, ownedSet)
      };
    });

    // 硬性过滤条件
    ranked = ranked.filter(function (r) {
      if (options.category && r.category !== options.category) return false;
      if (options.maxTime && r.time > options.maxTime) return false;
      if (options.onlyCanCook && !r.canCook) return false;
      return true;
    });

    ranked.sort(function (a, b) {
      // 主料齐全的优先，其次按得分
      if (a.canCook !== b.canCook) return a.canCook ? -1 : 1;
      return b.score - a.score;
    });

    return ranked;
  }

  /**
   * "最值得购买的食材"分析
   * 统计推荐结果中缺失频率最高的食材，提示用户买它能解锁多少道菜
   */
  function ingredientInsights(results, topN) {
    topN = topN || 6;
    var counter = {};
    results.forEach(function (r) {
      // 只看主料齐全、仅差少量配料的菜，提示才有行动价值
      if (!r.canCook && r.missingMain.length <= 1) {
        r.missing.forEach(function (item) {
          if (!counter[item.name]) counter[item.name] = { name: item.name, count: 0, recipes: [] };
          counter[item.name].count++;
          if (counter[item.name].recipes.length < 3) counter[item.name].recipes.push(r.name);
        });
      }
    });
    return Object.keys(counter)
      .map(function (k) { return counter[k]; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, topN);
  }

  /** 推荐结果的整体统计，用于图表展示 */
  function summarize(results) {
    var buckets = [
      { label: '90-100%', min: 90, max: 101, count: 0 },
      { label: '70-89%', min: 70, max: 90, count: 0 },
      { label: '50-69%', min: 50, max: 70, count: 0 },
      { label: '30-49%', min: 30, max: 50, count: 0 },
      { label: '<30%', min: 0, max: 30, count: 0 }
    ];
    results.forEach(function (r) {
      for (var i = 0; i < buckets.length; i++) {
        if (r.match >= buckets[i].min && r.match < buckets[i].max) { buckets[i].count++; break; }
      }
    });
    return {
      total: results.length,
      canCook: results.filter(function (r) { return r.canCook; }).length,
      avgMatch: results.length ? Math.round(results.reduce(function (s, r) { return s + r.match; }, 0) / results.length) : 0,
      buckets: buckets
    };
  }

  global.Recommender = {
    recommend: recommend,
    jaccard: jaccard,
    weightedCoverage: weightedCoverage,
    mainCompleteness: mainCompleteness,
    ingredientInsights: ingredientInsights,
    summarize: summarize
  };
})(window);
