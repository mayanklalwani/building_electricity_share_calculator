"use client";

import { formatBillMonth, formatRupees } from "@/lib/calculator";
import { CalculationBreakdownPanel } from "@/components/CalculationBreakdown";
import type { CalculationResult } from "@/types";

interface ResultCardProps {
  result: CalculationResult;
  onShare: () => void;
  onSave: () => void;
  shareStatus?: string | null;
  saveStatus?: string | null;
}

export function ResultCard({
  result,
  onShare,
  onSave,
  shareStatus,
  saveStatus,
}: ResultCardProps) {
  const b = result.breakdown;

  return (
    <section className="mt-5 space-y-3" aria-live="polite">
      <div className="card">
        <p className="section-title">Result</p>
        <h2 className="text-xl font-bold m-0 mb-3">
          {formatBillMonth(result.billMonth)}
        </h2>

        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div>
            <div className="muted">Total Electricity Bill</div>
            <div className="text-lg font-bold">
              ₹{formatRupees(b.billAmount)}
            </div>
          </div>
          <div>
            <div className="muted">Total Consumption</div>
            <div className="text-lg font-bold">
              {b.totalBillUnits.toFixed(2)} units
            </div>
          </div>
          <div>
            <div className="muted">Rate per Unit</div>
            <div className="font-bold">
              ₹{formatRupees(b.ratePerUnit, { decimals: 3 })}
            </div>
          </div>
          <div>
            <div className="muted">Motor/Boring</div>
            <div className="font-bold">{result.motorUnits.toFixed(2)} units</div>
          </div>
        </div>

        <div
          className="rounded-[12px] px-3 py-2.5 mb-4 text-sm"
          style={{ background: "var(--bg-accent)" }}
        >
          <div className="flex justify-between">
            <span className="muted">Motor/Boring Cost</span>
            <span className="font-bold">
              ₹{formatRupees(result.motorCost, { decimals: 2 })}
            </span>
          </div>
        </div>

        <p className="section-title">Your Building Share</p>
        <ul className="list-none m-0 p-0 space-y-2">
          {result.shares.map((share) => (
            <li
              key={share.flatId}
              className="flex items-center justify-between min-h-[44px] border-b border-[var(--line)] last:border-0 pb-2"
            >
              <span className="font-medium">{share.flatName}</span>
              {share.occupied ? (
                <span className="text-lg font-bold">
                  ₹{formatRupees(share.finalShare)}
                </span>
              ) : (
                <span className="muted font-semibold tracking-wide text-sm">
                  VACANT
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--line)]">
          <span className="font-bold">TOTAL</span>
          <span className="text-xl font-bold">
            ₹{formatRupees(result.totalFinalShares)}
          </span>
        </div>

        <div className="mt-3">
          {result.balanced ? (
            <span className="balance-ok">✓ Calculation balanced</span>
          ) : (
            <span className="error-box" style={{ display: "inline-block" }}>
              Amounts do not match bill
            </span>
          )}
        </div>
      </div>

      <CalculationBreakdownPanel result={result} />

      <div className="space-y-2.5">
        <button type="button" className="btn btn-primary" onClick={onShare}>
          Share Result
        </button>
        <button type="button" className="btn btn-secondary" onClick={onSave}>
          Save Month
        </button>
        {shareStatus && (
          <p className="muted text-center text-sm m-0">{shareStatus}</p>
        )}
        {saveStatus && (
          <p className="muted text-center text-sm m-0">{saveStatus}</p>
        )}
      </div>
    </section>
  );
}
