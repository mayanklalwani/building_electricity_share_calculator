"use client";

interface OccupancyToggleProps {
  name: string;
  occupied: boolean;
  onChange: (occupied: boolean) => void;
}

export function OccupancyToggle({
  name,
  occupied,
  onChange,
}: OccupancyToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!occupied)}
      className="w-full flex items-center justify-between gap-3 min-h-[56px] px-4 py-3 rounded-[14px] border text-left transition-colors"
      style={{
        borderColor: occupied ? "var(--brand)" : "var(--line)",
        background: occupied ? "var(--brand-soft)" : "#fafcfb",
      }}
      aria-pressed={occupied}
    >
      <span className="font-semibold text-[0.95rem]">{name}</span>
      <span
        className="shrink-0 min-w-[64px] text-center rounded-full px-3 py-1.5 text-sm font-bold"
        style={{
          background: occupied ? "var(--brand)" : "#e8eeea",
          color: occupied ? "#fff" : "var(--ink-muted)",
        }}
      >
        {occupied ? "ON" : "OFF"}
      </span>
    </button>
  );
}
