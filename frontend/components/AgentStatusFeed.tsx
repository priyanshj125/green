"use client";
import { TrailEntry } from "@/lib/api";

interface Props {
  trail: TrailEntry[];
  status: string;
}

const AGENTS = [
  { id: "harvester", label: "A1 Harvester", icon: "📄", color: "#60a5fa" },
  { id: "social_monitor", label: "A2 Social Monitor", icon: "🌐", color: "#a78bfa" },
  { id: "auditor", label: "B Auditor", icon: "🔬", color: "#fb923c" },
  { id: "fact_checker", label: "C Fact-Checker", icon: "🕵️", color: "#22d3ee" },
  { id: "judge", label: "D Judge", icon: "⚖️", color: "#34d399" },
];

function getAgentStatus(agentId: string, trail: TrailEntry[], isDone: boolean) {
  const entries = trail.filter((e) => e.agent === agentId);
  if (entries.length === 0) return "waiting";
  const last = entries[entries.length - 1];
  if (last.action === "complete" || last.action === "verdict" || last.action === "scraped" || last.action === "extracted") return "done";
  if (last.action === "error") return "error";
  return "running";
}

export default function AgentStatusFeed({ trail, status }: Props) {
  const isDone = status === "done";

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#475569" }}>
          🚀 Swarm Status
        </p>
        <span className={`chip ${isDone ? "chip-low" : "chip-medium"}`}>
          {isDone ? "✅ Complete" : "⚡ Running…"}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {AGENTS.map((agent, i) => {
          const agentStatus = getAgentStatus(agent.id, trail, isDone);
          const agentTrail = trail.filter((e) => e.agent === agent.id);
          const lastEntry = agentTrail[agentTrail.length - 1];

          return (
            <div key={agent.id} className="flex-1 p-4 rounded-xl transition-all"
              style={{
                background: agentStatus === "done" ? "rgba(16,185,129,0.05)"
                  : agentStatus === "running" ? "rgba(255,255,255,0.03)"
                  : "#0d1626",
                border: `1px solid ${agentStatus === "done" ? "rgba(16,185,129,0.2)"
                  : agentStatus === "running" ? agent.color + "40" : "#1e2d40"}`,
              }}>
              {/* Agent header */}
              <div className="flex items-center gap-2 mb-2">
                <div className="relative">
                  <span className="text-lg">{agent.icon}</span>
                  {agentStatus === "running" && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full animate-ping"
                      style={{ background: agent.color }} />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold" style={{ color: agent.color }}>{agent.label}</p>
                  <p className="text-xs" style={{ color: "#475569" }}>
                    {agentStatus === "done" ? "✅ Done" : agentStatus === "running" ? "⚡ Running…" : "⏳ Waiting"}
                  </p>
                </div>
              </div>

              {/* Last activity */}
              {lastEntry && (
                <p className="text-xs leading-relaxed mt-2" style={{ color: "#475569" }}>
                  {lastEntry.detail.slice(0, 80)}{lastEntry.detail.length > 80 ? "…" : ""}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
