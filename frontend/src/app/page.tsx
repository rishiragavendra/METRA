"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Scale,
  FlaskConical,
  FileCheck,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Layers,
  Calculator,
  Activity,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Factory,
  ActivitySquare,
  Clock,
  ArrowUpRight,
  Sparkles,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { QualitySummary, Anomaly } from "@/types";
import { formatDateTime } from "@/lib/utils";

export default function ExecutiveOverviewPage() {
  const [summary, setSummary] = useState<QualitySummary | null>(null);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);

    async function loadData() {
      try {
        const [sumData, anomData, logData] = await Promise.all([
          api.getQualitySummary(),
          api.listAnomalies(),
          api.listAuditLogs(),
        ]);
        setSummary(sumData);
        setAnomalies(anomData);
        setAuditLogs(logData.slice(0, 4));
      } catch (err) {
        console.error("Failed to load dashboard overview data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-4 max-w-screen-xl mx-auto">
      {/* ── 1. Hero Command Strip (Rich Navy #18283D with Blueprint Grid) ─── */}
      <div className="panel-navy bg-grid-navy p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm relative overflow-hidden bg-[#18283D] border-[#223650]">
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="w-10 h-10 rounded-lg bg-[#223650] border border-[#2563EB]/40 flex items-center justify-center text-[#60A5FA] shrink-0 shadow-sm">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-bold text-sm text-white uppercase tracking-wider">
                Metrology Operations Executive Command
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-[#0F9F95] bg-[#0F9F95]/20 border border-[#0F9F95]/40 px-2 py-0.5 rounded font-bold">
                <span className="w-2 h-2 rounded-full bg-[#0F9F95] pulse-dot-teal" />
                OIML R 76 LOCKED
              </span>
            </div>
            <div className="text-xs text-slate-300 mt-0.5 flex items-center gap-2 font-mono text-[11px]">
              <span>National Non-Automatic Weighing Instruments Legal Metrology Network</span>
              <span className="text-slate-500">•</span>
              <span className="text-[#60A5FA] font-bold">LIVE: {currentTime || "SYNCING"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative z-10">
          <Link
            href="/operations"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-all hover:scale-[1.02]"
          >
            <ActivitySquare className="w-3.5 h-3.5" />
            <span>Operations Workspace</span>
          </Link>
          <Link
            href="/edge-cases"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#223650] hover:bg-[#2C3E5B] text-[#C4B5FD] border border-[#7657C7]/40 text-xs font-semibold rounded-md transition-all hover:scale-[1.02]"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#7657C7]" />
            <span>Assurance Map (18)</span>
          </Link>
        </div>
      </div>

      {/* ── 2. Integrated Visual Operations KPI Row ──────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1: Active Instruments */}
        <div className="panel-card panel-card-hover p-4 flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between text-[#52647A] text-xs">
            <span className="font-bold text-[11px] uppercase tracking-wider">Active Instruments</span>
            <Scale className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-bold font-mono text-[#172235]">
              {summary?.total_instruments || 54}
            </div>
            <svg className="w-20 h-6 text-[#2563EB]" viewBox="0 0 80 24" fill="none">
              <path d="M 0 18 Q 15 16, 25 12 T 50 14 T 80 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-[10.5px] text-[#52647A] mt-2 border-t border-[#EDF2F7] pt-1.5 flex justify-between">
            <span>3 Manufacturers</span>
            <span className="text-[#159A72] font-semibold font-mono">+4 this week</span>
          </div>
        </div>

        {/* Metric 2: Evaluated Today */}
        <div className="panel-card panel-card-hover p-4 flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between text-[#52647A] text-xs">
            <span className="font-bold text-[11px] uppercase tracking-wider">Evaluated Today</span>
            <FlaskConical className="w-4 h-4 text-[#159A72]" />
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-bold font-mono text-[#159A72]">
              {summary?.tests_today || 12}
            </div>
            <svg className="w-20 h-6 text-[#159A72]" viewBox="0 0 80 24" fill="none">
              <path d="M 0 16 Q 20 16, 35 10 T 60 12 T 80 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-[10.5px] text-[#52647A] mt-2 border-t border-[#EDF2F7] pt-1.5">
            5 Test categories verified
          </div>
        </div>

        {/* Metric 3: First-Pass Yield */}
        <div className="panel-card panel-card-hover p-4 flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between text-[#52647A] text-xs">
            <span className="font-bold text-[11px] uppercase tracking-wider">First-Pass Yield</span>
            <TrendingUp className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="text-3xl font-bold font-mono text-[#172235]">
              {summary?.first_pass_yield_percentage || "94.2"}%
            </div>
            <div className="w-8 h-8">
              <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#EDF2F7" strokeWidth="4" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#2563EB" strokeWidth="4" strokeDasharray="88 100" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div className="text-[10.5px] text-[#52647A] mt-2 border-t border-[#EDF2F7] pt-1.5">
            Benchmark: &gt;90.0% target
          </div>
        </div>

        {/* Metric 4: Active Risk Alerts */}
        <div className="panel-card panel-card-hover p-4 flex flex-col justify-between bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between text-[#52647A] text-xs">
            <span className="font-bold text-[11px] uppercase tracking-wider">Active Risk Alerts</span>
            <AlertTriangle className="w-4 h-4 text-[#D89018]" />
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-bold font-mono text-[#D89018]">
              {summary?.high_risk_count || 3}
            </div>
            <span className="text-[10px] font-mono font-bold badge-flagged px-2 py-0.5 rounded">
              LC-BATCH-17
            </span>
          </div>
          <div className="text-[10.5px] text-[#D89018] font-medium mt-2 border-t border-[#EDF2F7] pt-1.5">
            Station 3 Torque Variance
          </div>
        </div>
      </div>

      {/* ── 3. HERO VISUAL: End-to-End Assurance Flow ────────────────── */}
      <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#2563EB]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#172235]">
              End-to-End Metrology Assurance Pipeline
            </span>
          </div>
          <span className="text-[10.5px] font-mono text-[#52647A]">Click stage to open module</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {/* Stage 1: Passport */}
          <Link
            href="/instruments"
            className="p-3.5 rounded-lg bg-[#F6F8FA] border border-[#CAD5E2] hover:border-[#2563EB] hover:bg-[#EBF2FF] transition-all group flex flex-col justify-between shadow-subtle hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#52647A] group-hover:text-[#2563EB]">1. PASSPORT</span>
              <Scale className="w-4 h-4 text-[#52647A] group-hover:text-[#2563EB]" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold font-mono text-[#172235] group-hover:text-[#2563EB]">
                {summary?.total_instruments || 54}
              </div>
              <div className="text-[10px] text-[#52647A]">Registered Passports</div>
            </div>
          </Link>

          {/* Stage 2: Factory Pre-Test */}
          <Link
            href="/factory-tests"
            className="p-3.5 rounded-lg bg-[#F6F8FA] border border-[#CAD5E2] hover:border-[#0F9F95] hover:bg-[#E6F7F6] transition-all group flex flex-col justify-between shadow-subtle hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#52647A] group-hover:text-[#0F9F95]">2. FACTORY</span>
              <Factory className="w-4 h-4 text-[#52647A] group-hover:text-[#0F9F95]" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold font-mono text-[#172235] group-hover:text-[#0F9F95]">48</div>
              <div className="text-[10px] text-[#52647A]">Screened Units</div>
            </div>
          </Link>

          {/* Stage 3: Lab Evaluation */}
          <Link
            href="/lab-tests"
            className="p-3.5 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] hover:border-[#2563EB] transition-all group flex flex-col justify-between shadow-subtle hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#2563EB]">3. LAB EVAL</span>
              <FlaskConical className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold font-mono text-[#2563EB]">11</div>
              <div className="text-[10px] text-[#2563EB]">Active Sessions</div>
            </div>
          </Link>

          {/* Stage 4: Quality Intel */}
          <Link
            href="/quality-intelligence"
            className="p-3.5 rounded-lg bg-[#F6F8FA] border border-[#CAD5E2] hover:border-[#D89018] hover:bg-[#FEF7EB] transition-all group flex flex-col justify-between shadow-subtle hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#52647A] group-hover:text-[#D89018]">4. QUALITY INTEL</span>
              <TrendingUp className="w-4 h-4 text-[#52647A] group-hover:text-[#D89018]" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold font-mono text-[#172235] group-hover:text-[#D89018]">3</div>
              <div className="text-[10px] text-[#52647A]">Tracked Anomalies</div>
            </div>
          </Link>

          {/* Stage 5: Sealed Report */}
          <Link
            href="/reports"
            className="p-3.5 rounded-lg bg-[#F6F8FA] border border-[#CAD5E2] hover:border-[#7657C7] hover:bg-[#F3EEFE] transition-all group flex flex-col justify-between shadow-subtle hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#52647A] group-hover:text-[#7657C7]">5. RELEASED</span>
              <FileCheck className="w-4 h-4 text-[#52647A] group-hover:text-[#7657C7]" />
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold font-mono text-[#172235] group-hover:text-[#7657C7]">2</div>
              <div className="text-[10px] text-[#52647A]">Sealed Certificates</div>
            </div>
          </Link>
        </div>
      </div>

      {/* ── 4. Main Two-Column Analytics & Attention Center Grid ──────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Testing & Verification Trend Chart */}
        <div className="panel-card p-5 flex flex-col justify-between space-y-4 bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
            <div>
              <div className="font-bold text-xs text-[#172235] uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#2563EB]" />
                Testing &amp; Compliance Activity Breakdown
              </div>
              <div className="text-[11px] text-[#52647A] mt-0.5">Tests executed vs OIML R 76 Compliance decisions</div>
            </div>
            <span className="badge-blue px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">
              30-Day Window
            </span>
          </div>

          {/* Graphical Sparkline Bar Distribution */}
          <div className="space-y-3.5 py-1">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#52647A]">First-Pass Conforming (Pass)</span>
                <span className="font-bold text-[#159A72]">48 Tests (92.3%)</span>
              </div>
              <div className="w-full h-3 bg-[#EDF2F7] rounded-full overflow-hidden flex border border-[#CAD5E2]">
                <div className="w-[92.3%] bg-[#159A72]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#52647A]">Review &amp; Discrepancy Queue</span>
                <span className="font-bold text-[#D89018]">3 Tests (5.8%)</span>
              </div>
              <div className="w-full h-3 bg-[#EDF2F7] rounded-full overflow-hidden flex border border-[#CAD5E2]">
                <div className="w-[5.8%] bg-[#D89018]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#52647A]">Rejected / Non-Conforming (Fail)</span>
                <span className="font-bold text-[#C94B4B]">1 Test (1.9%)</span>
              </div>
              <div className="w-full h-3 bg-[#EDF2F7] rounded-full overflow-hidden flex border border-[#CAD5E2]">
                <div className="w-[1.9%] bg-[#C94B4B]" />
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-md text-[11.5px] text-[#52647A] flex items-center justify-between">
            <span>Overall Verification Integrity: <b className="text-[#0F9F95]">100% Cryptographically Bound</b></span>
            <Link href="/quality-intelligence" className="font-semibold text-[#2563EB] hover:underline flex items-center gap-0.5">
              Analytics Hub <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Attention Center (Risk Anomaly Highlight) */}
        <div className="panel-card p-5 flex flex-col justify-between space-y-4 bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
            <div>
              <div className="font-bold text-xs text-[#172235] uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#D89018]" />
                Metrological Attention Center
              </div>
              <div className="text-[11px] text-[#52647A] mt-0.5">Live anomalies requiring engineer action</div>
            </div>
            <span className="badge-flagged px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">
              {anomalies.length} Active
            </span>
          </div>

          {/* Highlight Single Active Risk */}
          <div className="p-4 bg-[#FEF7EB] border border-[#FCD34D] rounded-lg space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#92400E] text-xs">
                AWS-500 · Repeatability Variance
              </span>
              <span className="font-mono text-[10px] font-bold text-[#D89018] bg-white px-2 py-0.5 rounded border border-[#FCD34D]">
                WARNING
              </span>
            </div>
            <p className="text-[11.5px] text-[#78350F] leading-relaxed">
              Elevated spread on corner 4 trimming resistor during factory testing. Correlated with Load-cell batch LC-BATCH-17 and Station 3 assembly torque calibration.
            </p>
            <div className="flex items-center justify-between pt-1.5 border-t border-[#FCD34D]/60 text-[11px]">
              <span className="text-[#92400E]">Impact: <b className="font-mono">7 Units in Batch</b></span>
              <Link
                href="/risk-investigations"
                className="px-3 py-1.5 bg-[#D89018] hover:bg-[#B45309] text-white font-bold rounded text-[11px] transition-all inline-flex items-center gap-1 shadow-sm hover:scale-[1.02]"
              >
                Investigate RCA (5-Why) →
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11.5px] text-[#52647A] pt-1">
            <span>2 minor warnings under automated observation</span>
            <Link href="/edge-cases" className="font-semibold text-[#2563EB] hover:underline flex items-center gap-0.5">
              Assurance Map <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── 5. Recent Events Timeline ─────────────────────────────────── */}
      <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2563EB]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#172235]">
              Recent Metrological Lifecycle Events
            </span>
          </div>
          <Link href="/audit-trail" className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1">
            Full Audit Ledger →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {auditLogs.map((log, idx) => (
            <div key={log.id || idx} className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-md text-xs space-y-1.5 hover:border-[#93C5FD] transition-colors shadow-subtle">
              <div className="flex items-center justify-between">
                <span className="badge-blue px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  {log.action}
                </span>
                <span className="font-mono text-[9.5px] text-[#8491A3]">
                  {formatDateTime(log.timestamp).split(",")[1] || "Today"}
                </span>
              </div>
              <div className="font-bold text-[#172235] text-[11.5px] truncate">
                {log.resource_type}
              </div>
              <div className="text-[10px] text-[#52647A] font-mono truncate">
                By: {log.user_email || "System"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
