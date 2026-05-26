import { getProfileMeta } from "../data/mockScenario";
import { resolveSourceProfile } from "../data/mockDataService";
import type { ConfiguredSource, SourceProfileId } from "../types/source";

const FOLLOWER_PROFILE_IDS: SourceProfileId[] = [
  "staging",
  "shard_a",
  "shard_b",
  "post_migration",
];

export function assignSourceSlots(sources: ConfiguredSource[]): ConfiguredSource[] {
  return sources.map((source, index) => ({ ...source, slot: index }));
}

export function createSourceFromProfile(
  profileId: SourceProfileId,
  slot: number
): ConfiguredSource {
  const meta = getProfileMeta(profileId);
  return {
    slot,
    profileId,
    label: meta.defaultLabel,
  };
}

export function buildFullDemoSources(): ConfiguredSource[] {
  const order: SourceProfileId[] = [
    "prod",
    "staging",
    "shard_a",
    "shard_b",
    "post_migration",
  ];
  return order.map((profileId, slot) => createSourceFromProfile(profileId, slot));
}

export function getMissingFollowerProfiles(
  sources: ConfiguredSource[]
): SourceProfileId[] {
  const used = new Set(sources.map((s) => resolveSourceProfile(s)));
  return FOLLOWER_PROFILE_IDS.filter((id) => !used.has(id));
}

export function appendFollowerProfiles(
  sources: ConfiguredSource[],
  profileIds: SourceProfileId[]
): ConfiguredSource[] {
  const next = [...sources];
  for (const profileId of profileIds) {
    next.push(createSourceFromProfile(profileId, next.length));
  }
  return assignSourceSlots(next);
}

export function setMainBySlot(
  sources: ConfiguredSource[],
  targetSlot: number
): ConfiguredSource[] {
  const index = sources.findIndex((s) => s.slot === targetSlot);
  if (index <= 0) {
    return assignSourceSlots(sources);
  }
  const promoted = sources[index];
  const rest = sources.filter((_, i) => i !== index);
  return assignSourceSlots([promoted, ...rest]);
}
