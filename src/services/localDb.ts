import { AppSettings, CultivationBatch, Language, WeatherReading } from '../types/mushroom';

const DB_NAME = 'mushroom_growth_assistant_db';
const DB_VERSION = 1;
const STORE_BATCHES = 'batches';
const STORE_SETTINGS = 'settings';
const FALLBACK_KEY = 'mga_offline_fallback_v1';

const DEFAULT_SETTINGS: AppSettings = {
  id: 'app_settings',
  language: 'en',
  activeBatchId: null,
  onboardingCompleted: false,
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_BATCHES)) {
        const batchStore = db.createObjectStore(STORE_BATCHES, { keyPath: 'id' });
        batchStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

interface FallbackState {
  settings: AppSettings;
  batches: CultivationBatch[];
}

function readFallback(): FallbackState {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return { settings: DEFAULT_SETTINGS, batches: [] };
    const parsed = JSON.parse(raw) as FallbackState;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      batches: Array.isArray(parsed.batches) ? parsed.batches : [],
    };
  } catch {
    return { settings: DEFAULT_SETTINGS, batches: [] };
  }
}

function writeFallback(state: FallbackState): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted mode
  }
}

export async function loadAppState(): Promise<{ settings: AppSettings; batches: CultivationBatch[] }> {
  try {
    const db = await openDatabase();
    const [settings, batches] = await Promise.all([
      new Promise<AppSettings>((resolve, reject) => {
        const tx = db.transaction(STORE_SETTINGS, 'readonly');
        const store = tx.objectStore(STORE_SETTINGS);
        const req = store.get('app_settings');
        req.onsuccess = () => resolve((req.result as AppSettings) ?? DEFAULT_SETTINGS);
        req.onerror = () => reject(req.error);
      }),
      new Promise<CultivationBatch[]>((resolve, reject) => {
        const tx = db.transaction(STORE_BATCHES, 'readonly');
        const store = tx.objectStore(STORE_BATCHES);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result as CultivationBatch[]) ?? [];
          list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      }),
    ]);
    db.close();
    // Sync to fallback mirror
    writeFallback({ settings, batches });
    return { settings, batches };
  } catch {
    return readFallback();
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const current = readFallback();
  writeFallback({ ...current, settings });
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      tx.objectStore(STORE_SETTINGS).put(settings);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback already persisted
  }
}

export async function saveBatch(batch: CultivationBatch): Promise<void> {
  const current = readFallback();
  const nextBatches = [batch, ...current.batches.filter((b) => b.id !== batch.id)];
  writeFallback({ ...current, batches: nextBatches });
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BATCHES, 'readwrite');
      tx.objectStore(STORE_BATCHES).put(batch);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback already persisted
  }
}

export async function updateBatchWeather(
  batchId: string,
  reading: WeatherReading
): Promise<CultivationBatch | null> {
  const state = await loadAppState();
  const target = state.batches.find((b) => b.id === batchId);
  if (!target) return null;

  const updated: CultivationBatch = {
    ...target,
    latestWeather: reading,
    weatherHistory: [reading, ...target.weatherHistory].slice(0, 60),
  };
  await saveBatch(updated);
  return updated;
}

export async function deleteBatchById(batchId: string): Promise<void> {
  const current = readFallback();
  writeFallback({
    ...current,
    batches: current.batches.filter((b) => b.id !== batchId),
  });
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BATCHES, 'readwrite');
      tx.objectStore(STORE_BATCHES).delete(batchId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback already updated
  }
}

export async function resetAllLocalData(keepLanguage?: Language): Promise<AppSettings> {
  const nextSettings: AppSettings = {
    ...DEFAULT_SETTINGS,
    language: keepLanguage ?? 'en',
  };
  writeFallback({ settings: nextSettings, batches: [] });
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_BATCHES, STORE_SETTINGS], 'readwrite');
      tx.objectStore(STORE_BATCHES).clear();
      tx.objectStore(STORE_SETTINGS).put(nextSettings);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback cleared
  }
  return nextSettings;
}
