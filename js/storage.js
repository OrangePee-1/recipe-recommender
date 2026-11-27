/**
 * storage.js — 浏览器本地存储与数据导入导出
 */
(function (global) {
  'use strict';

  var PREFIX = 'recipe-recommender:';

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      console.warn('[Store] 读取失败:', key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('[Store] 写入失败:', key, e);
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
  }

  function exportAll() {
    return {
      app: 'recipe-recommender',
      version: 1,
      exportedAt: new Date().toISOString(),
      ownedIngredients: read('owned', []),
      favorites: read('favorites', []),
      preferences: read('preferences', [])
    };
  }

  function importAll(data) {
    if (!data || data.app !== 'recipe-recommender') throw new Error('文件格式不正确，不是本应用导出的配置');
    if (Array.isArray(data.ownedIngredients)) write('owned', data.ownedIngredients);
    if (Array.isArray(data.favorites)) write('favorites', data.favorites);
    if (Array.isArray(data.preferences)) write('preferences', data.preferences);
    return true;
  }

  global.Store = {
    getOwned: function () { return read('owned', []); },
    setOwned: function (v) { return write('owned', v); },
    getFavorites: function () { return read('favorites', []); },
    setFavorites: function (v) { return write('favorites', v); },
    getPreferences: function () { return read('preferences', []); },
    setPreferences: function (v) { return write('preferences', v); },
    exportAll: exportAll,
    importAll: importAll,
    clearAll: function () { ['owned', 'favorites', 'preferences'].forEach(remove); }
  };
})(window);
