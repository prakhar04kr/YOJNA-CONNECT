/**
 * In-memory TTL cache — keeps hot endpoints cheap without Redis.
 * Suitable for single-instance and multi-instance (each process caches locally).
 */
export class TtlCache {
  constructor({ defaultTtlMs = 60_000, maxEntries = 500 } = {}) {
    this.defaultTtlMs = defaultTtlMs;
    this.maxEntries = maxEntries;
    this.store = new Map();
  }

  _now() {
    return Date.now();
  }

  get(key) {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (hit.expiresAt <= this._now()) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: this._now() + ttlMs });
    return value;
  }

  delete(key) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }

  /** Cache-aside helper */
  async getOrSet(key, loader, ttlMs = this.defaultTtlMs) {
    const cached = this.get(key);
    if (cached !== undefined) return cached;
    const value = await loader();
    return this.set(key, value, ttlMs);
  }
}

export const cache = new TtlCache({ defaultTtlMs: 60_000, maxEntries: 1000 });
