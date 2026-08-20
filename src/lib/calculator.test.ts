import { describe, expect, it } from "vitest";
import {
  calculateElectricityShares,
  formatBillMonth,
  formatRupees,
} from "@/lib/calculator";
import { DEFAULT_SETTINGS, createDefaultOccupancy } from "@/lib/defaults";
import type { MonthlyBillInput } from "@/types";

const AUG_2026_BASE: Omit<MonthlyBillInput, "occupancy"> = {
  billMonth: "AUG-2026",
  billAmount: 4035,
  totalBillUnits: 360.3,
  previousSubMeterReading: 3047.7,
  currentSubMeterReading: 3299.0,
};

function occupancy(flags: [boolean, boolean, boolean, boolean]) {
  return {
    "flat-1": flags[0],
    "flat-2": flags[1],
    "flat-3": flags[2],
    "flat-4": flags[3],
  };
}

function assertBalanced(
  input: MonthlyBillInput,
  billAmount = input.billAmount
) {
  const result = calculateElectricityShares(input, DEFAULT_SETTINGS);
  expect(result.success).toBe(true);
  if (!result.success) return result;
  expect(result.balanced).toBe(true);
  expect(result.totalFinalShares).toBe(billAmount);
  const sum = result.shares.reduce((s, f) => s + f.finalShare, 0);
  expect(sum).toBe(billAmount);
  result.shares.forEach((share) => {
    if (!share.occupied) {
      expect(share.finalShare).toBe(0);
    } else {
      expect(Number.isInteger(share.finalShare)).toBe(true);
    }
  });
  return result;
}

