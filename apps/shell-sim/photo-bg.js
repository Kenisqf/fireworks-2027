/*!
 * photo-bg.js — 「照片当夜空」手机端插图（点哪放哪 · 2027 跨年合集增强）
 * ---------------------------------------------------------------------------
 * 在烟花舞台的最底层铺一张你自己的照片（从手机相册选 / 拍照），
 * 烟花画布是 mix-blend-mode: lighten，会直接叠在照片上「点亮」你的照片；
 * 照片在本机压到 ≤1600px 的 JPEG 存进 IndexedDB，刷新 / 下次打开自动恢复。
 *
 * 界面：右下角「🖼 照片」按钮（插入 / 换照片）+「✕」按钮（移除照片，有照片时才出现）。
 * 不会改动原来的任何烟花功能、菜单与画布逻辑。
 */
(function () {
  'use strict';

  var DB_NAME = 'shellsim-photo-bg';
  var STORE = 'photo';
  var KEY = 'bg';
  var MAX_SIDE = 1600;
  var QUALITY = 0.85;

  /* ---------------- IndexedDB（本机保存一张背景照片） ---------------- */
  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('no indexedDB'));
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function savePhoto(blob) {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(blob, KEY);
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = tx.onabort = function () { db.close(); resolve(false); };
      });
    }).catch(function () { return false; });
  }
  function loadPhoto() {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var req = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
        req.onsuccess = function () { db.close(); resolve(req.result || null); };
        req.onerror = function () { db.close(); resolve(null); };
      });
    }).catch(function () { return null; });
  }
  function removePhoto() {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(KEY);
        tx.oncomplete = tx.onerror = tx.onabort = function () { db.close(); resolve(); };
      });
    }).catch(function () {});
  }

  /* ---------------- 压缩（手机原图先缩到 ≤1600px JPEG） ---------------- */
  function compress(file, maxSide, quality) {
    maxSide = maxSide || MAX_SIDE;
    quality = quality || QUALITY;
    return new Promise(function (resolve) {
      var done = false;
      function finish(b) { if (!done) { done = true; resolve(b || file); } }
      function fallback() {
        imgFallback(file, maxSide, quality).then(finish).catch(function () { finish(file); });
      }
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
  function imgFallback(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        try {
          var scale = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight));
          var w = Math.max(1, Math.round(im.naturalWidth * scale));
          var h = Math.max(1, Math.round(im.naturalHeight * scale));
          var cvs = document.createElement('canvas');
          cvs.width = w; cvs.height = h;
          cvs.getContext('2d').drawImage(im, 0, 0, w, h);
          URL.revokeObjectURL(url);
          cvs.toBlob(function (b) { if (b) resolve(b); else reject(new Error('toBlob failed')); }, 'image/jpeg', quality);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode failed')); };
      im.src = url;
    });
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    var canvasContainer = document.querySelector('.canvas-container');
    if (!canvasContainer) return;

    // 样式
    var css = document.createElement('style');
    css.id = 'simpb-css';
    css.textContent = [
      '#sim-photo-bg{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:center;pointer-events:none;opacity:0;transition:opacity .9s ease;filter:brightness(.82) saturate(1.06);user-select:none;-webkit-user-drag:none}',
      '#sim-photo-scrim{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .9s ease;background:radial-gradient(120% 90% at 50% 100%,rgba(3,4,26,.04) 0%,rgba(3,4,26,.20) 55%,rgba(3,4,26,.50) 100%)}',
      '#sim-photo-ui{position:absolute;right:10px;bottom:10px;z-index:10;display:flex;flex-direction:column;gap:8px;align-items:flex-end}',
      '.simpb-btn{appearance:none;-webkit-appearance:none;border:1px solid rgba(255,255,255,.30);background:rgba(0,0,0,.42);color:rgba(255,255,255,.88);font:600 12px/1 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:.05em;padding:11px 13px;border-radius:999px;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);white-space:nowrap;touch-action:manipulation;opacity:.82;transition:opacity .2s,background .2s;box-shadow:0 4px 16px rgba(0,0,0,.4)}',
      '.simpb-btn:hover{opacity:1;background:rgba(0,0,0,.62)}',
      '.simpb-btn:active{transform:scale(.96)}',
      '.simpb-btn[hidden]{display:none}',
      '#sim-photo-toast{position:absolute;left:50%;bottom:72px;transform:translate(-50%,6px);z-index:11;max-width:82%;text-align:center;padding:9px 15px;border-radius:999px;background:rgba(0,0,0,.66);border:1px solid rgba(255,255,255,.22);color:#ffeccc;font:600 12.5px/1.45 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;pointer-events:none;opacity:0;transition:opacity .3s ease,transform .3s ease;box-sizing:border-box}',
      '#sim-photo-toast.on{opacity:1;transform:translate(-50%,0)}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(css);

    // 照片层 + 暗角（插在两个 canvas 之前 → 烟花画布永远在最上面）
    var img = document.createElement('img');
    img.id = 'sim-photo-bg';
    img.alt = '';
    img.draggable = false;
    var scrim = document.createElement('div');
    scrim.id = 'sim-photo-scrim';
    var first = canvasContainer.firstChild;
    canvasContainer.insertBefore(img, first);
    canvasContainer.insertBefore(scrim, first);

    // 按钮
    var ui = document.createElement('div');
    ui.id = 'sim-photo-ui';
    var btnPick = document.createElement('button');
    btnPick.type = 'button';
    btnPick.className = 'simpb-btn';
    btnPick.id = 'sim-photo-pick';
    btnPick.textContent = '🖼 照片';
    btnPick.title = '从手机相册 / 拍照选一张照片，当烟花夜空';
    var btnClear = document.createElement('button');
    btnClear.type = 'button';
    btnClear.className = 'simpb-btn';
    btnClear.id = 'sim-photo-clear';
    btnClear.textContent = '✕ 移除';
    btnClear.title = '移除照片，恢复黑色夜空';
    btnClear.hidden = true;
    ui.appendChild(btnPick);
    ui.appendChild(btnClear);
    canvasContainer.appendChild(ui);

    // 轻提示
    var toastEl = document.createElement('div');
    toastEl.id = 'sim-photo-toast';
    toastEl.setAttribute('role', 'status');
    canvasContainer.appendChild(toastEl);
    var toastTimer = 0;
    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
    }

    // 阻止按钮上的触摸 / 鼠标事件落到 document（Stage.js 在 document 上监听，
    // 否则点右下角会被当成「调速度 / 放烟花」）
    ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'pointerup', 'mouseup'].forEach(function (t) {
      ui.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });

    var inputEl = document.createElement('input');
    inputEl.type = 'file';
    inputEl.accept = 'image/*';
    inputEl.id = 'sim-photo-input';
    inputEl.setAttribute('aria-hidden', 'true');
    inputEl.tabIndex = -1;
    // 不用 display:none：个别手机浏览器对 display:none 的 file input 调不起相册
    inputEl.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.appendChild(inputEl);

    var curUrl = null;

    function showPhoto(blob) {
      if (curUrl) { try { URL.revokeObjectURL(curUrl); } catch (e) {} curUrl = null; }
      try { curUrl = URL.createObjectURL(blob); } catch (e) { return; }
      var myUrl = curUrl;
      img.onload = function () {
        if (curUrl !== myUrl) return;
        img.style.opacity = '1';
        scrim.style.opacity = '1';
      };
      img.src = myUrl;
      btnPick.textContent = '🖼 换照片';
      btnClear.hidden = false;
    }

    function hidePhoto() {
      img.style.opacity = '0';
      scrim.style.opacity = '0';
      btnPick.textContent = '🖼 照片';
      btnClear.hidden = true;
      setTimeout(function () {
        if (img.style.opacity === '0') {
          img.removeAttribute('src');
          if (curUrl) { try { URL.revokeObjectURL(curUrl); } catch (e) {} curUrl = null; }
        }
      }, 950);
    }

    btnPick.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      inputEl.click();
    });
    btnClear.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      hidePhoto();
      removePhoto();
      toast('已移除照片，恢复黑色夜空');
    });

    inputEl.addEventListener('change', function () {
      var file = inputEl.files && inputEl.files[0];
      try { inputEl.value = ''; } catch (e) {}
      if (!file) return;
      toast('正在处理照片…');
      compress(file).then(function (blob) {
        if (!blob) { toast('没有读到图片，换一张试试'); return; }
        showPhoto(blob);
        savePhoto(blob);
        toast('已插入照片：点屏幕放烟花，会点亮你的照片（已存在本机）');
      });
    });

    // 启动时恢复上次插入的照片
    loadPhoto().then(function (blob) {
      if (blob) showPhoto(blob);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
