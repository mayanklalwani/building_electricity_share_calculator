import type {
  BuildingSettings,
  CalculationBreakdown,
  CalculationOutcome,
  FlatShare,
  MonthlyBillInput,
} from "@/types";

/**
 * Pure calculation engine for building electricity bill sharing.
 * Final flat shares are always whole rupees; totals always equal billAmount.
 */
export function calculateElectricityShares(
  input: MonthlyBillInput,
  settings: BuildingSettings
): CalculationOutcome {
  const {
    billMonth,
    billAmount,
    totalBillUnits,
    previousSubMeterReading,
    currentSubMeterReading,
    occupancy,
  } = input;

  if (!(billAmount > 0)) {
    return { success: false, error: "Bill amount must be greater than zero." };
  }

  if (!(totalBillUnits > 0)) {
    return {
      success: false,
      error: "Total bill units must be greater than zero.",
    };
  }

  if (currentSubMeterReading < previousSubMeterReading) {
    return {
      success: false,
      error: "Current meter reading cannot be lower than previous reading.",
    };
  }

  const occupiedFlats = settings.flats.filter((f) => occupancy[f.id] === true);

  if (occupiedFlats.length === 0) {
    return { success: false, error: "No flats are marked as occupied." };
  }

  // Step 1 — rate per unit
  const ratePerUnit = billAmount / totalBillUnits;

  // Step 2 — motor / boring consumption
  const motorUnits = currentSubMeterReading - previousSubMeterReading;

  // Step 3 — motor / boring cost
  const motorCost = motorUnits * ratePerUnit;

  // Step 4 — divide motor cost among occupied flats
  const occupiedFlatCount = occupiedFlats.length;
  const motorSharePerOccupiedFlat = motorCost / occupiedFlatCount;

  // Step 5 — remaining common electricity cost
  const remainingCommonCost = billAmount - motorCost;

  // Common-sharing flats = occupied flats EXCLUDING the motor/boring allocation flat
  const commonSharingFlats = occupiedFlats.filter(
    (f) => f.id !== settings.motorAllocationFlatId
  );
  const commonSharingFlatCount = commonSharingFlats.length;

  // Edge case: only the motor/allocation flat is occupied → no common division
  const commonSharePerFlat =
    commonSharingFlatCount > 0
      ? remainingCommonCost / commonSharingFlatCount
      : 0;

  const exactShares: FlatShare[] = settings.flats.map((flat) => {
    const occupied = occupancy[flat.id] === true;
    const isMotorAllocationFlat = flat.id === settings.motorAllocationFlatId;
    const isRoundingAdjustmentFlat =
      flat.id === settings.roundingAdjustmentFlatId;

    let exactShare = 0;
    if (occupied) {
      if (commonSharingFlatCount === 0) {
        // Only motor/allocation flat occupied → entire bill
        exactShare = billAmount;
      } else if (isMotorAllocationFlat) {
        exactShare = motorSharePerOccupiedFlat;
      } else {
        exactShare = motorSharePerOccupiedFlat + commonSharePerFlat;
      }
    }

    return {
      flatId: flat.id,
      flatName: flat.name,
      occupied,
      isMotorAllocationFlat,
      isRoundingAdjustmentFlat,
      exactShare,
      finalShare: 0,
    };
  });

  // Whole-rupee rounding:
  // Round all NON-adjustment flats; adjustment flat absorbs remainder.
  const adjustmentFlatId = settings.roundingAdjustmentFlatId;
  let sumOfNonAdjustment = 0;

  const shares: FlatShare[] = exactShares.map((share) => {
    if (!share.occupied) {
      return { ...share, finalShare: 0 };
    }
    if (share.flatId === adjustmentFlatId) {
      return { ...share, finalShare: 0 }; // filled below
    }
    const finalShare = Math.round(share.exactShare);
    sumOfNonAdjustment += finalShare;
    return { ...share, finalShare };
  });

  const adjIndex = shares.findIndex((s) => s.flatId === adjustmentFlatId);
  if (adjIndex >= 0 && shares[adjIndex].occupied) {
    shares[adjIndex] = {
      ...shares[adjIndex],
      finalShare: billAmount - sumOfNonAdjustment,
    };
  } else if (adjIndex >= 0 && !shares[adjIndex].occupied) {
    // Adjustment flat vacant — residual goes to first occupied flat so total matches
    const residual = billAmount - sumOfNonAdjustment;
    const fallback = shares.findIndex((s) => s.occupied);
    if (fallback >= 0) {
      shares[fallback] = {
        ...shares[fallback],
        finalShare: shares[fallback].finalShare + residual,
      };
    }
  }

  const totalFinalShares = shares.reduce((sum, s) => sum + s.finalShare, 0);

  const adjExact = exactShares.find((s) => s.flatId === adjustmentFlatId);
  const adjFinal = shares.find((s) => s.flatId === adjustmentFlatId);
  const roundingAdjustment =
    adjFinal?.occupied && adjExact
      ? adjFinal.finalShare - Math.round(adjExact.exactShare)
      : 0;

  const breakdown: CalculationBreakdown = {
    billAmount,
    totalBillUnits,
    ratePerUnit,
    previousSubMeterReading,
    currentSubMeterReading,
    motorUnits,
    motorCost,
    occupiedFlatCount,
    motorSharePerOccupiedFlat,
    remainingCommonCost,
    commonSharingFlatCount,
    commonSharePerFlat,
    roundingAdjustment,
  };

  return {
    success: true,
    billMonth,
    ratePerUnit,
    motorUnits,
    motorCost,
    shares,
    totalFinalShares,
    balanced: totalFinalShares === billAmount,
    breakdown,
  };
}

/** Format rupees with Indian grouping */
export function formatRupees(
  amount: number,
  options?: { decimals?: number }
): string {
  const decimals = options?.decimals ?? 0;
  return amount.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Format a month key like AUG-2026 into a display label */
export function formatBillMonth(billMonth: string): string {
  const trimmed = billMonth.trim();
  const monthMap: Record<string, string> = {
    JAN: "January",
    FEB: "February",
    MAR: "March",
    APR: "April",
    MAY: "May",
    JUN: "June",
    JUL: "July",
    AUG: "August",
    SEP: "September",
    OCT: "October",
    NOV: "November",
    DEC: "December",
  };

  const dashMatch = trimmed.match(/^([A-Za-z]{3})-(\d{4})$/);
  if (dashMatch) {
    const month = monthMap[dashMatch[1].toUpperCase()] ?? dashMatch[1];
    return `${month} ${dashMatch[2]}`;
  }

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})$/);
  if (isoMatch) {
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const idx = parseInt(isoMatch[2], 10) - 1;
    return `${months[idx] ?? isoMatch[2]} ${isoMatch[1]}`;
  }

  return trimmed;
}

export function toMonthKey(date: Date = new Date()): string {
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  return `${months[date.getMonth()]}-${date.getFullYear()}`;
}
