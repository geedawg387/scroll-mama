import { describe, expect, it } from "vitest";
import { getMockFileReadDelayMs } from "./mockLoadTiming";

describe("getMockFileReadDelayMs", () => {
  it("uses short delay for the first two sources", () => {
    expect(getMockFileReadDelayMs(0)).toBe(200);
    expect(getMockFileReadDelayMs(1)).toBe(200);
  });

  it("ramps delay up to 10s for later sources", () => {
    expect(getMockFileReadDelayMs(2)).toBe(2500);
    expect(getMockFileReadDelayMs(3)).toBe(5000);
    expect(getMockFileReadDelayMs(4)).toBe(10_000);
  });
});
