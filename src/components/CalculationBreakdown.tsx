"use client";

import { useState } from "react";
import { formatRupees } from "@/lib/calculator";
import type { CalculationResult } from "@/types";

interface CalculationBreakdownProps {
  result: CalculationResult;
}

export function CalculationBreakdownPanel({
  result,
}: CalculationBreakdownProps) {
  const [open, setOpen] = useState(false);
  const b = result.breakdown;

  const rows: { label: string; value: string }[] = [
    { label: "Bill amount", value: `₹${formatRupees(b.billAmount)}` },
    { label: "Total bill units", value: b.totalBillUnits.toFixed(2) },
    {
      label: "Rate per unit",
      value: `₹${formatRupees(b.ratePerUnit, { decimals: 3 })}`,
    },
    {
      label: "Previous motor meter",
      value: b.previousSubMeterReading.toFixed(1),
    },
    {
      label: "Current motor meter",
      value: b.currentSubMeterReading.toFixed(1),
    },
    { label: "Motor units", value: b.motorUnits.toFixed(2) },
    {
      label: "Motor/boring cost",
      value: `₹${formatRupees(b.motorCost, { decimals: 2 })}`,
    },
    { label: "Occupied flats", value: String(b.occupiedFlatCount) },
    {
      label: "Motor share per occupied flat",
      value: `₹${formatRupees(b.motorSharePerOccupiedFlat, { decimals: 2 })}`,
    },
    {
      label: "Remaining common cost",
      value: `₹${formatRupees(b.remainingCommonCost, { decimals: 2 })}`,
    },
    {
      label: "Common-sharing flats",
      value: String(b.commonSharingFlatCount),
    },
    {
      label: "Common share per applicable flat",
      value:
        b.commonSharingFlatCount > 0
          ? `₹${formatRupees(b.commonSharePerFlat, { decimals: 2 })}`
          : "N/A (only allocation flat occupied)",
    },
  ];

  return (
    <div className="card" style={{ marginTop: 14 }}>
      <button
        type="button"
        className="w-full flex items-center justify-between font-bold text-[0.95rem]"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>Show calculation</span>
        <span className="muted">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-2.5">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex justify-between gap-3 text-sm border-b border-[var(--line)] pb-2"
            >
              <span className="muted">{row.label}</span>
              <span className="font-semibold text-right">{row.value}</span>
            </div>
          ))}

          <div className="pt-2">
            <p className="section-title" style={{ marginBottom: 8 }}>
              Final rounded shares
            </p>
            {result.shares.map((share) => (
              <div
                key={share.flatId}
                className="flex justify-between gap-3 text-sm py-1.5"
              >
                <span>{share.flatName}</span>
                <span className="font-semibold">
                  {share.occupied
                    ? `₹${formatRupees(share.finalShare)}`
                    : "Vacant"}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between gap-3 text-sm pt-2 border-t border-[var(--line)]">
            <span className="muted">Rounding adjustment</span>
            <span className="font-semibold">
              {b.roundingAdjustment === 0
                ? "₹0"
                : `${b.roundingAdjustment > 0 ? "+" : ""}₹${formatRupees(Math.abs(b.roundingAdjustment))}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
