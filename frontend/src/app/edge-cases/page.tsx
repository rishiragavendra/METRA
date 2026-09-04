"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  X,
  Search,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  GitBranch,
  Database,
  ClipboardCheck,
  Scale,
  Shield,
  Zap,
  Activity,
  Lock,
  Unlock,
  Eye,
  FileWarning,
  Users,
  Cpu,
  WifiOff,
  KeyRound,
  Filter,
  Sparkles,
} from "lucide-react";

type Category = "Data" | "Procedure" | "Integrity" | "Operational" | "Resilience";
type ResponseState =
  | "BLOCKED"
  | "FLAGGED"
  | "REVIEW REQUIRED"
  | "MISMATCH"
  | "FIT"
  | "NOT FIT"
  | "RECOVERABLE";

interface EdgeCase {
  id: number;
  title: string;
  category: Category;
  response: ResponseState;
  stage: string;
  shortDesc: string;
  whyMatters: string;
  example: { label: string; value: string }[];
  detection: string;
  metraResponse: string;
  relatedModule: string;
  relatedRoute: string;
  icon: any;
}

const RESPONSE_CONFIG: Record<ResponseState, { label: string; cssClass: string; dot: string }> = {
  BLOCKED: { label: "BLOCKED", cssClass: "badge-blocked", dot: "bg-[#C94B4B]" },
  FLAGGED: { label: "FLAGGED", cssClass: "badge-flagged", dot: "bg-[#D89018]" },
  "REVIEW REQUIRED": { label: "REVIEW REQUIRED", cssClass: "badge-review", dot: "bg-[#D89018]" },
  MISMATCH: { label: "MISMATCH", cssClass: "badge-mismatch", dot: "bg-[#7657C7]" },
  FIT: { label: "FIT", cssClass: "badge-fit", dot: "bg-[#159A72]" },
  "NOT FIT": { label: "NOT FIT", cssClass: "badge-notfit", dot: "bg-[#C94B4B]" },
  RECOVERABLE: { label: "RECOVERABLE", cssClass: "badge-blue", dot: "bg-[#2563EB]" },
};

const CATEGORY_STYLE: Record<Category, string> = {
  Data: "bg-[#EBF2FF] text-[#2563EB] border border-[#93C5FD]",
  Procedure: "bg-[#E6F7F6] text-[#0F9F95] border border-[#99E2DC]",
  Integrity: "bg-[#F3EEFE] text-[#7657C7] border border-[#C4B5FD]",
  Operational: "bg-[#FEF7EB] text-[#D89018] border border-[#FCD34D]",
  Resilience: "bg-[#EDF2F7] text-[#52647A] border border-[#CAD5E2]",
};

