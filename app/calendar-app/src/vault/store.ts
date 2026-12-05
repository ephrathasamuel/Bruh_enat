// Byte storage for the vault. IndexedDB in the browser (never localStorage), memory in tests.
export interface KvStore {
  get(key: string): Promise<Uint8Array | undefined>;
  put(key: string, value: Uint8Array): Promise<void>;
}

export function memoryStore(): KvStore & { dump(): Map<string, Uint8Array> } {
  const m = new Map<string, Uint8Array>();
  return {
    get: async (k) => (m.has(k) ? new Uint8Array(m.get(k)!) : undefined),
    put: async (k, v) => { m.set(k, new Uint8Array(v)); },
    dump: () => m,
  };
}

const DB = 'cal';
const OS = 'kv';
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(OS);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function idbStore(): KvStore {
  const open = db();
  const run = <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) =>
    open.then((d) => new Promise<T>((resolve, reject) => {
      const tx = d.transaction(OS, mode);
      const req = fn(tx.objectStore(OS));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
    }));
  return {
    get: async (k) => {
      const v = await run<unknown>('readonly', (s) => s.get(k));
      return v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : undefined;
    },
    put: async (k, v) => { await run('readwrite', (s) => s.put(v, k)); },
  };
}
