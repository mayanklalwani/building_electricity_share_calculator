"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatBillMonth, formatRupees } from "@/lib/calculator";
import { deleteHistoryRecord, loadHistory } from "@/lib/storage";
import type { MonthlyHistoryRecord } from "@/types";

export default function HistoryPage() {
  const [records, setRecords] = useState<MonthlyHistoryRecord[]>([]);

  function refresh() {
    setRecords(loadHistory());
  }

  useEffect(() => {
    refresh();
  }, []);

  function handleDelete(id: string, billMonth: string) {
    if (
      !window.confirm(
        `Delete ${formatBillMonth(billMonth)} from history? This cannot be undone.`
      )
    ) {
      return;
    }
    deleteHistoryRecord(id);
    refresh();
  }

  return (
    <div>
      <header className="mb-5">
        <h1 className="m-0 text-[1.65rem] font-bold">Monthly History</h1>
        <p className="muted m-0 mt-1 text-sm">
          Saved calculations stay on this device only.
        </p>
      </header>

      {records.length === 0 ? (
        <div className="card text-center py-10">
          <p className="m-0 font-semibold">No saved months yet</p>
          <p className="muted text-sm mt-2 mb-4">
            Calculate a bill and tap Save Month.
          </p>
          <Link href="/" className="btn btn-secondary inline-flex w-auto px-6">
            Go to Calculator
          </Link>
        </div>
      ) : (
        <ul className="list-none m-0 p-0 space-y-2.5">
          {records.map((record) => (
            <li key={record.id} className="card !p-0 overflow-hidden">
              <Link
                href={`/history/${record.id}`}
                className="flex items-center justify-between gap-3 px-4 py-4"
              >
                <div>
                  <div className="font-bold text-[1.05rem]">
                    {formatBillMonth(record.billMonth)}
                  </div>
                  <div className="muted text-sm mt-0.5">
                    {record.motorUnits.toFixed(1)} motor units
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">
                    ₹{formatRupees(record.billAmount)}
                  </div>
                  <div className="muted text-xs mt-0.5">View →</div>
                </div>
              </Link>
              <div className="px-4 pb-3">
                <button
                  type="button"
                  className="btn btn-danger !min-h-[42px] text-sm"
                  onClick={() => handleDelete(record.id, record.billMonth)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