const EDGE_CASES: EdgeCase[] = [
  {
    id: 1,
    title: "Missing Test Observation",
    category: "Data",
    response: "BLOCKED",
    stage: "Data Validation",
    shortDesc: "A required observation is absent from the test record.",
    whyMatters: "OIML R 76 requires complete observations across all mandatory test points. Missing load points render the evaluation structurally incomplete.",
    example: [
      { label: "Required", value: "5 load points (Min, ¼Max, ½Max, ¾Max, Max)" },
      { label: "Entered", value: "4 observations — ½Max missing" },
    ],
    detection: "Validates observation count and load coverage against the mandatory test definition before calculation.",
    metraResponse: "Calculation is blocked. The missing load specification is highlighted in red.",
    relatedModule: "Laboratory Testing",
    relatedRoute: "/lab-tests",
    icon: Database,
  },
  {
    id: 2,
    title: "Invalid Numerical Value",
    category: "Data",
    response: "BLOCKED",
    stage: "Data Validation",
    shortDesc: "An entered value falls outside physically plausible bounds.",
    whyMatters: "A typo (e.g. 5000 kg instead of 500 kg) silently corrupts compliance decisions if not blocked at entry.",
    example: [
      { label: "Expected range", value: "0 – 500 kg (Max capacity)" },
      { label: "Entered", value: "5000 kg (10× capacity)" },
    ],
    detection: "Real-time range check against Max capacity + 9e upper threshold and non-negative physical bounds.",
    metraResponse: "Value rejected immediately with acceptable range banner. Save disabled.",
    relatedModule: "Laboratory Testing",
    relatedRoute: "/lab-tests",
    icon: AlertTriangle,
  },
  {
    id: 3,
    title: "Wrong Unit",
    category: "Data",
    response: "BLOCKED",
    stage: "Data Validation",
    shortDesc: "Measurement unit does not match configured instrument unit.",
    whyMatters: "A 1000× scale error (grams vs kilograms) corrupts all piecewise MPE calculations.",
    example: [
      { label: "Expected", value: "25 kg" },
      { label: "Entered", value: "25 g" },
    ],
    detection: "Unit validation enforces unit consistency between test definition and observation entry.",
    metraResponse: "Entry is blocked with explicit unit mismatch notice.",
    relatedModule: "Calculation Sandbox",
    relatedRoute: "/rules/sandbox",
    icon: Scale,
  },
  {
    id: 4,
    title: "Duplicate Serial Number",
    category: "Data",
    response: "FLAGGED",
    stage: "Data Validation",
    shortDesc: "Serial number conflicts with an existing instrument record.",
    whyMatters: "Breaks the immutable chain of metrological traceability across test history.",
    example: [
      { label: "Existing", value: "Serial AWS500-0042 → NAWI-2026-000003" },
      { label: "New Entry", value: "Serial AWS500-0042 → attempted duplication" },
    ],
    detection: "Uniqueness constraint enforced on serial numbers within active database partition.",
    metraResponse: "Warning raised. Existing passport linked for reviewer disambiguation.",
    relatedModule: "Instruments",
    relatedRoute: "/instruments",
    icon: GitBranch,
  },
  {
    id: 5,
    title: "Insufficient Variant Sample Coverage",
    category: "Procedure",
    response: "BLOCKED",
    stage: "Procedure Validation",
    shortDesc: "Not enough variants tested to cover the declared type.",
    whyMatters: "OIML R 76-2 requires representative testing across all family configurations.",
    example: [
      { label: "Declared type", value: "AWS-500: 3 variants (100kg, 300kg, 500kg)" },
      { label: "Tested", value: "500kg variant only" },
    ],
    detection: "Coverage matrix verifies all declared model capacities are represented.",
    metraResponse: "Session submission blocked. Missing variants listed.",
    relatedModule: "Laboratory Testing",
    relatedRoute: "/lab-tests",
    icon: ClipboardCheck,
  },
  {
    id: 6,
    title: "Incomplete Temperature Sequence",
    category: "Procedure",
    response: "BLOCKED",
    stage: "Procedure Validation",
    shortDesc: "Thermal evaluation sequence missing required steps.",
    whyMatters: "Environmental stability must be proven across −10°C to +40°C range.",
    example: [
      { label: "Required", value: "−10°C, +20°C, +40°C" },
      { label: "Completed", value: "+20°C only" },
    ],
    detection: "Temperature sequence validation ensures all thermal steps are completed.",
    metraResponse: "Calculation locked until full thermal sequence is recorded.",
    relatedModule: "Laboratory Testing",
    relatedRoute: "/lab-tests",
    icon: Activity,
  },
  {
    id: 7,
    title: "Interference Test Substituted by Document",
    category: "Procedure",
    response: "FLAGGED",
    stage: "Procedure Validation",
    shortDesc: "Mandatory physical test replaced by declaration letter.",
    whyMatters: "Physical tests cannot be substituted without specific standard authorization.",
    example: [
      { label: "Required", value: "EMC immunity test per Clause 3.5" },
      { label: "Provided", value: "Manufacturer declaration letter" },
    ],
    detection: "Checklist flags when documentary evidence replaces physical test observations.",
    metraResponse: "Session flagged for signatory authorization of document substitution.",
    relatedModule: "Evidence Vault",
    relatedRoute: "/evidence",
    icon: FileWarning,
  },
  {
    id: 8,
    title: "Missing Required Evidence",
    category: "Integrity",
    response: "BLOCKED",
    stage: "Digital Test Record",
    shortDesc: "Mandatory evidence item missing from vault.",
    whyMatters: "Official reports cannot be released without reference certificates.",
    example: [
      { label: "Required", value: "Reference weight calibration certificate" },
      { label: "Status", value: "Unresolved in Evidence Vault" },
    ],
    detection: "Checklist gate checks SHA-256 vault files before PDF sealing.",
    metraResponse: "Report release disabled until all mandatory items are uploaded.",
    relatedModule: "Evidence Vault",
    relatedRoute: "/evidence",
    icon: Lock,
  },
  {
    id: 9,
    title: "Rule Version Changes After Test",
    category: "Integrity",
    response: "FLAGGED",
    stage: "Digital Test Record",
    shortDesc: "OIML rules updated after session completion.",
    whyMatters: "Released reports must remain locked to their authoritative rule set.",
    example: [
      { label: "Tested under", value: "R76-v1.0.0 (2024-03-01)" },
      { label: "Current rules", value: "R76-v1.1.0 (2025-01-15)" },
    ],
    detection: "Version tag binding locks completed records to their original rule set.",
    metraResponse: "Original evaluation preserved with immutable version lock.",
    relatedModule: "Standards & Rules",
    relatedRoute: "/rules",
    icon: GitBranch,
  },
  {
    id: 10,
    title: "Modification of Finalized Observation",
    category: "Integrity",
    response: "BLOCKED",
    stage: "Record Integrity",
    shortDesc: "Attempt to mutate an observation in submitted session.",
    whyMatters: "Immutability is essential for regulatory legal credibility.",
    example: [
      { label: "Session state", value: "SUBMITTED FOR REVIEW" },
      { label: "Attempted", value: "Edit observation #3" },
    ],
    detection: "API rejects observation mutation after session transitions past DRAFT.",
    metraResponse: "Edit rejected. Reviewer must reject session to DRAFT to allow changes.",
    relatedModule: "Audit Trail",
    relatedRoute: "/audit-trail",
    icon: Lock,
  },
  {
    id: 11,
    title: "Replay Mismatch Discrepancy",
    category: "Integrity",
    response: "MISMATCH",
    stage: "Replay",
    shortDesc: "Recalculation on original record produces different result.",
    whyMatters: "Indicates tampering, calculation corruption, or altered observations.",
    example: [
      { label: "Original result", value: "PASS (Ec = +0.042 kg, MPE = ±0.05)" },
      { label: "Replay result", value: "FAIL (Ec = +0.063 kg, MPE = ±0.05)" },
    ],
    detection: "Deterministic replay engine re-evaluates all formulas against raw values.",
    metraResponse: "Record tagged MISMATCH, placed in REVIEW REQUIRED, and auto-RCA generated.",
    relatedModule: "Risk & Investigations",
    relatedRoute: "/risk-investigations",
    icon: RefreshCw,
  },
  {
    id: 12,
    title: "Concurrent Record Modification",
    category: "Integrity",
    response: "FLAGGED",
    stage: "Record Integrity",
    shortDesc: "Multiple users attempt to edit the same record concurrently.",
    whyMatters: "Prevents silent data loss and overwrites in metrological data.",
    example: [
      { label: "User A", value: "Editing observation set at 14:32:05" },
      { label: "User B", value: "Saves record at 14:32:47" },
    ],
    detection: "Optimistic concurrency versioning compares record revision tags on save.",
    metraResponse: "Second save rejected with conflict diff and audit log entry.",
    relatedModule: "Audit Trail",
    relatedRoute: "/audit-trail",
    icon: Users,
  },
  {
    id: 13,
    title: "Instrument Firmware Version Changed",
    category: "Integrity",
    response: "FLAGGED",
    stage: "Metrological Profile",
    shortDesc: "Firmware version changed since last OIML evaluation.",
    whyMatters: "Firmware changes can affect rounding, zero-tracking, or scale filters.",
    example: [
      { label: "Evaluated with", value: "FW v3.2.1 — OIML PASS" },
      { label: "Current FW", value: "FW v3.4.0 (updated)" },
    ],
    detection: "Passport firmware version compared with last approved test session.",
    metraResponse: "Flag raised on instrument passport requiring re-evaluation check.",
    relatedModule: "Instruments",
    relatedRoute: "/instruments",
    icon: Cpu,
  },
  {
    id: 14,
    title: "Missing or Expired Calibration",
    category: "Operational",
    response: "REVIEW REQUIRED",
    stage: "Metrological Firewall",
    shortDesc: "Instrument lacks valid current calibration record.",
    whyMatters: "Uncalibrated instruments cannot be cleared for regulated processes.",
    example: [
      { label: "Last Calibration", value: "2022-03-15 (expired)" },
      { label: "Status", value: "EXPIRED" },
    ],
    detection: "Firewall checks calibration expiry date against operational requirements.",
    metraResponse: "Fitness outcome set to REVIEW REQUIRED until recalibration is certified.",
    relatedModule: "Evidence Vault",
    relatedRoute: "/evidence",
    icon: KeyRound,
  },
  {
    id: 15,
    title: "Ambiguous Process Requirement",
    category: "Operational",
    response: "REVIEW REQUIRED",
    stage: "Metrological Firewall",
    shortDesc: "Intended use specification is incomplete or contradictory.",
    whyMatters: "Prevents erroneous clearance of instruments for unspecified processes.",
    example: [
      { label: "Process declared", value: "\"Retail Trade\" — no load range" },
      { label: "Problem", value: "Cannot determine if Class III accuracy is valid" },
    ],
    detection: "Process requirement validator detects missing accuracy parameters.",
    metraResponse: "Issues REVIEW REQUIRED rather than making assumptions.",
    relatedModule: "Risk & Investigations",
    relatedRoute: "/risk-investigations",
    icon: Eye,
  },
  {
    id: 16,
    title: "Passes OIML but NOT FIT for Use",
    category: "Operational",
    response: "NOT FIT",
    stage: "Metrological Firewall",
    shortDesc: "Instrument passes OIML R 76 but is unsuitable for process.",
    whyMatters: "OIML compliance (PASS) is not equal to operational fitness (FIT).",
    example: [
      { label: "OIML Result", value: "PASS — Class III, Max 500 kg, e = 0.1 kg" },
      { label: "Intended Use", value: "Precious Metals (Requires Class II, e ≤ 0.01 g)" },
      { label: "Fitness Result", value: "NOT FIT (Outside required accuracy envelope)" },
    ],
    detection: "Firewall evaluates accuracy class, scale interval, and capacity against process profile.",
    metraResponse: "Issues NOT FIT while preserving OIML PASS record.",
    relatedModule: "Risk & Investigations",
    relatedRoute: "/risk-investigations",
    icon: Shield,
  },
  {
    id: 17,
    title: "Digital Signature Service Unavailable",
    category: "Resilience",
    response: "RECOVERABLE",
    stage: "Digital Test Record",
    shortDesc: "Signing service timeout during report release.",
    whyMatters: "Ensures data is never lost during infrastructure interruptions.",
    example: [
      { label: "Situation", value: "Approver signs — service timeout" },
      { label: "Action", value: "Data queued in PENDING_SIGNATURE" },
    ],
    detection: "Release endpoint catches cryptographic timeout gracefully.",
    metraResponse: "Report queued in PENDING_SIGNATURE for auto-retry. Data preserved.",
    relatedModule: "Reports Repository",
    relatedRoute: "/reports",
    icon: KeyRound,
  },
  {
    id: 18,
    title: "System Outage During Live Testing",
    category: "Resilience",
    response: "RECOVERABLE",
    stage: "All Stages",
    shortDesc: "Interruption occurs during active test session.",
    whyMatters: "Technicians do not lose entered observations on network drop.",
    example: [
      { label: "State at outage", value: "4 of 5 load points entered" },
      { label: "Recovery", value: "All 4 observations persisted to database" },
    ],
    detection: "Real-time persistence on each observation record.",
    metraResponse: "Session resumes from last saved observation upon reconnection.",
    relatedModule: "Laboratory Testing",
    relatedRoute: "/lab-tests",
    icon: WifiOff,
  },
];

