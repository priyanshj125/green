"use client";
import { AuditResult } from "@/lib/api";

interface Props {
  claims: AuditResult[];
}

export default function DiscrepancyView({ claims }: Props) {
  if (claims.length === 0) {
    return (
      <div className="card text-center py-10">
        <p className="text-2xl mb-2">✅</p>
        <p className="text-sm" style={{ color: "#475569" }}>No PDF vs. Social discrepancies detected.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider px-1" style={{ color: "#a78bfa" }}>
        ⚡ {claims.length} DISCREPANCIES — PDF claim vs. Social media claim
      </p>
      {claims.map((claim) => {
        const pair = claim.discrepancy_pair;
        if (!pair) return null;
        return (
          <div key={claim.claim_id} className="card"
            style={{ borderColor: "rgba(167,139,250,0.3)", background: "rgba(167,139,250,0.03)" }}>
            {/* Discrepancy header */}
            <div className="flex items-center gap-2 mb-4">
              <span className="chip" style={{ background: "rgba(167,139,250,0.12)", color: "#a78bfa", border: "1px solid rgba(167,139,250,0.25)" }}>
                ⚡ DISCREPANCY
              </span>
              <span className="text-xs" style={{ color: "#475569" }}>
                Score: <span style={{ color: "#a78bfa" }}>{(pair.discrepancy_score * 100).toFixed(0)}%</span>
              </span>
            </div>

            {/* Side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* PDF side */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2 py-0.5 rounded font-semibold" style={{ background: "rgba(59,130,246,0.15)", color: "#60a5fa" }}>
                    📄 PDF / OFFICIAL REPORT
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "#e2e8f0" }}>&ldquo;{pair.pdf_claim}&rdquo;</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#60a5fa" }} />
                  <span className="text-xs" style={{ color: "#475569" }}>A1 Harvester — PDF extraction</span>
                </div>
              </div>

              {/* Social side */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2 py-0.5 rounded font-semibold" style={{ background: "rgba(239,68,68,0.15)", color: "#f87171" }}>
                    🌐 SOCIAL MEDIA / PR
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "#e2e8f0" }}>&ldquo;{pair.social_claim}&rdquo;</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#a78bfa" }} />
                  <span className="text-xs" style={{ color: "#475569" }}>A2 Social Monitor — scroll capture</span>
                </div>
              </div>
            </div>

            {/* Analysis */}
            <div className="mt-4 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.2)" }}>
              <p className="text-xs" style={{ color: "#94a3b8" }}>
                <span className="font-semibold" style={{ color: "#fbbf24" }}>⚖️ Judge analysis:</span>{" "}
                {claim.risk_reason}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
