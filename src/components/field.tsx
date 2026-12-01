"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import CurrencyInput from "@/components/CurrencyInput";

interface BaseProps {
  id: string;
  label: string;
  hint?: string;
}

function Wrap({ id, label, hint, children }: BaseProps & { children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function MoneyField({
  value,
  onChange,
  ...base
}: BaseProps & { value: number; onChange: (v: number) => void }) {
  return (
    <Wrap {...base}>
      <CurrencyInput
        id={base.id}
        name={base.id}
        inputMode="numeric"
        value={value}
        onChange={(v) => onChange(isFinite(v) ? v : 0)}
      />
    </Wrap>
  );
}

export function NumberField({
  value,
  onChange,
  suffix,
  min,
  max,
  step,
  ...base
}: BaseProps & {
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <Wrap {...base}>
      <div className="relative">
        <Input
          id={base.id}
          name={base.id}
          type="number"
          inputMode="decimal"
          className="pr-12"
          value={Number.isFinite(value) ? value : ""}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </Wrap>
  );
}

export function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-3 ${strong ? "font-semibold" : ""}`}>
      <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
      <span className="shrink-0 text-right tabular-nums">{value}</span>
    </div>
  );
}
