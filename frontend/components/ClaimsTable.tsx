"use client";
import { useState } from "react";
import { AuditResult, FactResult } from "@/lib/api";

interface Props {
  auditResults: AuditResult[];
  factResults: FactResult[];
}

const RISK_ORDER = ["HIGH", "MEDIUM", "LOW", "NEUTRAL"];
const chipClass: Record<string, string> = {
  HIGH: "chip-high", MEDIUM: "chip-medium", LOW: "chip-low", NEUTRAL: "chip-neutral",
};

export default function ClaimsTable({ auditResults, factResults }: Props) {
  const [filter, setFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"risk" | "sentiment">("risk");

  const factByClaimId = Object.fromEntries(factResults.map((f) => [f.claim_id, f]));

  const filtered = auditResults
    .filter((a) => filter === "ALL" || a.risk_level === filter)
    .sort((a, b) => {
      if (sortBy === "risk") return RISK_ORDER.indexOf(a.risk_level) - RISK_ORDER.indexOf(b.risk_level);
      return b.climate_sentiment - a.climate_sentiment;
    });

  const verifyColor: Record<string, string> = {
    verified: "#34d399", partial: "#fbbf24", unverified: "#f87171", skipped: "#475569",
  };

  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3" style={{ borderBottom: "1px solid #1e2d40" }}>
        <span className="text-xs font-semibold" style={{ color: "#475569" }}>FILTER:</span>
        {["ALL", "HIGH", "MEDIUM", "LOW", "NEUTRAL"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className="text-xs px-3 py-1 rounded-full font-semibold transition-all"
            style={{
              background: filter === f ? "#1e2d40" : "transparent",
              color: filter === f ? "#f1f5f9" : "#475569",
              border: "1px solid",
              borderColor: filter === f ? "#2a3d55" : "transparent",
            }}>
            {f}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs" style={{ color: "#475569" }}>Sort by:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "risk" | "sentiment")}
            className="text-xs px-2 py-1 rounded-lg outline-none"
            style={{ background: "#111827", color: "#94a3b8", border: "1px solid #1e2d40" }}>
            <option value="risk">Risk Level</option>
            <option value="sentiment">Sentiment</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Claim</th>
              <th>Source</th>
              <th>Category</th>
              <th>Sentiment</th>
              <th>Risk</th>
              <th>Verified</th>
              <th>Discrepancy</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => {
              const fact = factByClaimId[a.claim_id];
              return (
                <tr key={a.claim_id}>
                  <td style={{ maxWidth: 360 }}>
                    <p className="text-sm leading-relaxed" style={{ color: "#e2e8f0" }}>{a.text}</p>
                    {a.risk_level !== "NEUTRAL" && (
                      <p className="text-xs mt-1 italic" style={{ color: "#475569" }}>{a.risk_reason.slice(0, 120)}…</p>
                    )}
                  </td>
                  <td>
                    <span className={`chip ${a.source === "social" ? "chip-medium" : "chip-neutral"}`}>
                      {a.source === "social" ? "🌐 Social" : "📄 PDF"}
                    </span>
                  </td>
                  <td className="text-xs" style={{ color: "#94a3b8" }}>{a.esg_category}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ width: 60, background: "#1e2d40" }}>
                        <div style={{
                          width: `${a.climate_sentiment * 100}%`,
                          height: "100%",
                          background: a.climate_sentiment > 0.7 ? "#ef4444" : a.climate_sentiment > 0.5 ? "#f59e0b" : "#10b981",
                        }} />
                      </div>
                      <span className="text-xs" style={{ color: "#475569" }}>
                        {(a.climate_sentiment * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td><span className={`chip ${chipClass[a.risk_level]}`}>{a.risk_level}</span></td>
                  <td>
                    {fact && (
                      <span className="text-xs font-semibold" style={{ color: verifyColor[fact.verification_status] }}>
                        {fact.verification_status === "verified" ? "✅" : fact.verification_status === "partial" ? "〰️" : "❌"} {fact.verification_status}
                      </span>
                    )}
                  </td>
                  <td>
                    {a.discrepancy_flag && (
                      <span className="chip" style={{ background: "rgba(167,139,250,0.1)", color: "#a78bfa", border: "1px solid rgba(167,139,250,0.2)" }}>
                        ⚡ CONFLICT
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-10 text-sm" style={{ color: "#475569" }}>No claims match filter.</div>
        )}
      </div>
    </div>
  );
}
