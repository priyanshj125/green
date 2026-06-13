"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { pollResult, subscribeToStatus, AnalysisResult, TrailEntry } from "@/lib/api";
import RiskGauge from "@/components/RiskGauge";
import ClaimsTable from "@/components/ClaimsTable";
import ReasoningTrail from "@/components/ReasoningTrail";
import SourceComparison from "@/components/SourceComparison";
import DiscrepancyView from "@/components/DiscrepancyView";
import AgentStatusFeed from "@/components/AgentStatusFeed";

import { Suspense } from "react";

function DashboardContent() {
  const params = useSearchParams();
  const jobId = params.get("job_id") || "";

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [trail, setTrail] = useState<TrailEntry[]>([]);
  const [status, setStatus] = useState("queued");
  const [activeTab, setActiveTab] = useState<"claims" | "discrepancy" | "sources">("claims");
  type TabId = "claims" | "discrepancy" | "sources";

  const addTrail = useCallback((e: TrailEntry) => setTrail((t) => [...t, e]), []);

  useEffect(() => {
    if (!jobId) return;

    // SSE subscription for live updates
    const unsub = subscribeToStatus(jobId, addTrail, setStatus, async () => {
      // On done, poll for final result
      const res = await pollResult(jobId);
      if (res) setResult(res);
    });

    // Also poll every 3s as fallback
    const interval = setInterval(async () => {
      if (status === "done") { clearInterval(interval); return; }
      const res = await pollResult(jobId);
      if (res) { setResult(res); clearInterval(interval); }
    }, 3000);

    return () => { unsub(); clearInterval(interval); };
  }, [jobId, addTrail, status]);

  const report = result?.final_report;
  const discrepancyClaims = result?.audit_results.filter((a) => a.discrepancy_flag) || [];
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "claims", label: "📋 Claims Table" },
    { id: "discrepancy", label: `⚡ Discrepancies (${discrepancyClaims.length})` },
    { id: "sources", label: "🔍 Source Comparison" },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)" }}>
      {/* Top bar */}
      <header className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-extrabold gradient-text">Greenwash Swarm</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1 rounded-full font-mono" style={{ background: "#111827", color: "#475569", border: "1px solid #1e2d40" }}>
            job: {jobId.slice(0, 8)}…
          </span>
          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${status === "done" ? "chip-low" : status === "error" ? "chip-high" : "chip-medium"}`}>
            {status}
          </span>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Running state */}
        {status !== "done" && (
          <div className="card">
            <AgentStatusFeed trail={trail} status={status} />
          </div>
        )}

        {/* Summary row */}
        {report && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Risk Gauge */}
            <div className="card flex flex-col items-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#475569" }}>Greenwash Index</p>
              <RiskGauge value={report.greenwash_index} band={report.risk_band} />
            </div>

            {/* Stats */}
            <div className="card col-span-2">
              <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "#475569" }}>Analysis Summary</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: "Total Claims", value: report.total_claims, color: "#94a3b8" },
                  { label: "High Risk", value: report.high_risk_count, color: "#f87171" },
                  { label: "Medium Risk", value: report.medium_risk_count, color: "#fbbf24" },
                  { label: "Verified", value: report.verified_count, color: "#34d399" },
                  { label: "Discrepancies", value: report.discrepancy_count, color: "#a78bfa" },
                  { label: "Risk Band", value: report.risk_band, color: report.risk_band === "CRITICAL" ? "#f87171" : report.risk_band === "HIGH" ? "#fb923c" : "#fbbf24" },
                ].map((s) => (
                  <div key={s.label} className="p-3 rounded-lg" style={{ background: "#0d1626" }}>
                    <p className="text-xs mb-1" style={{ color: "#475569" }}>{s.label}</p>
                    <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm mt-4 leading-relaxed" style={{ color: "#94a3b8" }}>{report.summary}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        {result && (
          <div>
            <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ background: "#111827", width: "fit-content" }}>
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-2 rounded-md text-xs font-semibold transition-all"
                  style={{
                    background: activeTab === tab.id ? "#1e2d40" : "transparent",
                    color: activeTab === tab.id ? "#f1f5f9" : "#475569",
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "claims" && (
              <ClaimsTable
                auditResults={result.audit_results}
                factResults={result.fact_results}
              />
            )}
            {activeTab === "discrepancy" && (
              <DiscrepancyView claims={discrepancyClaims} />
            )}
            {activeTab === "sources" && (
              <SourceComparison
                auditResults={result.audit_results}
                factResults={result.fact_results}
              />
            )}
          </div>
        )}

        {/* Reasoning Trail */}
        {trail.length > 0 && (
          <div className="card">
            <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "#475569" }}>🧠 Reasoning Trail</p>
            <ReasoningTrail entries={trail} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400 font-mono text-sm">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
