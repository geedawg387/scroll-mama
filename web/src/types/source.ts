export type SourceProfileId =
  | "prod"
  | "staging"
  | "shard_a"
  | "shard_b"
  | "post_migration";

export interface ConfiguredSource {
  slot: number;
  profileId: SourceProfileId;
  label: string;
  path?: string;
}

export interface SourceProfileMeta {
  defaultLabel: string;
  defaultPath: string;
}
