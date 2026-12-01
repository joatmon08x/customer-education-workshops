import { describe, expect, it } from "vitest";
import { AMOUNT_MASK_LABEL, amountsVisible, displayAmount, planDisplayName } from "@/lib/plans";

describe("amountsVisible", () => {
  it("is true only for the Starter, Growth, and Scale catalog", () => {
    expect(amountsVisible("STARTER")).toBe(true);
    expect(amountsVisible("GROWTH")).toBe(true);
    expect(amountsVisible("SCALE")).toBe(true);
  });

  it("is false for any other plan id", () => {
    expect(amountsVisible("FREE")).toBe(false);
    expect(amountsVisible("TRIAL")).toBe(false);
    expect(amountsVisible("ENTERPRISE")).toBe(false);
  });
});

describe("displayAmount", () => {
  it("formats catalog amounts and masks everything else", () => {
    expect(displayAmount(24900, "SCALE")).toBe("$249.00");
    expect(displayAmount(24900, "FREE")).toBe(AMOUNT_MASK_LABEL);
    expect(AMOUNT_MASK_LABEL).toBe("Upgrade to view amounts");
  });
});

describe("planDisplayName", () => {
  it("returns the catalog label or the raw id for unknown plans", () => {
    expect(planDisplayName("GROWTH")).toBe("Growth");
    expect(planDisplayName("FREE")).toBe("FREE");
  });
});
