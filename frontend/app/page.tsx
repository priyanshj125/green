"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadPDF } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [companyUrl, setCompanyUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.name.endsWith(".pdf")) setFile(f);
    else setError("Only PDF files are accepted.");
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError("");
    try {
      const { job_id } = await uploadPDF(file, companyUrl || undefined);
      router.push(`/dashboard?job_id=${job_id}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to start analysis.");
    } finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(16,185,129,0.06) 0%, transparent 70%)" }} />
      </div>

      {/* Header */}
      <div className="text-center mb-10 z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-5 text-xs font-semibold tracking-widest uppercase"
          style={{ background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)" }}>
          🌿 AI-Powered ESG Intelligence
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold mb-4 leading-none">
          <span className="gradient-text">Greenwash</span><br />Swarm
        </h1>
        <p className="text-base sm:text-lg max-w-md mx-auto" style={{ color: "#94a3b8" }}>
          5-agent AI swarm that detects greenwashing by comparing what companies
          <em> tell regulators</em> vs. what they <em>tell the public.</em>
        </p>
      </div>

      {/* Upload Card */}
      <div className="card w-full max-w-xl z-10">
        {/* Drop Zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200"
          style={{
            borderColor: dragging ? "#10b981" : file ? "#10b981" : "#1e2d40",
            background: dragging ? "rgba(16,185,129,0.04)" : file ? "rgba(16,185,129,0.03)" : "transparent",
          }}
        >
          <input ref={inputRef} type="file" accept=".pdf" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
          {file ? (
            <div>
              <div className="text-4xl mb-3">📄</div>
              <p className="font-semibold text-sm" style={{ color: "#10b981" }}>{file.name}</p>
              <p className="text-xs mt-1" style={{ color: "#475569" }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB — click to change
              </p>
            </div>
          ) : (
            <div>
              <div className="text-4xl mb-3">📁</div>
              <p className="font-semibold mb-1">Drop your ESG PDF here</p>
              <p className="text-xs" style={{ color: "#475569" }}>or click to browse</p>
            </div>
          )}
        </div>

        {/* Social URL */}
        <div className="mt-5">
          <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "#94a3b8" }}>
            🌐 Company LinkedIn / Newsroom URL <span style={{ color: "#475569" }}>(optional)</span>
          </label>
          <input
            type="url"
            value={companyUrl}
            onChange={(e) => setCompanyUrl(e.target.value)}
            placeholder="https://linkedin.com/company/acme-corp"
            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
            style={{
              background: "#0d1626", border: "1px solid #1e2d40",
              color: "#f1f5f9",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
            onBlur={(e) => (e.target.style.borderColor = "#1e2d40")}
          />
          <p className="text-xs mt-1.5" style={{ color: "#475569" }}>
            Agent A2 (Social Monitor) will virtually scroll this page looking for conflicting PR claims
          </p>
        </div>

        {/* Error */}
        {error && <p className="text-xs mt-3 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}>{error}</p>}

        {/* CTA */}
        <button
          onClick={handleAnalyze}
          disabled={!file || loading}
          className="w-full mt-5 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-200"
          style={{
            background: file && !loading ? "linear-gradient(135deg,#10b981,#059669)" : "#1e2d40",
            color: file && !loading ? "#fff" : "#475569",
            cursor: file && !loading ? "pointer" : "not-allowed",
            boxShadow: file && !loading ? "0 0 20px rgba(16,185,129,0.25)" : "none",
          }}
        >
          {loading ? "🚀 Launching Swarm..." : "⚡ Analyze ESG Report"}
        </button>
      </div>

      {/* Agent pills */}
      <div className="flex flex-wrap justify-center gap-2 mt-8 z-10">
        {[
          { label: "A1 Harvester", color: "#60a5fa" },
          { label: "A2 Social Monitor", color: "#a78bfa" },
          { label: "B Auditor", color: "#fb923c" },
          { label: "C Fact-Checker", color: "#22d3ee" },
          { label: "D Judge", color: "#34d399" },
        ].map((a) => (
          <span key={a.label} className="text-xs px-3 py-1 rounded-full font-medium"
            style={{ background: "rgba(255,255,255,0.04)", color: a.color, border: "1px solid rgba(255,255,255,0.06)" }}>
            {a.label}
          </span>
        ))}
      </div>
    </main>
  );
}
