"use client";

import { useEffect, useState } from "react";

const units = [["days", 86_400_000], ["hrs", 3_600_000], ["min", 60_000], ["sec", 1000]] as const;

/** Milliseconds as days, hours, minutes and seconds. */
const split = (ms: number) => units.map(([unit, size], i) => [unit, Math.floor((i ? ms % units[i - 1][1] : ms) / size)] as const);

/**
 * Time left until `ends`. The first render uses the server's `now`, so hydration matches; then it ticks each second.
 * At zero it stops; StoreProvider refreshes the page so prices and the band come back from the server without the sale.
 */
export function Countdown({ ends, now, label }: { ends: number; now: number; label: string }) {
  const [left, setLeft] = useState(Math.max(0, ends - now));

  useEffect(() => {
    // Count on the server's clock: a visitor whose clock is off still sees the real time left.
    const offset = now - Date.now();
    const timer = setInterval(() => {
      const next = Math.max(0, ends - (Date.now() + offset));
      setLeft(next);
      if (next === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [ends, now]);

  return (
    <div className="xmas-clock" role="timer" aria-label={`Offer ends ${label}`}>
      {split(left).map(([unit, value]) => (
        <div key={unit} aria-hidden="true">
          <b className="num">{String(value).padStart(2, "0")}</b>
          <span>{unit}</span>
        </div>
      ))}
    </div>
  );
}
