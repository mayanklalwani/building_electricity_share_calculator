"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatBillMonth, formatRupees } from "@/lib/calculator";
import { shareResult } from "@/lib/share";
import { getHistoryRecord } from "@/lib/storage";
import { CalculationBreakdownPanel } from "@/components/CalculationBreakdown";
import type { CalculationResult, MonthlyHistoryRecord } from "@/types";

function toCalculationResult(record: MonthlyHistoryRecord): CalculationResult {
  return {
    success: true,
    billMonth: record.billMonth,
    ratePerUnit: record.ratePerUnit,
    motorUnits: record.motorUnits,
    motorCost: record.motorCost,
    shares: record.shares,
    totalFinalShares: record.total,
    balanced: record.total === record.billAmount,
    breakdown: record.breakdown,
  };
}

export default function HistoryDetailPage() {
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<MonthlyHistoryRecord | null | undefined>(
    undefined
  );
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  useEffect(() => {
    const id = decodeURIComponent(params.id);
    setRecord(getHistoryRecord(id) ?? null);
  }, [params.id]);

  if (record === undefined) {
    return <div className="py-10 text-center muted">Loading…</div>;
  }

  if (record === null) {
    return (
      <div className="card text-center py-10">
        <p className="font-semibold m-0">Record not found</p>
        <Link href="/history" className="btn btn-secondary mt-4 inline-flex">
          Back to History
        </Link>
      </div>
    );
  }

  const result = toCalculationResult(record);

  async function handleShare() {
    const status = await shareResult(result);
    if (status === "shared") setShareStatus("Shared successfully.");
    else if (status === "copied")
      setShareStatus("Copied to clipboard — paste into WhatsApp.");
    else setShareStatus("Could not share.");
  }

  return (
    <div>
      <Link href="/history" className="muted text-sm font-semibold inline-block mb-3">
        ← History
      </Link>

      <header className="mb-4">
        <h1 className="m-0 text-[1.65rem] font-bold">
          {formatBillMonth(record.billMonth)}
        </h1>
      </header>

      <section className="card mb-3">
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div>
            <div className="muted">Total Bill</div>
            <div className="text-lg font-bold">
              ₹{formatRupees(record.billAmount)}
            </div>
          </div>
          <div>
            <div className="muted">Units</div>
            <div className="text-lg font-bold">
              {record.totalBillUnits.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="muted">Rate / Unit</div>
            <div className="font-bold">
              ₹{formatRupees(record.ratePerUnit, { decimals: 3 })}
            </div>
          </div>
          <div>
            <div className="muted">Motor Units</div>
            <div className="font-bold">{record.motorUnits.toFixed(2)}</div>
          </div>
        </div>

        <p className="section-title">Shares</p>
        <ul className="list-none m-0 p-0 space-y-2">
          {record.shares.map((share) => (
            <li
              key={share.flatId}
              className="flex justify-between min-h-[40px] border-b border-[var(--line)] last:border-0 pb-2"
            >
              <span>{share.flatName}</span>
              <span className="font-bold">
                {share.occupied
                  ? `₹${formatRupees(share.finalShare)}`
                  : "VACANT"}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex justify-between mt-4 pt-3 border-t border-[var(--line)] font-bold">
          <span>TOTAL</span>
          <span>₹{formatRupees(record.total)}</span>
        </div>

        <div className="mt-3">
          {result.balanced ? (
            <span className="balance-ok">✓ Calculation balanced</span>
          ) : (
            <span className="error-box" style={{ display: "inline-block" }}>
              Check amounts
            </span>
          )}
        </div>
      </section>

      <CalculationBreakdownPanel result={result} />

      <button
        type="button"
        className="btn btn-primary mt-3.5"
        onClick={handleShare}
      >
        Share Result
      </button>
      {shareStatus && (
        <p className="muted text-center text-sm mt-2">{shareStatus}</p>
      )}
    </div>
  );
}
