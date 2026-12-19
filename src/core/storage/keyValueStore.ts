/** Minimal key/value contract so data sources stay testable and swappable. */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export class JsonStore {
  constructor(private readonly store: KeyValueStore) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.store.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      await this.store.removeItem(key);
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    await this.store.setItem(key, JSON.stringify(value));
  }

  async remove(key: string): Promise<void> {
    await this.store.removeItem(key);
  }
}
