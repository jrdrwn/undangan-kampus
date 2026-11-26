"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  tanggalISO?: string;
}

interface TimeLeft {
  finished: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { finished: false, days, hours, minutes, seconds };
}

export default function Countdown({ tanggalISO }: CountdownProps) {
  const targetMs = tanggalISO ? Date.parse(tanggalISO) : NaN;
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (Number.isNaN(targetMs)) return;

    const update = () => setTimeLeft(calculateTimeLeft(targetMs));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  if (!tanggalISO || Number.isNaN(targetMs)) {
    return null;
  }

  if (timeLeft?.finished) {
    return (
      <div
        className="border-y py-5 text-center font-editorial text-lg italic"
        style={{
          borderColor: "var(--hairline)",
          color: "var(--text-primary)",
        }}
      >
        Acara sudah selesai
      </div>
    );
  }

  const units = [
    { label: "Hari", value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { label: "Jam", value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { label: "Menit", value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { label: "Detik", value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <div
      className="grid grid-cols-4 border-y py-5 text-center"
      style={{ borderColor: "var(--hairline)" }}
      aria-label="Hitung mundur acara"
    >
      {units.map((u, idx) => (
        <div
          key={u.label}
          className="px-1"
          style={{
            borderLeft: idx > 0 ? "1px solid var(--hairline)" : "none",
          }}
        >
          <div
            className="font-editorial text-3xl leading-none font-normal tabular-nums sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            {u.value}
          </div>
          <div
            className="mt-2 text-[10px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
