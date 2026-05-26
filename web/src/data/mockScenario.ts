import type { SourceProfileId, SourceProfileMeta } from "../types/source";

export const FULL_COLUMNS = [
  "id",
  "customer",
  "status",
  "amount",
  "updated_at",
] as const;

export const SHARD_B_COLUMNS = ["id", "customer", "status", "amount"] as const;

export const TOTAL_ROW_COUNT = 1200;

export interface ScenarioEntry {
  id: number | string;
  description: string;
  profilesAffected: SourceProfileId[];
}

export const SCENARIO_INDEX: ScenarioEntry[] = [
  {
    id: 15,
    description: "Omicron Inc present in Prod; missing in Staging",
    profilesAffected: ["prod", "staging"],
  },
  {
    id: 16,
    description: "Prod has Synthetic 16; Staging has Pi NewCo (value mismatch)",
    profilesAffected: ["prod", "staging"],
  },
  {
    id: "100-199",
    description: "Staging drops every 10th id (100, 110, …)",
    profilesAffected: ["staging"],
  },
  {
    id: "200-299",
    description: "Shard A amount drift (+0.01 vs Prod)",
    profilesAffected: ["prod", "shard_a"],
  },
  {
    id: "400-499",
    description: "Shard B flips even ids to PENDING",
    profilesAffected: ["shard_b"],
  },
  {
    id: "500-599",
    description: "Shard A updated_at +1 day vs Prod",
    profilesAffected: ["prod", "shard_a"],
  },
  {
    id: "600-699",
    description: "Shard A keeps even ids only in this range",
    profilesAffected: ["shard_a"],
  },
  {
    id: 750,
    description: "Shard A customer spelling drift (Acme Corp.)",
    profilesAffected: ["shard_a"],
  },
  {
    id: "800-850",
    description: "Staging-only rows (absent in Prod)",
    profilesAffected: ["staging"],
  },
  {
    id: "900-950",
    description: "Prod-only rows (absent in followers)",
    profilesAffected: ["prod"],
  },
  {
    id: 99,
    description: "Post-migration extra row (Migrated Row)",
    profilesAffected: ["post_migration"],
  },
  {
    id: 20,
    description: "Shard A extra row (ShardA Only)",
    profilesAffected: ["shard_a"],
  },
  {
    id: 21,
    description: "Shard B extra row (ShardB Only)",
    profilesAffected: ["shard_b"],
  },
];

const PROFILE_META: Record<SourceProfileId, SourceProfileMeta> = {
  prod: {
    defaultLabel: "Prod (main)",
    defaultPath: "fixtures/table1/orders.csv",
  },
  staging: {
    defaultLabel: "Staging",
    defaultPath: "fixtures/table2/orders.csv",
  },
  shard_a: {
    defaultLabel: "Shard A",
    defaultPath: "fixtures/table3/orders.csv",
  },
  shard_b: {
    defaultLabel: "Shard B",
    defaultPath: "fixtures/table4/orders.csv",
  },
  post_migration: {
    defaultLabel: "Post-migration",
    defaultPath: "fixtures/table5/orders.csv",
  },
};

/** Maps fixture path (normalized) to profile id. */
export const FIXTURE_PATH_TO_PROFILE: Record<string, SourceProfileId> = {
  "fixtures/table1/orders.csv": "prod",
  "fixtures/table2/orders.csv": "staging",
  "fixtures/table3/orders.csv": "shard_a",
  "fixtures/table4/orders.csv": "shard_b",
  "fixtures/table5/orders.csv": "post_migration",
};

export const ALL_PROFILE_IDS: SourceProfileId[] = [
  "prod",
  "staging",
  "shard_a",
  "shard_b",
  "post_migration",
];

interface BaseRow {
  id: number;
  customer: string;
  status: string;
  amount: number;
  updated_at: string;
}

