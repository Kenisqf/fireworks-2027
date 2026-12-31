/*!
 * photo-sky.js — 「照片当夜空」手机端插图（2027 跨年合集增强）
 * ---------------------------------------------------------------------------
 * 给 Grand Fireworks 的页面加一个「📷 插入照片」入口：
 *   点按钮 → 打开手机相册 / 拍照（可多选）→ 照片在本机压到 ≤1600px 的 JPEG →
 *   铺满全屏当作夜空背景（烟花依旧在照片上方绽放）→ 存入本机 IndexedDB，
 *   刷新或下次打开自动恢复；随时可以「✕ 移除照片」回到原来的夜空。
 *
 * 用法（经典脚本，放在 </body> 前；不要加 defer，确保 document.currentScript 可读）：
 *   <script src="photo-sky.js"></script>                          页面里自动在右侧生成悬浮按钮
 *   <script src="photo-sky.js" data-layer-in="#stage"></script>   把照片层插进 #stage（烟花也在 #stage 里时用，照片层 z-index:-1）
 *   <script src="photo-sky.js" data-floating="0"></script>        不生成悬浮按钮，由页面自己调 GFSky.pick() / GFSky.clear()
 *
 * 对外接口：window.GFSky = { pick(), clear(), count(), onChange(fn), restore() }
 */