const PIPELINE_STAGES = [
  { id: "s1", label: "1. PHYSICAL TEST", sub: "Load application & ambient conditions", catches: [] },
  { id: "s2", label: "2. DATA VALIDATION", sub: "Bounds, units, serial identity checks", catches: [1, 2, 3, 4] },
  { id: "s3", label: "3. PROCEDURE VALIDATION", sub: "Sample coverage & thermal sequence", catches: [5, 6, 7] },
  { id: "s4", label: "4. OIML CALCULATION", sub: "Piecewise MPE & ΔL elimination", catches: [] },
  { id: "s5", label: "5. COMPLIANCE (PASS/FAIL)", sub: "Legal metrology evaluation", catches: [] },
  { id: "s6", label: "6. DIGITAL TEST RECORD", sub: "Evidence, version locks, signatures", catches: [8, 9, 17] },
  { id: "s7", label: "7. RECORD INTEGRITY", sub: "Immutability & concurrent edit locks", catches: [10, 12] },
  { id: "s8", label: "8. REPLAY EVALUATION", sub: "Deterministic recalculation check", catches: [11] },
  { id: "s9", label: "9. METROLOGICAL PROFILE", sub: "Firmware & hardware passport state", catches: [13] },
  { id: "s10", label: "10. METROLOGICAL FIREWALL", sub: "Process envelope & operational fitness", catches: [14, 15, 16] },
];