describe("calculateElectricityShares", () => {
  it("1. Four flats occupied", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, true, true, true]),
    });
    if (!result.success) return;
    expect(result.motorUnits).toBeCloseTo(251.3, 5);
    expect(result.breakdown.occupiedFlatCount).toBe(4);
    expect(result.breakdown.commonSharingFlatCount).toBe(3);
    expect(result.shares.every((s) => s.occupied)).toBe(true);
    expect(result.shares.every((s) => s.finalShare > 0)).toBe(true);
  });

  it("2. Three flats occupied (real-world AUG-2026 example)", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, true, true, false]),
    });
    if (!result.success) return;

    expect(result.motorUnits).toBeCloseTo(251.3, 5);
    expect(result.ratePerUnit).toBeCloseTo(4035 / 360.3, 10);
    expect(result.breakdown.occupiedFlatCount).toBe(3);
    expect(result.breakdown.commonSharingFlatCount).toBe(2);

    const gf = result.shares.find((s) => s.flatId === "flat-1")!;
    const ff = result.shares.find((s) => s.flatId === "flat-2")!;
    const sfa = result.shares.find((s) => s.flatId === "flat-3")!;
    const sfb = result.shares.find((s) => s.flatId === "flat-4")!;

    expect(sfb.occupied).toBe(false);
    expect(sfb.finalShare).toBe(0);

    // Ground Floor = motor share only (before rounding adjustment)
    expect(gf.isMotorAllocationFlat).toBe(true);
    expect(gf.exactShare).toBeCloseTo(result.motorCost / 3, 5);

    // Other occupied flats = motor + common
    expect(ff.exactShare).toBeCloseTo(
      result.motorCost / 3 + result.breakdown.remainingCommonCost / 2,
      5
    );
    expect(sfa.exactShare).toBeCloseTo(ff.exactShare, 5);

    expect(gf.finalShare + ff.finalShare + sfa.finalShare).toBe(4035);
  });

  it("3. One flat vacant", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, true, false, true]),
    });
    if (!result.success) return;
    expect(result.shares.find((s) => s.flatId === "flat-3")!.finalShare).toBe(
      0
    );
    expect(result.breakdown.occupiedFlatCount).toBe(3);
  });

  it("4. Two flats occupied", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, true, false, false]),
    });
    if (!result.success) return;
    expect(result.breakdown.occupiedFlatCount).toBe(2);
    expect(result.breakdown.commonSharingFlatCount).toBe(1);
    const vacant = result.shares.filter((s) => !s.occupied);
    expect(vacant).toHaveLength(2);
    vacant.forEach((v) => expect(v.finalShare).toBe(0));
  });

  it("5. Only Ground Floor occupied", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, false, false, false]),
    });
    if (!result.success) return;
    expect(result.breakdown.commonSharingFlatCount).toBe(0);
    const gf = result.shares.find((s) => s.flatId === "flat-1")!;
    expect(gf.finalShare).toBe(4035);
    result.shares
      .filter((s) => s.flatId !== "flat-1")
      .forEach((s) => expect(s.finalShare).toBe(0));
  });

  it("6. Zero motor consumption", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      previousSubMeterReading: 3000,
      currentSubMeterReading: 3000,
      occupancy: occupancy([true, true, true, false]),
    });
    if (!result.success) return;
    expect(result.motorUnits).toBe(0);
    expect(result.motorCost).toBe(0);
    expect(result.breakdown.motorSharePerOccupiedFlat).toBe(0);
    // GF gets only motor share = 0 (before rounding adj)
    const gf = result.shares.find((s) => s.flatId === "flat-1")!;
    expect(gf.exactShare).toBe(0);
  });

  it("7. Decimal motor readings", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      previousSubMeterReading: 1000.25,
      currentSubMeterReading: 1125.75,
      occupancy: createDefaultOccupancy(),
    });
    if (!result.success) return;
    expect(result.motorUnits).toBeCloseTo(125.5, 5);
  });

  it("8. Rounding causes a ₹1 difference", () => {
    // Craft numbers where independent rounding would drift by ₹1
    const result = assertBalanced({
      billMonth: "TEST",
      billAmount: 1000,
      totalBillUnits: 100,
      previousSubMeterReading: 0,
      currentSubMeterReading: 10,
      occupancy: occupancy([true, true, true, false]),
    });
    if (!result.success) return;
    expect(result.balanced).toBe(true);
  });

  it("9. Rounding causes a larger difference due to multiple flats", () => {
    const result = assertBalanced({
      billMonth: "TEST",
      billAmount: 1001,
      totalBillUnits: 99.7,
      previousSubMeterReading: 0,
      currentSubMeterReading: 33.33,
      occupancy: occupancy([true, true, true, true]),
    });
    if (!result.success) return;
    const nonAdj = result.shares.filter(
      (s) => s.occupied && !s.isRoundingAdjustmentFlat
    );
    nonAdj.forEach((s) => expect(Number.isInteger(s.finalShare)).toBe(true));
  });

  it("10. Total final shares always equal bill amount (multiple scenarios)", () => {
    const scenarios: MonthlyBillInput[] = [
      { ...AUG_2026_BASE, occupancy: occupancy([true, true, true, true]) },
      { ...AUG_2026_BASE, occupancy: occupancy([true, true, true, false]) },
      { ...AUG_2026_BASE, occupancy: occupancy([true, false, true, false]) },
      { ...AUG_2026_BASE, occupancy: occupancy([false, true, true, true]) },
      {
        ...AUG_2026_BASE,
        billAmount: 4175,
        totalBillUnits: 380.5,
        occupancy: occupancy([true, true, false, true]),
      },
    ];
    scenarios.forEach((s) => assertBalanced(s));
  });

  it("11. Vacant flats always receive ₹0", () => {
    const result = assertBalanced({
      ...AUG_2026_BASE,
      occupancy: occupancy([true, false, true, false]),
    });
    if (!result.success) return;
    result.shares
      .filter((s) => !s.occupied)
      .forEach((s) => expect(s.finalShare).toBe(0));
  });

  it("12. Current meter lower than previous meter", () => {
    const result = calculateElectricityShares(
      {
        ...AUG_2026_BASE,
        previousSubMeterReading: 3300,
        currentSubMeterReading: 3200,
        occupancy: occupancy([true, true, true, false]),
      },
      DEFAULT_SETTINGS
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe(
        "Current meter reading cannot be lower than previous reading."
      );
    }
  });

  it("13. Zero/negative bill amount", () => {
    const zero = calculateElectricityShares(
      { ...AUG_2026_BASE, billAmount: 0, occupancy: createDefaultOccupancy() },
      DEFAULT_SETTINGS
    );
    expect(zero.success).toBe(false);

    const neg = calculateElectricityShares(
      { ...AUG_2026_BASE, billAmount: -100, occupancy: createDefaultOccupancy() },
      DEFAULT_SETTINGS
    );
    expect(neg.success).toBe(false);
  });

  it("14. Zero/negative bill units", () => {
    const zero = calculateElectricityShares(
      {
        ...AUG_2026_BASE,
        totalBillUnits: 0,
        occupancy: createDefaultOccupancy(),
      },
      DEFAULT_SETTINGS
    );
    expect(zero.success).toBe(false);

    const neg = calculateElectricityShares(
      {
        ...AUG_2026_BASE,
        totalBillUnits: -10,
        occupancy: createDefaultOccupancy(),
      },
      DEFAULT_SETTINGS
    );
    expect(neg.success).toBe(false);
  });

  it("15. No occupied flats", () => {
    const result = calculateElectricityShares(
      {
        ...AUG_2026_BASE,
        occupancy: occupancy([false, false, false, false]),
      },
      DEFAULT_SETTINGS
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("No flats are marked as occupied.");
    }
  });
});

describe("helpers", () => {
  it("formatRupees formats whole rupees", () => {
    expect(formatRupees(4035)).toBe("4,035");
  });

  it("formatBillMonth expands AUG-2026", () => {
    expect(formatBillMonth("AUG-2026")).toBe("August 2026");
  });
});
