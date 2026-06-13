"use client";
import { AuditResult, FactResult } from "@/lib/api";

interface Props {
  auditResults: AuditResult[];
  factResults: FactResult[];
}

export default function SourceComparison({ auditResults, factResults }: Props) {
  const factById = Object.fromEntries(factResults.map((f) => [f.claim_id, f]));
  const significant = auditResults.filter(
    (a) => a.risk_level !== "NEUTRAL" && factById[a.claim_id]?.source_snippet
  );

  if (significant.length === 0) {
    return (
      <div className="card text-center py-10">
        <p className="text-sm" style={{ color: "#475569" }}>No benchmark comparisons available yet.</p>
      </div>
    );
  }

  const verifyColor: Record<string, string> = {
    verified: "#34d399", partial: "#fbbf24", unverified: "#f87171",
  };

  return (
    <div className="space-y-4">
      {significant.map((a) => {
        const fact = factById[a.claim_id];
        if (!fact) return null;
        return (
          <div key={a.claim_id} className="card">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className={`chip chip-${a.risk_level.toLowerCase()}`}>{a.risk_level} RISK</span>
              <span className="text-xs" style={{ color: "#475569" }}>{a.esg_category}</span>
              <span className="ml-auto text-xs font-semibold" style={{ color: verifyColor[fact.verification_status] }}>
                {fact.verification_status === "verified" ? "✅ Verified" : fact.verification_status === "partial" ? "〰️ Partial" : "❌ Unverified"} via {fact.method}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company claim */}
              <div className="p-4 rounded-xl" style={{ background: "#0d1626", border: "1px solid #1e2d40" }}>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "#3b82f6" }}>
                  🏢 Company Claim
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#e2e8f0" }}>&ldquo;{a.text}&rdquo;</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1 rounded-full flex-1" style={{ background: "#1e2d40" }}>
                    <div style={{
                      width: `${a.climate_sentiment * 100}%`, height: "100%", borderRadius: 4,
                      background: a.climate_sentiment > 0.7 ? "#ef4444" : "#f59e0b",
                    }} />
                  </div>
                  <span className="text-xs" style={{ color: "#475569" }}>
                    Sentiment: {(a.climate_sentiment * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Benchmark */}
              <div className="p-4 rounded-xl" style={{
                background: "rgba(16,185,129,0.04)",
                border: `1px solid ${verifyColor[fact.verification_status]}30`,
              }}>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "#10b981" }}>
                  📚 External Benchmark
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#94a3b8" }}>
                  {fact.source_snippet || "No benchmark snippet available."}
                </p>
                {fact.source_url && fact.source_url !== "ChromaDB local benchmark" && (
                  <a href={fact.source_url} target="_blank" rel="noopener noreferrer"
                    className="text-xs mt-3 inline-flex items-center gap-1 hover:underline"
                    style={{ color: "#3b82f6" }}>
                    🔗 View source ↗
                  </a>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1 rounded-full flex-1" style={{ background: "#1e2d40" }}>
                    <div style={{
                      width: `${fact.alignment_score * 100}%`, height: "100%", borderRadius: 4,
                      background: verifyColor[fact.verification_status],
                    }} />
                  </div>
                  <span className="text-xs" style={{ color: "#475569" }}>
                    Alignment: {(fact.alignment_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
