import { openDB, IDBPDatabase } from "idb";

const DB_NAME = "ai-workspace";
const STORE_NAME = "files";

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "path" });
        }
      },
    });
  }
  return dbPromise;
}

export const db = {
  async get(path: string): Promise<string | undefined> {
    const db = await getDB();
    const entry = await db.get(STORE_NAME, path);
    return entry?.content;
  },
  async set(path: string, content: string): Promise<void> {
    const db = await getDB();
    await db.put(STORE_NAME, { path, content, updatedAt: Date.now() });
  },
  async clear(path: string): Promise<void> {
    const db = await getDB();
    await db.delete(STORE_NAME, path);
  },
};
