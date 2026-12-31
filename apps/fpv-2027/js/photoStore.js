// 2027 跨年烟火大会 · 本地照片仓库（IndexedDB）
// 作用：把用户在手机上选的照片（已压缩成 JPEG 的 Blob）保存在这台设备的浏览器里，
//       刷新页面 / 下次再打开时自动恢复，不用重新选。
// 说明：数据只存在本机浏览器（iOS 无痕模式或存储被禁用时会自动降级为「仅本次有效」）。

const DB_NAME = 'fw2027-photos';
const DB_VERSION = 1;
const STORE = 'photos';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('indexedDB unavailable'));
      return;
    }
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('indexedDB open failed'));
    req.onblocked = () => reject(new Error('indexedDB blocked'));
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('tx error'));
    tx.onabort = () => reject(tx.error || new Error('tx aborted'));
  });
}

// 保存一组照片（会覆盖旧的一组；最多 24 张）
export async function savePhotos(blobs) {
  try {
    const list = Array.from(blobs || []).filter(Boolean).slice(0, 24);
    if (!list.length) return false;
    const db = await openDB();
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    store.clear();
    list.forEach((blob, i) => {
      store.put({
        id: i + 1,
        blob,
        type: blob.type || 'image/jpeg',
        savedAt: Date.now(),
      });
    });
    await txDone(tx);
    db.close();
    return true;
  } catch (err) {
    return false;
  }
}

// 读取上次保存的照片（按顺序返回 Blob 数组；没有就返回空数组）
export async function loadPhotos() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    const rows = await new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error || new Error('read failed'));
    });
    try { db.close(); } catch (e) {}
    return rows
      .filter((r) => r && r.blob)
      .sort((a, b) => a.id - b.id)
      .map((r) => r.blob);
  } catch (err) {
    return [];
  }
}

// 清空照片仓库
export async function clearPhotos() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    await txDone(tx);
    db.close();
    return true;
  } catch (err) {
    return false;
  }
}
