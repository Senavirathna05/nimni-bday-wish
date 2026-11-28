import { describe, expect, it } from "vitest";
import { isCorrectSecret } from "@/lib/secret.server";

describe("Surprise code comparison", () => {
  it("accepts the configured code with surrounding whitespace", () => {
    expect(isCorrectSecret("  example-code  ", "example-code")).toBe(true);
  });
  it("rejects wrong, empty, longer and shorter codes", () => {
    for (const input of ["wrong", "", "example-code-more", "example"]) {
      expect(isCorrectSecret(input, "example-code")).toBe(false);
    }
  });
});