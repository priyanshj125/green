"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  value: number;   // 0–100
  band: string;
}

export default function RiskGauge({ value, band }: Props) {
  const [animated, setAnimated] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 1400;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setAnimated(Math.round(ease(t) * value));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [value]);

  // SVG arc params
  const R = 70, CX = 90, CY = 90;
  const startAngle = -210;
  const sweep = 240;
  const angleDeg = startAngle + (animated / 100) * sweep;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const arc = (angle: number) => ({
    x: CX + R * Math.cos(toRad(angle)),
    y: CY + R * Math.sin(toRad(angle)),
  });

  // Color gradient based on value
  const color = animated >= 70 ? "#ef4444" : animated >= 45 ? "#f59e0b" : animated >= 20 ? "#fbbf24" : "#10b981";
  const trackLen = 2 * Math.PI * R * (sweep / 360);
  const filled = (animated / 100) * trackLen;

  const bandLabel: Record<string, string> = {
    LOW: "✅ LOW RISK",
    MEDIUM: "⚠️ MEDIUM RISK",
    HIGH: "🚨 HIGH RISK",
    CRITICAL: "🔴 CRITICAL",
  };

  return (
    <div className="flex flex-col items-center">
      <svg width={180} height={150} viewBox="0 0 180 150">
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={CX} cy={CY} r={R}
          fill="none" stroke="#1e2d40" strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${trackLen} ${2 * Math.PI * R}`}
          strokeDashoffset={-2 * Math.PI * R * ((360 - sweep) / 360) / 2 + trackLen * (startAngle + 90) / 360}
          transform={`rotate(${startAngle + 90} ${CX} ${CY})`}
        />

        {/* Filled arc */}
        <circle
          cx={CX} cy={CY} r={R}
          fill="none" stroke={color} strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${2 * Math.PI * R}`}
          style={{ transition: "stroke 0.4s" }}
          transform={`rotate(${startAngle + 90} ${CX} ${CY})`}
        />

        {/* Value */}
        <text x={CX} y={CY + 4} textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize={26} fontWeight="800" fontFamily="Inter, sans-serif">
          {animated}
        </text>
        <text x={CX} y={CY + 24} textAnchor="middle" fill="#475569" fontSize={9} fontFamily="Inter">
          / 100
        </text>
      </svg>

      <span className={`chip mt-1 ${animated >= 70 ? "chip-high" : animated >= 45 ? "chip-medium" : "chip-low"}`}
        style={{ fontSize: "0.75rem" }}>
        {bandLabel[band] || band}
      </span>
    </div>
  );
}
