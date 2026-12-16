import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Storage abstraction for admin content
// Works with KV in Cloudflare Workers and falls back to in-memory storage for dev

// Tombstone marker for deleted records
const TOMBSTONE = { __deleted: true };

type StorageValue = Record<string, string> | typeof TOMBSTONE | null;

class MemoryStorage {
  private data: Map<string, StorageValue> = new Map();

  async get(key: string): Promise<StorageValue> {
    const value = this.data.get(key);
    if (value === undefined) return null;
    return value;
  }

  async put(key: string, value: StorageValue): Promise<void> {
    if (value === null) {
      // Store tombstone marker instead of deleting
      this.data.set(key, TOMBSTONE);
    } else {
      this.data.set(key, value);
    }
  }

  async many(keys: string[]) {
    return new Map(keys.map(key => [key, this.data.get(key) ?? null]));
  }

  async page(prefix: string, cursor: string | undefined, limit: number) {
    const keys = [...this.data.keys()].filter(k => k.startsWith(prefix) && (!cursor || k > cursor)).sort();
    return { keys: keys.slice(0, limit), next: keys.length > limit ? keys[limit-1] : undefined };
  }
}

// Staging operation counts, never keys, values or request headers.
function count(op: string, units = 1) {
  if (process.env.BHAKTI_METRICS === "staging") console.info("by-op",op,units);
}

class KVStorage {
  constructor(private kv: KVNamespace) {}

  async get(key: string) {
    count("read");
    return this.kv.get<StorageValue>(key, {type: "json"});
  }

  async many(keys: string[]) {
    count("read",keys.length);
    return this.kv.get<StorageValue>(keys, {type: "json"});
  }

  async put(key: string, value: StorageValue) {
    count("write");
    await this.kv.put(key, JSON.stringify(value ?? TOMBSTONE));
  }

  async page(prefix: string, cursor: string | undefined, limit: number) {
    count("list");
    const result = await this.kv.list({prefix, cursor, limit});
    return {keys: result.keys.map(k => k.name), next: result.list_complete ? undefined : result.cursor};
  }
}

const memoryStorage = new MemoryStorage();

export function getStorage() {
  if (process.env.NODE_ENV === "development") return memoryStorage;
  const kv = getCloudflareContext().env.ADMIN_CONTENT;
  if (!kv) throw new Error("ADMIN_CONTENT unavailable");
  return new KVStorage(kv);
}

export function isTombstone(value: StorageValue): value is typeof TOMBSTONE {
  return value !== null && typeof value === "object" && "__deleted" in value && value.__deleted === true;
}
