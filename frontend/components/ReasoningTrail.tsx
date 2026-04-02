"use client";
import { TrailEntry } from "@/lib/api";

interface Props { entries: TrailEntry[]; }

const agentColor: Record<string, string> = {
  harvester: "#60a5fa",
  social_monitor: "#a78bfa",
  auditor: "#fb923c",
  fact_checker: "#22d3ee",
  judge: "#34d399",
};

const severityIcon: Record<string, string> = {
  info: "ℹ️", warning: "⚠️", flag: "🚩",
};

export default function ReasoningTrail({ entries }: Props) {
  return (
    <div className="space-y-0">
      {entries.map((e, i) => {
        const color = agentColor[e.agent] || "#94a3b8";
        return (
          <div key={i} className="flex gap-4 relative">
            {/* Timeline spine */}
            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full mt-0.5 flex-shrink-0 relative"
                style={{ background: color, boxShadow: `0 0 8px ${color}60` }}>
                {e.severity === "flag" && (
                  <div className="absolute inset-0 rounded-full animate-ping opacity-40" style={{ background: color }} />
                )}
              </div>
              {i < entries.length - 1 && (
                <div className="w-px flex-1 my-1" style={{ background: "#1e2d40" }} />
              )}
            </div>

            {/* Content */}
            <div className="pb-5 flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className={`agent-badge agent-${e.agent}`}>{e.agent.replace("_", " ")}</span>
                <span className="text-xs font-medium" style={{ color: "#94a3b8" }}>{e.action}</span>
                <span className="ml-auto text-xs font-mono" style={{ color: "#2a3d55" }}>
                  {new Date(e.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{
                color: e.severity === "flag" ? "#fbbf24" : e.severity === "warning" ? "#fb923c" : "#94a3b8",
              }}>
                {severityIcon[e.severity]} {e.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