const SEED: Record<number, Omit<BaseRow, "id">> = {
  1: {
    customer: "Acme Corp",
    status: "ACTIVE",
    amount: 1200.5,
    updated_at: "2025-01-10",
  },
  2: {
    customer: "Beta LLC",
    status: "ACTIVE",
    amount: 450.0,
    updated_at: "2025-01-11",
  },
  3: {
    customer: "Gamma Inc",
    status: "PENDING",
    amount: 89.99,
    updated_at: "2025-01-12",
  },
  4: {
    customer: "Delta Co",
    status: "ACTIVE",
    amount: 2100.0,
    updated_at: "2025-01-13",
  },
  5: {
    customer: "Epsilon Ltd",
    status: "CANCELLED",
    amount: 0.0,
    updated_at: "2025-01-14",
  },
  6: {
    customer: "Zeta Partners",
    status: "ACTIVE",
    amount: 775.25,
    updated_at: "2025-01-15",
  },
  7: {
    customer: "Eta Systems",
    status: "PENDING",
    amount: 320.0,
    updated_at: "2025-01-16",
  },
  8: {
    customer: "Theta Group",
    status: "ACTIVE",
    amount: 1500.0,
    updated_at: "2025-01-17",
  },
  9: {
    customer: "Iota LLC",
    status: "ACTIVE",
    amount: 99.0,
    updated_at: "2025-01-18",
  },
  10: {
    customer: "Kappa Inc",
    status: "PENDING",
    amount: 440.5,
    updated_at: "2025-01-19",
  },
  11: {
    customer: "Lambda Co",
    status: "ACTIVE",
    amount: 880.0,
    updated_at: "2025-01-20",
  },
  12: {
    customer: "Mu Corp",
    status: "CANCELLED",
    amount: 0.0,
    updated_at: "2025-01-21",
  },
  13: {
    customer: "Nu Ltd",
    status: "ACTIVE",
    amount: 125.75,
    updated_at: "2025-01-22",
  },
  14: {
    customer: "Xi Partners",
    status: "PENDING",
    amount: 600.0,
    updated_at: "2025-01-23",
  },
  15: {
    customer: "Omicron Inc",
    status: "ACTIVE",
    amount: 3300.0,
    updated_at: "2025-01-24",
  },
};

const SHARD_A_SEED_IDS = new Set([1, 2, 4, 6, 8, 9, 11, 13, 15]);

const SHARD_B_SEED_IDS = new Set([1, 2, 3, 5, 7, 10, 12, 14]);

function syntheticRow(id: number): BaseRow {
  return {
    id,
    customer: `Synthetic ${id}`,
    status: "ACTIVE",
    amount: id * 10,
    updated_at: `2025-02-${String((id % 28) + 1).padStart(2, "0")}`,
  };
}

function prodBaseRow(id: number): BaseRow {
  if (SEED[id]) {
    return { id, ...SEED[id] };
  }
  return syntheticRow(id);
}

function addOneDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function prodIncludesId(id: number): boolean {
  if (id >= 800 && id <= 850) {
    return false;
  }
  if (id >= 1 && id <= TOTAL_ROW_COUNT) {
    return true;
  }
  return false;
}

function stagingIncludesId(id: number): boolean {
  if (id === 15) {
    return false;
  }
  if (id >= 900 && id <= 950) {
    return false;
  }
  if (id >= 100 && id <= 199 && id % 10 === 0) {
    return false;
  }
  if (id >= 800 && id <= 850) {
    return true;
  }
  if (id >= 1 && id <= TOTAL_ROW_COUNT) {
    return true;
  }
  return false;
}

function shardAIncludesId(id: number): boolean {
  if (id >= 900 && id <= 950) {
    return false;
  }
  if (id >= 800 && id <= 850) {
    return false;
  }
  if (id === 20) {
    return true;
  }
  if (id <= 15) {
    return SHARD_A_SEED_IDS.has(id);
  }
  if (id >= 600 && id <= 699) {
    return id % 2 === 0;
  }
  if (id >= 1 && id <= TOTAL_ROW_COUNT) {
    return true;
  }
  return false;
}

function shardBIncludesId(id: number): boolean {
  if (id >= 900 && id <= 950) {
    return false;
  }
  if (id >= 800 && id <= 850) {
    return false;
  }
  if (id === 21) {
    return true;
  }
  if (id <= 15) {
    return SHARD_B_SEED_IDS.has(id);
  }
  if (id >= 1 && id <= TOTAL_ROW_COUNT) {
    return true;
  }
  return false;
}

