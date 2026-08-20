"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculateElectricityShares,
  formatRupees,
  toMonthKey,
} from "@/lib/calculator";
import { createDefaultOccupancy } from "@/lib/defaults";
import { shareResult } from "@/lib/share";
import { loadSettings, saveHistoryRecord } from "@/lib/storage";
import { OccupancyToggle } from "@/components/OccupancyToggle";
import { ResultCard } from "@/components/ResultCard";
import type {
  BuildingSettings,
  CalculationResult,
  MonthlyHistoryRecord,
} from "@/types";

function parseNumber(value: string): number {
  const cleaned = value.replace(/,/g, "").trim();
  if (cleaned === "" || cleaned === ".") return NaN;
  return Number(cleaned);
}

export default function HomePage() {
  const [settings, setSettings] = useState<BuildingSettings | null>(null);
  const [billMonth, setBillMonth] = useState(toMonthKey());
  const [billAmount, setBillAmount] = useState("4035");
  const [totalUnits, setTotalUnits] = useState("360.30");
  const [prevReading, setPrevReading] = useState("3047.7");
  const [currReading, setCurrReading] = useState("3299.0");
  const [occupancy, setOccupancy] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    // Prefill matches AUG-2026 example: Second Floor - B vacant
    const occ = createDefaultOccupancy(s.flats);
    if (occ["flat-4"] !== undefined) occ["flat-4"] = false;
    setOccupancy(occ);
  }, []);

  const motorUnitsPreview = useMemo(() => {
    const prev = parseNumber(prevReading);
    const curr = parseNumber(currReading);
    if (Number.isNaN(prev) || Number.isNaN(curr)) return null;
    if (curr < prev) return null;
    return curr - prev;
  }, [prevReading, currReading]);

  function handleCalculate() {
    if (!settings) return;
    setShareStatus(null);
    setSaveStatus(null);

    const amount = parseNumber(billAmount);
    const units = parseNumber(totalUnits);
    const prev = parseNumber(prevReading);
    const curr = parseNumber(currReading);

    if (Number.isNaN(amount) || Number.isNaN(units) || Number.isNaN(prev) || Number.isNaN(curr)) {
      setError("Please enter valid numbers in all fields.");
      setResult(null);
      return;
    }

    const outcome = calculateElectricityShares(
      {
        billMonth: billMonth.trim() || toMonthKey(),
        billAmount: amount,
        totalBillUnits: units,
        previousSubMeterReading: prev,
        currentSubMeterReading: curr,
        occupancy,
      },
      settings
    );

    if (!outcome.success) {
      setError(outcome.error);
      setResult(null);
      return;
    }

    setError(null);
    setResult(outcome);
  }

  async function handleShare() {
    if (!result) return;
    const status = await shareResult(result);
    if (status === "shared") setShareStatus("Shared successfully.");
    else if (status === "copied")
      setShareStatus("Copied to clipboard — paste into WhatsApp.");
    else setShareStatus("Could not share. Please copy manually from breakdown.");
  }

  function handleSave() {
    if (!result) return;
    const record: MonthlyHistoryRecord = {
      id: `${result.billMonth}-${Date.now()}`,
      savedAt: new Date().toISOString(),
      billMonth: result.billMonth,
      billAmount: result.breakdown.billAmount,
      totalBillUnits: result.breakdown.totalBillUnits,
      previousSubMeterReading: result.breakdown.previousSubMeterReading,
      currentSubMeterReading: result.breakdown.currentSubMeterReading,
      motorUnits: result.motorUnits,
      ratePerUnit: result.ratePerUnit,
      motorCost: result.motorCost,
      occupancy: { ...occupancy },
      shares: result.shares,
      total: result.totalFinalShares,
      breakdown: result.breakdown,
    };
    saveHistoryRecord(record);
    setSaveStatus("Month saved to History.");
  }

  if (!settings) {
    return (
      <div className="py-10 text-center muted">Loading…</div>
    );
  }

  return (
    <div>
      <header className="mb-5">
        <p className="m-0 text-sm font-semibold muted tracking-wide uppercase">
          {settings.buildingName}
        </p>
        <h1 className="m-0 mt-1 text-[1.65rem] font-bold leading-tight">
          Building Electricity
        </h1>
      </header>

      {error && <div className="error-box">{error}</div>}

      <section className="card mb-3.5">
        <p className="section-title">Bill Details</p>
        <div className="field">
          <label htmlFor="billMonth">Bill Month</label>
          <input
            id="billMonth"
            value={billMonth}
            onChange={(e) => setBillMonth(e.target.value.toUpperCase())}
            placeholder="AUG-2026"
            inputMode="text"
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="billAmount">Amount Payable by Due Date</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 muted font-semibold">
              ₹
            </span>
            <input
              id="billAmount"
              className="!pl-8"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              inputMode="decimal"
              placeholder="4035"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="totalUnits">Total Electricity Units</label>
          <input
            id="totalUnits"
            value={totalUnits}
            onChange={(e) => setTotalUnits(e.target.value)}
            inputMode="decimal"
            placeholder="360.30"
          />
        </div>
      </section>

      <section className="card mb-3.5">
        <p className="section-title">Motor / Boring Meter</p>
        <div className="field">
          <label htmlFor="prevReading">Previous Reading</label>
          <input
            id="prevReading"
            value={prevReading}
            onChange={(e) => setPrevReading(e.target.value)}
            inputMode="decimal"
            placeholder="3047.7"
          />
        </div>
        <div className="field">
          <label htmlFor="currReading">Current Reading</label>
          <input
            id="currReading"
            value={currReading}
            onChange={(e) => setCurrReading(e.target.value)}
            inputMode="decimal"
            placeholder="3299.0"
          />
        </div>
        <div
          className="mt-1 rounded-[12px] px-3 py-3 font-semibold flex justify-between gap-3"
          style={{ background: "var(--bg-accent)" }}
        >
          <span>Motor Consumption</span>
          <span>
            {motorUnitsPreview !== null
              ? `${motorUnitsPreview.toFixed(1)} units`
              : "—"}
          </span>
        </div>
      </section>

      <section className="card mb-4">
        <p className="section-title">Flat Occupancy</p>
        <div className="space-y-2.5">
          {settings.flats.map((flat) => (
            <OccupancyToggle
              key={flat.id}
              name={flat.name}
              occupied={occupancy[flat.id] ?? false}
              onChange={(occupied) =>
                setOccupancy((prev) => ({ ...prev, [flat.id]: occupied }))
              }
            />
          ))}
        </div>
      </section>

      <button type="button" className="btn btn-primary" onClick={handleCalculate}>
        Calculate
      </button>

      {result && (
        <ResultCard
          result={result}
          onShare={handleShare}
          onSave={handleSave}
          shareStatus={shareStatus}
          saveStatus={saveStatus}
        />
      )}

      {!result && (
        <p className="muted text-center text-sm mt-6 mb-0">
          Enter this month&apos;s bill, confirm occupied flats, then Calculate.
          {billAmount && !Number.isNaN(parseNumber(billAmount)) && (
            <>
              {" "}
              Bill: ₹{formatRupees(parseNumber(billAmount))}
            </>
          )}
        </p>
      )}
    </div>
  );
}
