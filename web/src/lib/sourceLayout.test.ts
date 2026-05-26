import { describe, expect, it } from "vitest";
import {
  appendFollowerProfiles,
  buildFullDemoSources,
  createSourceFromProfile,
  getMissingFollowerProfiles,
  setMainBySlot,
} from "./sourceLayout";

describe("sourceLayout", () => {
  it("buildFullDemoSources creates five slots with prod as main", () => {
    const sources = buildFullDemoSources();
    expect(sources).toHaveLength(5);
    expect(sources[0].profileId).toBe("prod");
    expect(sources[0].slot).toBe(0);
    expect(sources[4].profileId).toBe("post_migration");
  });

  it("setMainBySlot promotes target to slot 0", () => {
    const sources = buildFullDemoSources();
    const reordered = setMainBySlot(sources, 2);
    expect(reordered[0].profileId).toBe("shard_a");
    expect(reordered[1].profileId).toBe("prod");
    expect(reordered.map((s) => s.slot)).toEqual([0, 1, 2, 3, 4]);
  });

  it("getMissingFollowerProfiles lists only absent followers", () => {
    const mainOnly = [createSourceFromProfile("prod", 0)];
    expect(getMissingFollowerProfiles(mainOnly)).toHaveLength(4);
    const full = buildFullDemoSources();
    expect(getMissingFollowerProfiles(full)).toHaveLength(0);
  });

  it("appendFollowerProfiles adds staging after prod", () => {
    const mainOnly = [createSourceFromProfile("prod", 0)];
    const next = appendFollowerProfiles(mainOnly, ["staging"]);
    expect(next).toHaveLength(2);
    expect(next[1].profileId).toBe("staging");
    expect(next[1].slot).toBe(1);
  });
});
