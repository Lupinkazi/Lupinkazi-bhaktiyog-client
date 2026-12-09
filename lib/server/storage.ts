import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Storage abstraction for admin content
// Works with KV in Cloudflare Workers and falls back to in-memory storage for dev

type StorageValue = Record<string, string> | null;

class MemoryStorage {
  private data: Map<string, StorageValue> = new Map();

  async get(key: string): Promise<StorageValue> {
    return this.data.get(key) ?? null;
  }

  async put(key: string, value: StorageValue): Promise<void> {
    if (value === null) {
      this.data.delete(key);
    } else {
      this.data.set(key, value);
    }
  }

  async list(prefix: string): Promise<string[]> {
    const keys: string[] = [];
    for (const [key] of this.data) {
      if (key.startsWith(prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }
}

class KVStorage {
  private kv: KVNamespace;

  constructor(kv: KVNamespace) {
    this.kv = kv;
  }

  async get(key: string): Promise<StorageValue> {
    const value = await this.kv.get(key, "json");
    return value as StorageValue;
  }

  async put(key: string, value: StorageValue): Promise<void> {
    if (value === null) {
      await this.kv.delete(key);
    } else {
      await this.kv.put(key, JSON.stringify(value));
    }
  }

  async list(prefix: string): Promise<string[]> {
    const keys: string[] = [];
    let cursor: string | undefined;
    
    // Handle KV pagination - iterate until all keys are retrieved
    do {
      const result = await this.kv.list({ prefix, cursor });
      keys.push(...result.keys.map((k) => k.name));
      cursor = result.list_complete ? undefined : result.cursor;
    } while (cursor);
    
    return keys;
  }
}

// Global in-memory storage for development
const memoryStorage = new MemoryStorage();

export function getStorage() {
  try {
    const ctx = getCloudflareContext();
    if (ctx?.env?.ADMIN_CONTENT) {
      return new KVStorage(ctx.env.ADMIN_CONTENT);
    }
  } catch {
    // Not in Cloudflare context, use memory storage
  }
  return memoryStorage;
}
