const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8000/api" : "/api");

export interface DiscrepancyPair {
  pdf_claim: string;
  social_claim: string;
  discrepancy_score: number;
}

export interface AuditResult {
  claim_id: string;
  text: string;
  source: string;
  climate_sentiment: number;
  esg_category: string;
  has_numbers: boolean;
  risk_level: string;
  risk_reason: string;
  discrepancy_flag: boolean;
  discrepancy_pair: DiscrepancyPair | null;
}

export interface FactResult {
  claim_id: string;
  text: string;
  verification_status: "verified" | "partial" | "unverified" | "skipped";
  alignment_score: number;
  method: string;
  source_snippet: string;
  source_url: string;
}

export interface TrailEntry {
  agent: string;
  timestamp: string;
  action: string;
  detail: string;
  severity: "info" | "warning" | "flag" | "error";
}

export interface FinalReport {
  greenwash_index: number;
  risk_band: string;
  total_claims: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  verified_count: number;
  discrepancy_count: number;
  summary: string;
}

export interface SocialPost {
  text: string;
  date: string;
  url: string;
  platform: string;
  screenshot_path: string | null;
  sentiment_keywords: string[];
}

export interface AnalysisResult {
  job_id: string;
  status: string;
  final_report: FinalReport | null;
  audit_results: AuditResult[];
  fact_results: FactResult[];
  reasoning_trail: TrailEntry[];
  social_posts: SocialPost[];
  screenshots: string[];
}

interface AnalyzeResponse {
  job_id: string;
  status: string;
  message: string;
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: string; message?: string };
    return body.detail || body.message || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function uploadPDF(file: File, companyUrl?: string): Promise<AnalyzeResponse> {
  const formData = new FormData();
  formData.append("file", file);
  if (companyUrl) formData.append("company_url", companyUrl);

  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  return (await res.json()) as AnalyzeResponse;
}

export async function pollResult(jobId: string): Promise<AnalysisResult | null> {
  const res = await fetch(`${API_BASE}/result/${jobId}`, {
    method: "GET",
    cache: "no-store",
  });

  if (res.status === 202) return null;

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  return (await res.json()) as AnalysisResult;
}

export function subscribeToStatus(
  jobId: string,
  onTrail: (entry: TrailEntry) => void,
  onStatus: (status: string) => void,
  onDone?: () => void,
): () => void {
  const source = new EventSource(`${API_BASE}/status/${jobId}`);

  source.addEventListener("trail", (evt) => {
    try {
      const entry = JSON.parse((evt as MessageEvent).data) as TrailEntry;
      onTrail(entry);
    } catch {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Malformed trail SSE payload received.");
      }
    }
  });

  source.addEventListener("status", (evt) => {
    try {
      const payload = JSON.parse((evt as MessageEvent).data) as { status: string };
      onStatus(payload.status);
      if (payload.status === "done") {
        source.close();
        onDone?.();
      }
    } catch {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Malformed status SSE payload received.");
      }
    }
  });

  source.addEventListener("error", () => {
    onStatus("error");
    source.close();
  });

  return () => source.close();
}
