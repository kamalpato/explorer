import { describe, expect, it } from "vitest";
import { formatBytes } from "../src/utils/format-bytes";

describe("formatBytes", () => {
  it("formats small values", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1023)).toBe("1023 B");
  });

  it("formats kilobytes", () => {
    expect(formatBytes(2048)).toBe("2.0 KB");
  });
});
