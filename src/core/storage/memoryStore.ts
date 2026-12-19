import type { KeyValueStore } from './keyValueStore';

/** Deterministic in-memory store used by unit tests and web previews. */
export class MemoryStore implements KeyValueStore {
  private readonly data = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.data.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.data.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.data.delete(key);
  }

  snapshot(): Record<string, string> {
    return Object.fromEntries(this.data);
  }
}