export default function EdgeCasesPage() {
  const [selectedCase, setSelectedCase] = useState<EdgeCase | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<Category | "All">("All");

  const categoryCounts = useMemo(() => {
    return {
      Data: EDGE_CASES.filter((e) => e.category === "Data").length,
      Procedure: EDGE_CASES.filter((e) => e.category === "Procedure").length,
      Integrity: EDGE_CASES.filter((e) => e.category === "Integrity").length,
      Operational: EDGE_CASES.filter((e) => e.category === "Operational").length,
      Resilience: EDGE_CASES.filter((e) => e.category === "Resilience").length,
    };
  }, []);

  return (
    <div className="max-w-screen-xl mx-auto space-y-4">
      {/* ── 1. Hero Header ──────────────────────────────────────────── */}
      <div className="panel-navy bg-grid-navy p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-elevated relative overflow-hidden">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-[#223149] border border-purple-400/40 flex items-center justify-center text-purple-300">
              <ShieldAlert className="w-4 h-4 text-purple-400" />
            </div>
            <span className="font-bold text-sm text-white uppercase tracking-wider">
              Metrological Assurance Intelligence Map
            </span>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">
              18 Failure Modes Intercepted
            </span>
          </div>
          <div className="text-xs text-slate-300">
            Interactive sequential assurance architecture mapping real-time interception and deterministic responses.
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {(["All", "Data", "Procedure", "Integrity", "Operational", "Resilience"] as const).map((cat) => {
            const count = cat === "All" ? 18 : categoryCounts[cat];
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[10.5px] font-mono font-bold transition-all ${
                  active
                    ? "bg-[#2563EB] text-white border border-[#3B82F6] shadow-sm scale-105"
                    : "bg-[#101B2D] text-slate-300 border border-[#223650] hover:text-white hover:bg-[#18283D]"
                }`}
              >
                <span>{cat.toUpperCase()}</span>
                <span className={`px-1.5 py-0.2 rounded text-[9.5px] ${active ? "bg-[#1D4ED8] text-white" : "bg-[#18283D] text-slate-400"}`}>
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 2. Sequential Assurance Flow with Branch Nodes ───────────── */}
      <div className="panel-card p-5 space-y-3.5 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2.5">
          <span className="text-[11.5px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
            Sequential 10-Stage Metrological Assurance Architecture
          </span>
          <span className="text-[11px] text-[#159A72] font-mono font-bold flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#159A72] pulse-dot-emerald" />
            Continuous Interception Firewall Active
          </span>
        </div>

        <div className="bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg p-3.5 overflow-x-auto">
          <div className="space-y-2.5 min-w-[680px]">
            {PIPELINE_STAGES.map((stage) => {
              const edgeList = EDGE_CASES.filter((ec) =>
                stage.catches.includes(ec.id) &&
                (categoryFilter === "All" || ec.category === categoryFilter)
              );

              return (
                <div key={stage.id} className="flex items-center gap-3.5 p-2.5 bg-white rounded-md border border-[#CAD5E2] hover:border-[#93C5FD] transition-all shadow-subtle hover:translate-x-0.5">
                  {/* Stage Label */}
                  <div className="w-52 shrink-0">
                    <div className="font-mono font-bold text-xs text-[#172235]">{stage.label}</div>
                    <div className="text-[10px] text-[#52647A] truncate">{stage.sub}</div>
                  </div>

                  <div className="text-[#8491A3] font-mono text-xs font-bold">→</div>

                  {/* Attached Edge Case Nodes */}
                  <div className="flex-1 flex flex-wrap gap-2 items-center">
                    {edgeList.length === 0 ? (
                      <span className="text-[10px] text-[#8491A3] font-mono italic">
                        {stage.catches.length === 0 ? "Continuous Engine Rule Gate" : "No active filter matches"}
                      </span>
                    ) : (
                      edgeList.map((ec) => {
                        const cfg = RESPONSE_CONFIG[ec.response];
                        return (
                          <button
                            key={ec.id}
                            onClick={() => setSelectedCase(ec)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#F6F8FA] border border-[#CAD5E2] hover:border-[#2563EB] hover:bg-[#EBF2FF] text-left transition-all group shadow-subtle hover:scale-[1.03]"
                          >
                            <span className="font-mono text-[10px] font-bold text-[#52647A] group-hover:text-[#2563EB]">
                              #{String(ec.id).padStart(2, "0")}
                            </span>
                            <span className="text-[10.5px] font-bold text-[#172235] max-w-[140px] truncate">
                              {ec.title}
                            </span>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.2 rounded ${cfg.cssClass}`}>
                              {cfg.label}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── 3. Three Hero Diagnostic Visuals (Before/After Comparisons) ─ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Visual 1: Wrong Unit Diagnostic */}
        <div className="panel-card panel-card-hover overflow-hidden flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="px-4 py-2.5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
            <span className="text-xs font-bold text-[#172235] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#2563EB]" />
              1. Unit Validation
            </span>
            <span className="text-[9.5px] font-mono font-bold badge-blocked px-2 py-0.5 rounded">BLOCKED</span>
          </div>

          <div className="p-4 space-y-2.5 text-xs">
            <div className="bg-[#F6F8FA] p-3 rounded-md border border-[#CAD5E2] space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between text-[#52647A]">
                <span>Expected:</span>
                <span className="font-bold text-[#172235]">25 kg</span>
              </div>
              <div className="flex justify-between text-[#C94B4B] bg-[#FDECEC] p-1.5 rounded border border-[#FCA5A5]">
                <span>Entered:</span>
                <span className="font-bold">25 g (1000× Error)</span>
              </div>
            </div>

            <div className="p-2 bg-[#FDECEC] border border-[#FCA5A5] rounded-md text-center text-[10.5px] font-mono font-bold text-[#C94B4B]">
              EXECUTION_HALTED · MPE_PROTECTED
            </div>
          </div>
        </div>

        {/* Visual 2: Replay Mismatch Diagnostic */}
        <div className="panel-card panel-card-hover overflow-hidden flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="px-4 py-2.5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
            <span className="text-xs font-bold text-[#172033] flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#7657C7]" />
              2. Deterministic Replay
            </span>
            <span className="text-[9.5px] font-mono font-bold badge-mismatch px-2 py-0.5 rounded">MISMATCH</span>
          </div>

          <div className="p-4 space-y-2.5 text-xs">
            <div className="bg-[#F6F8FA] p-3 rounded-md border border-[#CAD5E2] space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between text-[#159A72] bg-[#E8F7F0] p-1.5 rounded border border-[#6EE7B7]">
                <span>Original:</span>
                <span className="font-bold">PASS (+0.042 kg)</span>
              </div>
              <div className="flex justify-between text-[#C94B4B] bg-[#FDECEC] p-1.5 rounded border border-[#FCA5A5]">
                <span>Replay:</span>
                <span className="font-bold">FAIL (+0.063 kg)</span>
              </div>
            </div>

            <div className="p-2 bg-[#F3EEFE] border border-[#C4B5FD] rounded-md text-center text-[10.5px] font-mono font-bold text-[#7657C7]">
              REVIEW_REQUIRED · AUTO_RCA_FILED
            </div>
          </div>
        </div>

        {/* Visual 3: PASS vs FIT Operating Envelope */}
        <div className="panel-card panel-card-hover overflow-hidden flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="px-4 py-2.5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
            <span className="text-xs font-bold text-[#172235] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#D89018]" />
              3. Metrological Firewall
            </span>
            <span className="text-[9.5px] font-mono font-bold badge-notfit px-2 py-0.5 rounded">NOT FIT</span>
          </div>

          <div className="p-4 space-y-2.5 text-xs">
            <div className="bg-[#F6F8FA] p-3 rounded-md border border-[#CAD5E2] space-y-1.5 font-mono text-[10.5px]">
              <div className="flex justify-between text-[#159A72]">
                <span>OIML R 76:</span>
                <span className="font-bold">PASS (Class III, e=0.1kg)</span>
              </div>
              <div className="flex justify-between text-[#D89018]">
                <span>Intended Use:</span>
                <span className="font-bold">Precious Metals (Class II)</span>
              </div>
            </div>

            {/* Operating Range Indicator */}
            <div className="space-y-1">
              <div className="w-full h-2.5 bg-[#EDF2F7] rounded-full overflow-hidden flex border border-[#CAD5E2]">
                <div className="w-2/3 bg-[#2563EB]" />
                <div className="w-1/3 bg-[#C94B4B]" />
              </div>
            </div>

            <div className="p-2 bg-[#FDECEC] border border-[#FCA5A5] rounded-md text-center text-[10.5px] font-mono font-bold text-[#C94B4B]">
              OIML: PASS · OPERATIONAL: NOT FIT
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Level 3 Detail: Diagnostic Drawer ──────────────────────── */}
      {selectedCase && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setSelectedCase(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono font-bold text-[10px] text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                    CASE #{String(selectedCase.id).padStart(2, "0")}
                  </span>
                  <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${CATEGORY_STYLE[selectedCase.category]}`}>
                    {selectedCase.category}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#172235] leading-tight">
                  {selectedCase.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172235] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              <div className="p-3.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center justify-between">
                <span className="text-[#52647A] font-semibold">Enforced Interception State:</span>
                <span className={`font-mono font-bold text-[10.5px] px-2.5 py-0.5 rounded ${RESPONSE_CONFIG[selectedCase.response].cssClass}`}>
                  {selectedCase.response}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Why It Matters</div>
                <p className="text-[#172235] leading-relaxed bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2]">
                  {selectedCase.whyMatters}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Scenario Validation</div>
                <div className="bg-[#EDF2F7] border border-[#CAD5E2] p-3.5 rounded-lg space-y-1.5 font-mono text-[11px]">
                  {selectedCase.example.map((ex, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-[#52647A]">{ex.label}:</span>
                      <span className="font-bold text-[#172235]">{ex.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Deterministic System Response</div>
                <div className="p-3.5 bg-[#EBF2FF] border border-[#93C5FD] rounded-lg text-[#2563EB] font-medium leading-relaxed">
                  {selectedCase.metraResponse}
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href={selectedCase.relatedRoute}
                  onClick={() => setSelectedCase(null)}
                  className="w-full flex items-center justify-between p-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg text-xs transition-all shadow-sm hover:scale-[1.02]"
                >
                  <span>Open {selectedCase.relatedModule}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
