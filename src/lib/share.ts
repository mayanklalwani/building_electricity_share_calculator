import { formatBillMonth, formatRupees } from "@/lib/calculator";
import type { CalculationResult } from "@/types";

export function buildShareText(result: CalculationResult): string {
  const lines = [
    `🏠 Common Electricity - ${formatBillMonth(result.billMonth)}`,
    "",
    `Total Bill: ₹${formatRupees(result.breakdown.billAmount)}`,
    `Total Units: ${result.breakdown.totalBillUnits.toFixed(2)}`,
    `Motor Units: ${result.motorUnits.toFixed(2)}`,
    "",
  ];

  for (const share of result.shares) {
    if (share.occupied) {
      lines.push(`${share.flatName}: ₹${formatRupees(share.finalShare)}`);
    } else {
      lines.push(`${share.flatName}: Vacant`);
    }
  }

  lines.push("");
  lines.push(`Total: ₹${formatRupees(result.totalFinalShares)}`);
  lines.push("");
  lines.push(
    result.balanced ? "✓ Calculation balanced" : "⚠ Check calculation"
  );

  return lines.join("\n");
}

export async function shareResult(
  result: CalculationResult
): Promise<"shared" | "copied" | "failed"> {
  const text = buildShareText(result);
  const title = `Common Electricity - ${formatBillMonth(result.billMonth)}`;

  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ title, text });
      return "shared";
    } catch (err) {
      // User cancelled share sheet
      if (err instanceof DOMException && err.name === "AbortError") {
        return "failed";
      }
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
