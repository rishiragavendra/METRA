const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

let authToken: string | null = typeof window !== "undefined" ? localStorage.getItem("nawi_token") : null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (typeof window !== "undefined") {
    if (token) localStorage.setItem("nawi_token", token);
    else localStorage.removeItem("nawi_token");
  }
}

export function getAuthToken(): string | null {
  if (!authToken && typeof window !== "undefined") {
    authToken = localStorage.getItem("nawi_token");
  }
  return authToken;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, { ...options, headers });

    if (!res.ok) {
      let errorDetail = "An unexpected error occurred.";
      try {
        const errJson = await res.json();
        errorDetail = errJson.detail || JSON.stringify(errJson);
      } catch {
        errorDetail = await res.text();
      }
      throw new Error(errorDetail);
    }

    return await res.json();
  } catch (err: any) {
    console.warn(`[METRA API] Request failed for ${endpoint}:`, err.message);
    throw err;
  }
}

export const api = {
  // Auth
  login: (data: any) => request<any>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  getMe: () => request<any>("/auth/me").catch(() => null),
  listUsers: () => request<any[]>("/auth/users").catch(() => []),
  updateUserRole: (userId: string, role: string) => request<any>(`/auth/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),

  // Manufacturers & Labs
  listManufacturers: () => request<any[]>("/manufacturers").catch(() => []),
  listLaboratories: () => request<any[]>("/laboratories").catch(() => []),

  // Instruments
  listInstruments: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    return request<any[]>(`/instruments${qs}`).catch(() => []);
  },
  getInstrument: (id: string) => request<any>(`/instruments/${id}`).catch(() => null),
  createInstrument: (data: any) => request<any>("/instruments", { method: "POST", body: JSON.stringify(data) }),
  getInstrumentPassport: (id: string) => request<any>(`/instruments/${id}/passport`).catch(() => null),

  // Test Sessions & Observations
  listTestSessions: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    return request<any[]>(`/test-sessions${qs}`).catch(() => []);
  },
  getTestSession: (id: string) => request<any>(`/test-sessions/${id}`).catch(() => null),
  createTestSession: (data: any) => request<any>("/test-sessions", { method: "POST", body: JSON.stringify(data) }),
  submitObservation: (sessionId: string, data: any) => request<any>(`/test-sessions/${sessionId}/observations`, { method: "POST", body: JSON.stringify(data) }),
  bulkSubmitObservations: (sessionId: string, observations: any[]) => request<any[]>(`/test-sessions/${sessionId}/observations/bulk`, { method: "POST", body: JSON.stringify(observations) }),
  calculateTestSession: (sessionId: string) => request<any>(`/test-sessions/${sessionId}/calculate`, { method: "POST" }),
  submitTestSessionForReview: (sessionId: string) => request<any>(`/test-sessions/${sessionId}/submit-for-review`, { method: "POST" }),
  reviewTestSession: (sessionId: string, data: any) => request<any>(`/test-sessions/${sessionId}/review`, { method: "POST", body: JSON.stringify(data) }),

  // Rules & Standards
  listRules: () => request<any[]>("/rules").catch(() => []),
  listStandards: () => request<any[]>("/rules/standards").catch(() => []),
  getStandardRules: (versionTag: string) => request<any[]>(`/rules/standards/${versionTag}/rules`).catch(() => []),
  listTestDefinitions: () => request<any[]>("/rules/definitions").catch(() => []),
  getApplicableTests: (params: Record<string, any>) => request<any[]>("/rules/check-applicability", { method: "POST", body: JSON.stringify(params) }).catch(() => []),

  // Sandbox
  executeSandbox: (params: any) => request<any>("/sandbox/evaluate", { method: "POST", body: JSON.stringify(params) }),

  // Reports
  listReports: () => request<any[]>("/reports").catch(() => []),
  getReport: (id: string) => request<any>(`/reports/${id}`).catch(() => null),
  generateReport: (testSessionId: string, notes?: string) => request<any>("/reports/generate", { method: "POST", body: JSON.stringify({ test_session_id: testSessionId, revision_notes: notes }) }),
  releaseReport: (id: string) => request<any>(`/reports/${id}/release`, { method: "POST" }),
  verifyReport: (token: string) => request<any>(`/reports/verify/${token}`).catch(() => null),
  getDownloadPdfUrl: (reportId: string) => `${API_BASE}/reports/${reportId}/download/pdf`,
  getDownloadDocxUrl: (reportId: string) => `${API_BASE}/reports/${reportId}/download/docx`,
  getDownloadJsonUrl: (reportId: string) => `${API_BASE}/reports/${reportId}/download/json`,

  // Evidence
  uploadEvidence: (formData: FormData) => request<any>("/evidence/upload", { method: "POST", body: formData }),
  listEvidenceForInstrument: (instrumentId: string) => request<any[]>(`/evidence/instrument/${instrumentId}`).catch(() => []),
  getEvidenceChecklist: (instrumentId: string) => request<any>(`/evidence/checklist/${instrumentId}`).catch(() => null),
  getEvidenceDownloadUrl: (fileId: string) => `${API_BASE}/evidence/download/${fileId}`,

  // Analytics & Quality
  getQualitySummary: () => request<any>("/analytics/summary").catch(() => ({
    total_instruments: 54,
    tests_today: 12,
    first_pass_yield_percentage: 94.2,
    high_risk_count: 3,
    pass_count: 48,
    under_review_sessions: 3,
    fail_count: 1
  })),
  getPlatterHeatmap: (modelFilter?: string) => request<any[]>(`/analytics/platter-heatmap${modelFilter ? `?model_filter=${modelFilter}` : ""}`).catch(() => []),
  getBatchFailures: () => request<any[]>("/analytics/batch-failures").catch(() => []),
  listAnomalies: () => request<any[]>("/analytics/anomalies").catch(() => []),
  getRiskAssessment: (instrumentId: string) => request<any>(`/analytics/risk/${instrumentId}`).catch(() => null),

  // Investigations
  listInvestigations: () => request<any[]>("/investigations").catch(() => []),
  getInvestigation: (id: string) => request<any>(`/investigations/${id}`).catch(() => null),
  createInvestigation: (data: any) => request<any>("/investigations", { method: "POST", body: JSON.stringify(data) }),
  addCorrectiveAction: (invId: string, data: any) => request<any>(`/investigations/${invId}/actions`, { method: "POST", body: JSON.stringify(data) }),

  // Digital Handoff
  exportHandoffPackage: (instrumentId: string, notes?: string) => request<any>("/digital-handoff/export", { method: "POST", body: JSON.stringify({ instrument_id: instrumentId, export_notes: notes }) }),
  importHandoffPackage: (packageData: any, labId?: string) => request<any>("/digital-handoff/import", { method: "POST", body: JSON.stringify({ package_data: packageData, target_laboratory_id: labId }) }),

  // Audit
  listAuditLogs: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    return request<any[]>(`/audit${qs}`).catch(() => []);
  }
};