(function () {
  'use strict';

  var me = document.currentScript;
  var DS = (me && me.dataset) || {};
  var LAYER_IN = DS.layerIn || '';
  var FLOATING = DS.floating !== '0';

  var DB_NAME = 'gf-photo-sky';
  var STORE = 'photos';
  var MAX = 12;            // 最多同时保存 / 轮播 12 张
  var MAX_SIDE = 1600;     // 长边压到 1600px（够铺满手机屏，又不占内存）
  var QUALITY = 0.84;
  var SLIDE_MS = 8000;     // 多张时每隔 8 秒柔和交叉淡入下一张

  /* ------------------------------------------------------------------ *
   *  IndexedDB（本机保存，刷新后还在）
   * ------------------------------------------------------------------ */
  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('no indexedDB'));
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function savePhotos(blobs) {
    var list = (blobs || []).slice(0, MAX);
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, 'readwrite');
        var st = tx.objectStore(STORE);
        st.clear();
        list.forEach(function (b, i) {
          st.put({ id: i + 1, blob: b, type: b.type || 'image/jpeg', savedAt: Date.now() });
        });
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = tx.onabort = function () { db.close(); resolve(false); };
      });
    }).catch(function () { return false; });
  }

  function loadPhotos() {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).getAll();
        req.onsuccess = function () {
          var rows = (req.result || []).sort(function (a, b) { return a.id - b.id; });
          db.close();
          resolve(rows.map(function (r) { return r.blob; }).filter(Boolean));
        };
        req.onerror = function () { db.close(); resolve([]); };
      });
    }).catch(function () { return []; });
  }

  /* ------------------------------------------------------------------ *
   *  照片压缩（手机原图 12MP+ 先缩到 1600px JPEG）
   * ------------------------------------------------------------------ */
  function compress(file, maxSide, quality) {
    maxSide = maxSide || MAX_SIDE;
    quality = quality || QUALITY;
    return new Promise(function (resolve) {
      var done = false;
      function finish(blob) { if (!done) { done = true; resolve(blob || file); } }
      var fallback = function () {
        imgFallback(file, maxSide, quality).then(finish).catch(function () { finish(file); });
      };
      try {
        if (typeof createImageBitmap === 'function') {
          createImageBitmap(file).then(function (bmp) {
            try {
              var scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
              if (scale >= 0.99 && file.size <= 400 * 1024) {
                if (bmp.close) bmp.close();
                return finish(file);
              }
              var w = Math.max(1, Math.round(bmp.width * scale));
              var h = Math.max(1, Math.round(bmp.height * scale));
              var cvs = document.createElement('canvas');
              cvs.width = w; cvs.height = h;
              cvs.getContext('2d').drawImage(bmp, 0, 0, w, h);
              if (bmp.close) bmp.close();
              cvs.toBlob(function (b) { finish(b); }, 'image/jpeg', quality);
            } catch (e) { finish(file); }
          }).catch(fallback);
        } else {
          fallback();
        }
      } catch (e) { finish(file); }
    });
  }

  // 老浏览器 / 个别相册格式：用 <img> 解码兜底
  function imgFallback(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var cvs = document.createElement('canvas');
          cvs.width = w; cvs.height = h;
          cvs.getContext('2d').drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          cvs.toBlob(function (b) { if (b) resolve(b); else reject(new Error('toBlob failed')); }, 'image/jpeg', quality);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image decode failed')); };
      img.src = url;
    });
  }

  /* ------------------------------------------------------------------ *
   *  样式
   * ------------------------------------------------------------------ */
  function ensureStyle() {
    if (document.getElementById('gfsky-css')) return;
    var css = document.createElement('style');
    css.id = 'gfsky-css';
    css.textContent = [
      '#gfsky-layer{position:fixed;inset:0;overflow:hidden;pointer-events:none;background:#03041a;opacity:0;transition:opacity .9s ease}',
      '#gfsky-layer.gfsky-in-stage{z-index:-1}',
      '#gfsky-layer:not(.gfsky-in-stage){z-index:0}',
      '.gfsky-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:0;transform:scale(1.085);transition:opacity 1.5s ease,transform 9s linear;will-change:opacity,transform;user-select:none;-webkit-user-drag:none}',
      '.gfsky-slide.gfsky-on{opacity:1;transform:scale(1)}',
      '#gfsky-scrim{position:absolute;inset:0;pointer-events:none;background:radial-gradient(115% 85% at 50% 100%,rgba(3,4,26,.08) 0%,rgba(3,4,26,.20) 52%,rgba(3,4,26,.50) 100%)}',
      '#gfsky-ui{position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;flex-direction:column;gap:8px;align-items:flex-end;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}',
      '#gfsky-ui button{appearance:none;-webkit-appearance:none;border:1px solid rgba(255,210,120,.52);background:rgba(8,10,32,.72);color:#ffe9b8;font:600 13px/1 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:.03em;padding:11px 13px;border-radius:999px;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.35);touch-action:manipulation}',
      '#gfsky-ui button:active{transform:scale(.96)}',
      '#gfsky-ui button[hidden]{display:none}',
      '#gfsky-toast{position:fixed;left:50%;top:13%;transform:translate(-50%,-6px);z-index:2147483001;max-width:86vw;text-align:center;padding:10px 16px;border-radius:999px;background:rgba(8,10,32,.86);border:1px solid rgba(255,210,120,.42);color:#ffe9b8;font:600 13px/1.45 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;pointer-events:none;opacity:0;transition:opacity .35s ease,transform .35s ease;box-sizing:border-box}',
      '#gfsky-toast.gfsky-show{opacity:1;transform:translate(-50%,0)}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(css);
  }

  var toastTimer = 0;
  function toast(msg) {
    ensureStyle();
    var el = document.getElementById('gfsky-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gfsky-toast';
      el.setAttribute('role', 'status');
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('gfsky-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('gfsky-show'); }, 2800);
  }

  /* ------------------------------------------------------------------ *
   *  照片层（固定全屏，铺在烟花画布下面、页面背景上面）
   * ------------------------------------------------------------------ */
  var layer = null;
  var slides = [];
  var urls = [];
  var cur = 0;
  var cycleTimer = 0;
  var listeners = [];

  function ensureLayer() {
    if (layer) return layer;
    ensureStyle();
    layer = document.createElement('div');
    layer.id = 'gfsky-layer';
    layer.setAttribute('aria-hidden', 'true');
    var host = null;
    if (LAYER_IN) {
      try { host = document.querySelector(LAYER_IN); } catch (e) { host = null; }
    }
    if (host) {
      layer.classList.add('gfsky-in-stage');
      host.insertBefore(layer, host.firstChild);
    } else {
      var body = document.body || document.documentElement;
      body.insertBefore(layer, body.firstChild);
    }
    var scrim = document.createElement('div');
    scrim.id = 'gfsky-scrim';
    layer.appendChild(scrim);
    return layer;
  }

  function showSlide(n) {
    if (!slides.length) return;
    cur = (n + slides.length) % slides.length;
    for (var i = 0; i < slides.length; i++) {
      slides[i].classList.toggle('gfsky-on', i === cur);
    }
  }

  function startCycle() {
    clearInterval(cycleTimer);
    cycleTimer = 0;
    if (slides.length > 1) {
      cycleTimer = setInterval(function () { showSlide(cur + 1); }, SLIDE_MS);
    }
  }

  function emit() {
    var n = slides.length;
    listeners.forEach(function (fn) { try { fn(n); } catch (e) {} });
  }

  function applyBlobs(blobs) {
    ensureLayer();
    var list = (blobs || []).filter(Boolean).slice(0, MAX);
    // 清掉旧幻灯片与 blob URL
    slides.forEach(function (img) { if (img.parentNode) img.parentNode.removeChild(img); });
    slides = [];
    urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    urls = [];
    cur = 0;
    var scrim = layer.querySelector('#gfsky-scrim');
    list.forEach(function (blob, i) {
      var url;
      try { url = URL.createObjectURL(blob); } catch (e) { return; }
      urls.push(url);
      var img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.className = 'gfsky-slide' + (i === 0 ? ' gfsky-on' : '');
      img.src = url;
      layer.insertBefore(img, scrim);
      slides.push(img);
    });
    layer.style.opacity = slides.length ? '1' : '0';
    startCycle();
    emit();
  }

  function setBlobs(blobs, persist) {
    var list = (blobs || []).filter(Boolean).slice(0, MAX);
    applyBlobs(list);
    if (persist !== false) savePhotos(list);
  }

  /* ------------------------------------------------------------------ *
   *  选图 / 移除
   * ------------------------------------------------------------------ */
  var inputEl = null;
  function ensureInput() {
    if (inputEl) return inputEl;
    inputEl = document.createElement('input');
    inputEl.type = 'file';
    inputEl.accept = 'image/*';
    inputEl.multiple = true;
    inputEl.id = 'gfsky-input';
    inputEl.setAttribute('aria-hidden', 'true');
    inputEl.tabIndex = -1;
    // 注意：不用 display:none，个别手机浏览器对 display:none 的 file input 调不起相册
    inputEl.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    (document.body || document.documentElement).appendChild(inputEl);
    inputEl.addEventListener('change', function () {
      var picked = Array.prototype.slice.call(inputEl.files || []).slice(0, MAX);
      try { inputEl.value = ''; } catch (e) {}
      if (!picked.length) return;
      toast('正在处理 ' + picked.length + ' 张照片…');
      Promise.all(picked.map(function (f) { return compress(f); })).then(function (blobs) {
        blobs = blobs.filter(Boolean);
        if (!blobs.length) { toast('没有读到图片，换一张试试'); return; }
        setBlobs(blobs, true);
        toast('已插入 ' + blobs.length + ' 张照片：烟花会在你的照片上绽放（已存在本机）');
      });
    });
    return inputEl;
  }

  function pick() {
    ensureInput().click();
  }

  function clear() {
    setBlobs([], true);
    toast('已移除照片，恢复原来的夜空');
  }

  function count() { return slides.length; }

  function onChange(fn) {
    if (typeof fn !== 'function') return;
    listeners.push(fn);
    try { fn(slides.length); } catch (e) {}
  }

  function restore() {
    return loadPhotos().then(function (blobs) {
      if (blobs && blobs.length) applyBlobs(blobs);
      else emit();
      return blobs ? blobs.length : 0;
    }).catch(function () { emit(); return 0; });
  }

  /* ------------------------------------------------------------------ *
   *  悬浮按钮（页面没有自己放按钮时）
   * ------------------------------------------------------------------ */
  function mountFloatingUI() {
    ensureStyle();
    if (document.getElementById('gfsky-ui')) return;
    var ui = document.createElement('div');
    ui.id = 'gfsky-ui';
    var btnPick = document.createElement('button');
    btnPick.type = 'button';
    btnPick.id = 'gfsky-btn';
    btnPick.textContent = '📷 插入照片';
    btnPick.title = '从手机相册 / 拍照选照片，铺满夜空当背景';
    var btnClear = document.createElement('button');
    btnClear.type = 'button';
    btnClear.id = 'gfsky-clear';
    btnClear.textContent = '✕ 移除照片';
    btnClear.hidden = true;
    ui.appendChild(btnPick);
    ui.appendChild(btnClear);
    (document.body || document.documentElement).appendChild(ui);
    btnPick.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pick(); });
    btnClear.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); clear(); });
    // 让点击 / 触摸不要触发底层页面的「点哪放哪」或手势
    ['pointerdown', 'mousedown', 'touchstart', 'touchend'].forEach(function (t) {
      ui.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    onChange(function (n) {
      btnPick.textContent = n ? '📷 换照片 · ' + n : '📷 插入照片';
      btnClear.hidden = !n;
    });
  }

  /* ------------------------------------------------------------------ *
   *  启动
   * ------------------------------------------------------------------ */
  window.GFSky = { pick: pick, clear: clear, count: count, onChange: onChange, restore: restore };

  function boot() {
    if (FLOATING) mountFloatingUI();
    restore();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