function postMigrationIncludesId(id: number): boolean {
  if (id === 99) {
    return true;
  }
  if (id >= 900 && id <= 950) {
    return false;
  }
  if (id >= 800 && id <= 850) {
    return false;
  }
  return prodIncludesId(id);
}

function profileIncludesId(profileId: SourceProfileId, id: number): boolean {
  switch (profileId) {
    case "prod":
      return prodIncludesId(id);
    case "staging":
      return stagingIncludesId(id);
    case "shard_a":
      return shardAIncludesId(id);
    case "shard_b":
      return shardBIncludesId(id);
    case "post_migration":
      return postMigrationIncludesId(id);
  }
}

function buildRowForProfile(profileId: SourceProfileId, id: number): BaseRow {
  if (profileId === "staging" && id === 16) {
    return {
      id: 16,
      customer: "Pi NewCo",
      status: "ACTIVE",
      amount: 50.0,
      updated_at: "2025-01-25",
    };
  }
  if (profileId === "shard_a" && id === 20) {
    return {
      id: 20,
      customer: "ShardA Only",
      status: "ACTIVE",
      amount: 200.0,
      updated_at: "2025-02-01",
    };
  }
  if (profileId === "shard_b" && id === 21) {
    return {
      id: 21,
      customer: "ShardB Only",
      status: "PENDING",
      amount: 15.0,
      updated_at: "2025-02-02",
    };
  }
  if (profileId === "post_migration" && id === 99) {
    return {
      id: 99,
      customer: "Migrated Row",
      status: "ACTIVE",
      amount: 1.0,
      updated_at: "2025-03-01",
    };
  }
  if (profileId === "staging" && id >= 800 && id <= 850) {
    return {
      id,
      customer: `Staging Only ${id}`,
      status: "ACTIVE",
      amount: id * 5,
      updated_at: `2025-03-${String((id % 28) + 1).padStart(2, "0")}`,
    };
  }

  let row = prodBaseRow(id);

  if (profileId === "shard_a" && id >= 200 && id <= 299) {
    row = { ...row, amount: row.amount + 0.01 };
  }
  if (profileId === "shard_a" && id === 750) {
    row = { ...row, customer: "Acme Corp." };
  }
  if (profileId === "shard_a" && id >= 500 && id <= 599) {
    row = { ...row, updated_at: addOneDay(row.updated_at) };
  }
  if (profileId === "shard_b" && id >= 400 && id <= 499 && id % 2 === 0) {
    row = { ...row, status: "PENDING" };
  }

  return row;
}

export function getProfileColumns(profileId: SourceProfileId): string[] {
  if (profileId === "shard_b") {
    return [...SHARD_B_COLUMNS];
  }
  return [...FULL_COLUMNS];
}

export function getProfileMeta(profileId: SourceProfileId): SourceProfileMeta {
  return PROFILE_META[profileId];
}

export function buildProfileRows(profileId: SourceProfileId): unknown[][] {
  const rows: unknown[][] = [];

  for (let id = 1; id <= TOTAL_ROW_COUNT; id++) {
    if (!profileIncludesId(profileId, id)) {
      continue;
    }
    const row = buildRowForProfile(profileId, id);
    if (profileId === "shard_b") {
      rows.push([row.id, row.customer, row.status, row.amount]);
    } else {
      rows.push([
        row.id,
        row.customer,
        row.status,
        row.amount,
        row.updated_at,
      ]);
    }
  }

  if (profileId === "post_migration") {
    const has99 = rows.some((r) => r[0] === 99);
    if (!has99) {
      const migrated = buildRowForProfile("post_migration", 99);
      rows.push([
        migrated.id,
        migrated.customer,
        migrated.status,
        migrated.amount,
        migrated.updated_at,
      ]);
      rows.sort((a, b) => (a[0] as number) - (b[0] as number));
    }
  }

  return rows;
}

export function normalizeFixturePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/^\.\//, "").trim();
}

export function resolveProfileFromPath(path: string): SourceProfileId | null {
  const normalized = normalizeFixturePath(path);
  return FIXTURE_PATH_TO_PROFILE[normalized] ?? null;
}
