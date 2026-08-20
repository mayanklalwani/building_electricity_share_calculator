"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { loadSettings, saveSettings } from "@/lib/storage";
import type { BuildingSettings, Flat } from "@/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<BuildingSettings | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  function updateFlat(flatId: string, patch: Partial<Flat>) {
    setSettings((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        flats: prev.flats.map((f) =>
          f.id === flatId ? { ...f, ...patch } : f
        ),
      };
    });
    setSavedMsg(null);
  }

  function handleSave() {
    if (!settings) return;
    // Keep flags on flats in sync with selected ids
    const next: BuildingSettings = {
      ...settings,
      flats: settings.flats.map((f) => ({
        ...f,
        isRoundingAdjustmentFlat: f.id === settings.roundingAdjustmentFlatId,
      })),
    };
    saveSettings(next);
    setSettings(next);
    setSavedMsg("Settings saved on this device.");
  }

  function handleReset() {
    if (!window.confirm("Reset to default building settings?")) return;
    const defaults = structuredClone(DEFAULT_SETTINGS);
    saveSettings(defaults);
    setSettings(defaults);
    setSavedMsg("Defaults restored.");
  }

  if (!settings) {
    return <div className="py-10 text-center muted">Loading…</div>;
  }

  return (
    <div>
      <header className="mb-5">
        <h1 className="m-0 text-[1.65rem] font-bold">Settings</h1>
        <p className="muted m-0 mt-1 text-sm">
          Changes stay on this phone only.
        </p>
      </header>

      <section className="card mb-3.5">
        <p className="section-title">Building</p>
        <div className="field">
          <label htmlFor="buildingName">Building name</label>
          <input
            id="buildingName"
            value={settings.buildingName}
            onChange={(e) => {
              setSettings({ ...settings, buildingName: e.target.value });
              setSavedMsg(null);
            }}
          />
        </div>
      </section>

      <section className="card mb-3.5">
        <p className="section-title">Flat Names</p>
        {settings.flats.map((flat, index) => (
          <div className="field" key={flat.id}>
            <label htmlFor={`flat-${flat.id}`}>Flat {index + 1}</label>
            <input
              id={`flat-${flat.id}`}
              value={flat.name}
              onChange={(e) => updateFlat(flat.id, { name: e.target.value })}
            />
          </div>
        ))}
      </section>

      <section className="card mb-4">
        <p className="section-title">Cost Rules</p>
        <div className="field">
          <label htmlFor="motorFlat">Motor / boring allocation flat</label>
          <select
            id="motorFlat"
            value={settings.motorAllocationFlatId}
            onChange={(e) => {
              setSettings({
                ...settings,
                motorAllocationFlatId: e.target.value,
              });
              setSavedMsg(null);
            }}
          >
            {settings.flats.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <p className="muted text-xs m-0 mt-1">
            This flat gets only the motor share; other occupied flats also split
            the remaining common bill.
          </p>
        </div>
        <div className="field">
          <label htmlFor="adjustFlat">Rounding adjustment flat</label>
          <select
            id="adjustFlat"
            value={settings.roundingAdjustmentFlatId}
            onChange={(e) => {
              setSettings({
                ...settings,
                roundingAdjustmentFlatId: e.target.value,
              });
              setSavedMsg(null);
            }}
          >
            {settings.flats.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <p className="muted text-xs m-0 mt-1">
            Receives any whole-rupee rounding difference so totals match the
            bill.
          </p>
        </div>
      </section>

      <div className="space-y-2.5">
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Save Settings
        </button>
        <button type="button" className="btn btn-ghost" onClick={handleReset}>
          Reset to Defaults
        </button>
        {savedMsg && (
          <p className="text-center text-sm font-semibold m-0" style={{ color: "var(--brand)" }}>
            {savedMsg}
          </p>
        )}
      </div>
    </div>
  );
}
