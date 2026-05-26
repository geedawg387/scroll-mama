import type { QueryMeta } from "../types/query";
import type { ConfiguredSource, SourceProfileId } from "../types/source";
import type { RowLimitMode, TableResult } from "../types/tableResult";
import {
  normalizeFixturePath,
  resolveProfileFromPath,
  getProfileMeta,
} from "./mockScenario";
import { executeMockSql } from "./mockExecutor";
import { getMockQueryById, MOCK_QUERIES } from "./mockQueries";
import {
  delay,
  formatMockLoadStatus,
  getMockFileReadDelayMs,
  type MockLoadProgress,
} from "./mockLoadTiming";
import { applyRowLimit, getMockTableForProfile } from "./mockResults";

export function resolveSourceProfile(source: ConfiguredSource): SourceProfileId {
  if (source.path) {
    const fromPath = resolveProfileFromPath(source.path);
    if (!fromPath) {
      throw new Error(
        `Unknown fixture path: ${source.path}. Use fixtures/table1/orders.csv through table5.`
      );
    }
    return fromPath;
  }
  return source.profileId;
}

export function validateAddSource(
  sources: ConfiguredSource[],
  candidate: Omit<ConfiguredSource, "slot">,
  mode: "main" | "follower"
): string | null {
  if (mode === "main" && sources.length > 0) {
    return "Main source already configured.";
  }
  if (mode === "follower" && sources.length === 0) {
    return "Add a main source first.";
  }
  if (sources.length >= 5) {
    return "Maximum of 5 sources reached.";
  }

  if (candidate.path) {
    const normalized = normalizeFixturePath(candidate.path);
    const fromPath = resolveProfileFromPath(normalized);
    if (!fromPath) {
      return "Unknown fixture path.";
    }
    if (fromPath !== candidate.profileId) {
      return "Path does not match the selected preset.";
    }
  }

  let effectiveProfile: SourceProfileId;
  try {
    effectiveProfile = resolveSourceProfile({ ...candidate, slot: -1 });
  } catch (e) {
    return e instanceof Error ? e.message : "Invalid source path.";
  }

  if (sources.some((s) => resolveSourceProfile(s) === effectiveProfile)) {
    return "That dataset is already added.";
  }

  return null;
}

export type { MockLoadProgress };

export interface MockQueryCallbacks {
  onProgress?: (progress: MockLoadProgress) => void;
  onPartialResults?: (tables: TableResult[]) => void;
}

async function loadSourcesWithDelay(
  sources: ConfiguredSource[],
  effectiveSql: string,
  rowLimit: RowLimitMode,
  callbacks?: MockQueryCallbacks
): Promise<TableResult[]> {
  const loadedTables: TableResult[] = [];

  for (let i = 0; i < sources.length; i++) {
    const source = sources[i];
    const profileId = resolveSourceProfile(source);
    const meta = getProfileMeta(profileId);
    const path = source.path ?? meta.defaultPath;
    const progress: MockLoadProgress = {
      sourceIndex: i,
      sourceCount: sources.length,
      label: source.label,
      path,
    };

    callbacks?.onProgress?.(progress);
    await delay(getMockFileReadDelayMs(i));
    loadedTables.push(
      getMockTableForProfile(profileId, source.slot, source.label)
    );

    const filtered = executeMockSql(effectiveSql, loadedTables);
    const partial = applyRowLimit(filtered, rowLimit);
    callbacks?.onPartialResults?.(partial);
  }

  return applyRowLimit(executeMockSql(effectiveSql, loadedTables), rowLimit);
}

export async function fetchMockQueries(): Promise<QueryMeta[]> {
  return MOCK_QUERIES.map((q) => ({ ...q }));
}

export async function executeMockQuery(
  queryId: string,
  sql: string,
  rowLimit: RowLimitMode,
  sources: ConfiguredSource[],
  callbacks?: MockQueryCallbacks
): Promise<TableResult[]> {
  if (sources.length === 0) {
    throw new Error("Add at least one source before running a query.");
  }

  const query = getMockQueryById(queryId);
  if (!query) {
    throw new Error(`Unknown query: ${queryId}`);
  }

  const effectiveSql = sql.trim() || query.sql;
  return loadSourcesWithDelay(sources, effectiveSql, rowLimit, callbacks);
}

export { formatMockLoadStatus };
