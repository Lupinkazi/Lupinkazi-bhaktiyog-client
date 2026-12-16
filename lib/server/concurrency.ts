import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Authoritative mutation state lives in the existing ADMIN_IMAGES R2 bucket.
// Unlike KV, R2 is globally strongly consistent and evaluates conditional
// writes atomically. Media routes only accept 64-hex image names, so the
// reserved system/ prefix is never publicly served.

export type StateRecord = Record<string, string>;
export type MutationKind = "save" | "delete";

export interface LastOperation {
  id: string;
  hash: string;
  operation: MutationKind;
}

export interface RevisionState {
  schema: 1;
  section: string;
  id: string;
  revision: number;
  deleted: boolean;
  record: StateRecord | null;
  updatedAt: number;
  lastOperation: LastOperation;
}

export const LEGACY_REVISION = "legacy:0";
export const NEW_REVISION = "new:0";

export function revisionToken(state: Pick<RevisionState, "revision">) {
  return "rev:" + state.revision;
}

type StoredState = { state: RevisionState; etag: string };
type ConditionalResult = "written" | "precondition-failed";

const memory = new Map<string, { state: RevisionState; etag: string }>();
let memoryEtag = 0;

function stateKey(section: string, id: string) {
  return `system/content-state/v1/${section}/${id}.json`;
}

function metric(op: string) {
  if (process.env.BHAKTI_METRICS === "staging") console.info("by-op", op, 1);
}

function isDevelopment() {
  return process.env.NODE_ENV === "development";
}

function parseState(text: string): RevisionState {
  const parsed = JSON.parse(text) as RevisionState;
  if (!parsed || parsed.schema !== 1 || typeof parsed.revision !== "number" ||
      typeof parsed.deleted !== "boolean" || !parsed.lastOperation ||
      typeof parsed.lastOperation.id !== "string") {
    throw new Error("Invalid revision state");
  }
  return parsed;
}

async function readRaw(section: string, id: string): Promise<StoredState | null> {
  const key = stateKey(section, id);
  if (isDevelopment()) {
    const found = memory.get(key);
    return found ? { state: structuredClone(found.state), etag: found.etag } : null;
  }
  const bucket = getCloudflareContext().env.ADMIN_IMAGES;
  if (!bucket) throw new Error("ADMIN_IMAGES unavailable");
  metric("r2-state-get");
  const object = await bucket.get(key);
  if (!object) return null;
  return { state: parseState(await object.text()), etag: object.etag };
}

function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function rateLimited(error: unknown) {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /\b429\b|rate.?limit|too many requests/i.test(text);
}

async function writeConditional(
  section: string,
  id: string,
  state: RevisionState,
  prior: StoredState | null,
): Promise<ConditionalResult> {
  const key = stateKey(section, id);
  const body = JSON.stringify(state);
  if (isDevelopment()) {
    const current = memory.get(key);
    if (!prior && current) return "precondition-failed";
    if (prior && (!current || current.etag !== prior.etag)) return "precondition-failed";
    memory.set(key, { state: structuredClone(state), etag: ++memoryEtag + "" });
    return "written";
  }
  const bucket = getCloudflareContext().env.ADMIN_IMAGES;
  if (!bucket) throw new Error("ADMIN_IMAGES unavailable");
  // Create-once uses etagDoesNotMatch: "*", which R2 serializes atomically
  // with competing creates. Updates require the exact previous ETag. The
  // R2Conditional object form is used rather than raw Headers because workerd
  // rejects an unquoted ETag in If-Match.
  const onlyIf = prior
    ? { etagMatches: prior.etag }
    : { etagDoesNotMatch: "*" };
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      metric("r2-state-put");
      const written = await bucket.put(key, body, { onlyIf, httpMetadata: { contentType: "application/json" } });
      return written ? "written" : "precondition-failed";
    } catch (error) {
      // R2 limits concurrent writes to one key to one per second. A short
      // bounded retry covers rapid consecutive admin clicks; the condition is
      // reused so a delayed write can never overwrite a newer revision.
      if (!rateLimited(error) || attempt === 4) throw error;
      await wait(250 * (attempt + 1));
    }
  }
  throw new Error("Revision write exhausted");
}

export async function readRevisionState(section: string, id: string): Promise<StoredState | null> {
  return readRaw(section, id);
}

export interface CommitInput {
  section: string;
  id: string;
  operation: MutationKind;
  create: boolean;
  expectedRevision: string;
  operationId: string;
  payloadHash: string;
  record: StateRecord | null;
}

export type CommitResult =
  | { status: "committed" | "replayed"; state: RevisionState }
  | { status: "conflict"; state: RevisionState | null }
  | { status: "invalid" };

export async function commitRevision(input: CommitInput): Promise<CommitResult> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await readRaw(input.section, input.id);
    if (current) {
      const { state } = current;
      if (state.lastOperation.id === input.operationId) {
        if (state.lastOperation.hash === input.payloadHash &&
            state.lastOperation.operation === input.operation) {
          return { status: "replayed", state };
        }
        return { status: "invalid" };
      }
      if (state.deleted ||
          input.expectedRevision !== revisionToken(state) ||
          (input.operation === "save" && input.record === null) ||
          (input.operation === "delete" && input.record !== null)) {
        return { status: "conflict", state };
      }
      if (input.operation === "save" && input.create) {
        return { status: "conflict", state };
      }
      if (input.operation === "delete" && input.create) {
        return { status: "invalid" };
      }
      const next: RevisionState = {
        schema: 1,
        section: input.section,
        id: input.id,
        revision: state.revision + 1,
        deleted: input.operation === "delete",
        record: input.operation === "save" ? input.record : null,
        updatedAt: Date.now(),
        lastOperation: {
          id: input.operationId,
          hash: input.payloadHash,
          operation: input.operation,
        },
      };
      const written = await writeConditional(input.section, input.id, next, current);
      if (written === "written") return { status: "committed", state: next };
      continue;
    }

    if (input.operation === "delete" && input.create) return { status: "invalid" };
    if (input.create && input.expectedRevision !== NEW_REVISION) {
      return { status: "conflict", state: null };
    }
    if (!input.create && input.expectedRevision !== LEGACY_REVISION) {
      return { status: "conflict", state: null };
    }
    if ((input.operation === "save" && input.record === null) ||
        (input.operation === "delete" && input.record !== null)) {
      return { status: "invalid" };
    }
    const next: RevisionState = {
      schema: 1,
      section: input.section,
      id: input.id,
      revision: 1,
      deleted: input.operation === "delete",
      record: input.operation === "save" ? input.record : null,
      updatedAt: Date.now(),
      lastOperation: {
        id: input.operationId,
        hash: input.payloadHash,
        operation: input.operation,
      },
    };
    const written = await writeConditional(input.section, input.id, next, null);
    if (written === "written") return { status: "committed", state: next };
    // Another writer created the first state object. Re-read and either report
    // its operation (idempotent replay) or a stale conflict.
  }
  throw new Error("Revision contention limit exceeded");
}
