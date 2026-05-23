/**
 * IndexedDB cache for demo project data.
 * First load fetches from DynamoDB via API, then caches locally.
 * Subsequent loads are instant from IndexedDB.
 */

const DB_NAME = 'helixar-demo-cache';
const DB_VERSION = 2; // Bumped to clear old cache with missing files
const STORE_FILES = 'files';
const STORE_CHATS = 'chats';
const STORE_META = 'meta';

// ─── Types ───────────────────────────────────────────────────────────

export interface DemoFileNode {
  id: string;
  projectId: string;
  parentId: string | null;
  name: string;
  type: 'folder' | 'file';
  fileType?: 'md' | 'json' | 'mp4' | 'image' | 'txt';
  canvasType?: string;  // youtube-library, tweet-feed, engagement-dashboard, scene-timeline, report
  content?: string;
  s3Key?: string;
  icon?: string;
  sortOrder: number;
  createdAt: string;
}

export interface CollapsibleBar {
  id: string;
  label: string;
  icon: string;
  summary: string;
  fileId: string;
}

export interface DemoChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  collapsibleBars?: CollapsibleBar[];
  timestamp: string;
}

export interface DemoChat {
  id: string;
  projectId: string;
  name: string;
  sortOrder: number;
  messages: DemoChatMessage[];
  createdAt: string;
}

// ─── IndexedDB Helper ────────────────────────────────────────────────

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      const oldVersion = event.oldVersion;
      
      // Clear old cache when upgrading from v1 to v2 (to get all 11 deep dives)
      if (oldVersion < 2) {
        if (db.objectStoreNames.contains(STORE_FILES)) {
          db.deleteObjectStore(STORE_FILES);
        }
        if (db.objectStoreNames.contains(STORE_CHATS)) {
          db.deleteObjectStore(STORE_CHATS);
        }
        if (db.objectStoreNames.contains(STORE_META)) {
          db.deleteObjectStore(STORE_META);
        }
      }
      
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        db.createObjectStore(STORE_FILES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CHATS)) {
        db.createObjectStore(STORE_CHATS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putAll<T extends { id: string }>(storeName: string, items: T[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getAll<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(request.error);
  });
}

async function getOne<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result as T | undefined);
    request.onerror = () => reject(request.error);
  });
}

async function setMeta(key: string, value: any): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    tx.objectStore(STORE_META).put({ key, value, updatedAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getMeta(key: string): Promise<any> {
  const result = await getOne<{ key: string; value: any; updatedAt: number }>(STORE_META, key);
  return result?.value;
}

// ─── Public API ──────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
const PROJECT_ID = 'bambee-campaign';

/**
 * Check if we have cached data that's still fresh (< 1 hour old)
 */
async function isCacheFresh(): Promise<boolean> {
  try {
    const ts = await getMeta(`cache-ts-${PROJECT_ID}`);
    if (!ts) return false;
    const age = Date.now() - ts;
    return age < 60 * 60 * 1000; // 1 hour
  } catch {
    return false;
  }
}

/**
 * Get demo file tree — from cache or API
 */
export async function getDemoFiles(forceRefresh = false): Promise<DemoFileNode[]> {
  // Try cache first
  if (!forceRefresh) {
    const fresh = await isCacheFresh();
    if (fresh) {
      const cached = await getAll<DemoFileNode>(STORE_FILES);
      if (cached.length > 0) {
        console.log(`📦 Demo files loaded from IndexedDB cache (${cached.length} items)`);
        return cached;
      }
    }
  }

  // Fetch from API
  console.log('🌐 Fetching demo files from API...');
  const res = await fetch(`${API_BASE}/api/demo/projects/${PROJECT_ID}/files`);
  if (!res.ok) throw new Error(`Failed to fetch files: ${res.status}`);
  const data = await res.json();
  const files: DemoFileNode[] = data.files || [];

  // Cache in IndexedDB
  await putAll(STORE_FILES, files);
  await setMeta(`cache-ts-${PROJECT_ID}`, Date.now());
  console.log(`💾 Cached ${files.length} files in IndexedDB`);

  return files;
}

/**
 * Get demo chats — from cache or API
 */
export async function getDemoChats(forceRefresh = false): Promise<DemoChat[]> {
  if (!forceRefresh) {
    const fresh = await isCacheFresh();
    if (fresh) {
      const cached = await getAll<DemoChat>(STORE_CHATS);
      if (cached.length > 0) {
        console.log(`📦 Demo chats loaded from IndexedDB cache (${cached.length} items)`);
        return cached;
      }
    }
  }

  console.log('🌐 Fetching demo chats from API...');
  const res = await fetch(`${API_BASE}/api/demo/projects/${PROJECT_ID}/chats`);
  if (!res.ok) throw new Error(`Failed to fetch chats: ${res.status}`);
  const data = await res.json();
  const chats: DemoChat[] = data.chats || [];

  await putAll(STORE_CHATS, chats);
  console.log(`💾 Cached ${chats.length} chats in IndexedDB`);

  return chats;
}

/**
 * Get a single file's content — from cache or API
 */
export async function getDemoFileContent(fileId: string): Promise<DemoFileNode | null> {
  // Check if we already have content in cache
  const cached = await getOne<DemoFileNode>(STORE_FILES, fileId);
  if (cached?.content) {
    return cached;
  }

  // Fetch content from API
  console.log(`🌐 Fetching file content for ${fileId}...`);
  const res = await fetch(`${API_BASE}/api/demo/projects/${PROJECT_ID}/files/${fileId}/content`);
  if (!res.ok) return null;
  const data = await res.json();
  const file = data.file as DemoFileNode;

  // Update cache with content
  if (file && cached) {
    const updated = { ...cached, content: file.content };
    await putAll(STORE_FILES, [updated]);
  }

  return file;
}

/**
 * Clear all cached demo data
 */
export async function clearDemoCache(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_FILES, STORE_CHATS, STORE_META], 'readwrite');
  tx.objectStore(STORE_FILES).clear();
  tx.objectStore(STORE_CHATS).clear();
  tx.objectStore(STORE_META).clear();
  console.log('🗑️ Demo cache cleared');
}
