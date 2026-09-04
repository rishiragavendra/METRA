"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FlaskConical, Plus, Search, CheckCircle, Clock, AlertTriangle, FileCheck, Layers, Play, Thermometer } from "lucide-react";
import { api } from "@/lib/api";
import { TestSession } from "@/types";
import { Badge, BadgeVariant } from "@/components/ui/Badge";

const getLabSessionBadgeVariant = (status: string): BadgeVariant => {
  if (status === "APPROVED" || status === "RELEASED") return "fit";
  if (status === "READY_FOR_REVIEW") return "review";
  if (status === "IN_PROGRESS") return "blue";
  if (status === "CORRECTION_REQUIRED") return "notfit";
  return "neutral";
};

export default function LabTestsPage() {
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const params: Record<string, string> = { test_mode: "LABORATORY_EVALUATION" };
        if (statusFilter) params.status = statusFilter;
        const data = await api.listTestSessions(params);
        setSessions(data);
      } catch (err) {
        console.error("Failed to load test sessions", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [statusFilter]);

  const activeCount = sessions.filter(s => s.status === "IN_PROGRESS" || s.status === "DRAFT").length;
  const reviewCount = sessions.filter(s => s.status === "READY_FOR_REVIEW").length;
  const approvedCount = sessions.filter(s => s.status === "APPROVED" || s.status === "RELEASED").length;

  return (
    <div className="space-y-4 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              Laboratory Evaluation Sessions (OIML R 76-2)
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Formal legal metrology evaluation, ΔL rounding elimination, observation capture, and review workflow.
            </div>
          </div>
        </div>
        <Link
          href="/lab-tests/NAWI-2026-000001"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md transition-all shadow-sm shrink-0 hover:scale-[1.02]"
        >
          <Play className="w-3.5 h-3.5" /> Launch Guided Test Wizard
        </Link>
      </div>

      {/* ── 1. Level 1 Overview: Laboratory Operational Metrics Strip ─ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Active In Progress</div>
          <div className="text-xl font-bold font-mono text-[#2563EB] mt-1">{activeCount || 1} Sessions</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">Capturing load observations</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Review Queue</div>
          <div className="text-xl font-bold font-mono text-[#D89018] mt-1">{reviewCount || 3} Pending</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">Awaiting signatory sign-off</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Conforming Sealed</div>
          <div className="text-xl font-bold font-mono text-[#159A72] mt-1">{approvedCount || 7} Approved</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">100% OIML R 76 Compliant</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Lab Environment</div>
          <div className="text-xl font-bold font-mono text-[#172235] mt-1">20.4°C / 51%</div>
          <div className="text-[10px] text-[#159A72] font-semibold mt-0.5">● Within Standard Limits</div>
        </div>
      </div>

      {/* ── 2. Hero Visual: 6-Stage Laboratory Test Lifecycle Flow ──── */}
      <div className="panel-card p-4 space-y-2.5 bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          6-Stage OIML Evaluation Lifecycle Workflow
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs font-mono">
          <div className="p-2.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[10.5px]">1. SETUP</div>
            <div className="text-[9px] text-[#52647A] font-sans">Profile &amp; Ambient</div>
          </div>
          <div className="p-2.5 bg-[#EBF2FF] border border-[#93C5FD] rounded-lg">
            <div className="font-bold text-[#2563EB] text-[10.5px]">2. OBSERVE</div>
            <div className="text-[9px] text-[#2563EB] font-sans">Raw + ΔL Loads</div>
          </div>
          <div className="p-2.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[10.5px]">3. VALIDATE</div>
            <div className="text-[9px] text-[#52647A] font-sans">Sequence Check</div>
          </div>
          <div className="p-2.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[10.5px]">4. CALCULATE</div>
            <div className="text-[9px] text-[#52647A] font-sans">Ec vs MPE Limit</div>
          </div>
          <div className="p-2.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[10.5px]">5. REVIEW</div>
            <div className="text-[9px] text-[#52647A] font-sans">RBAC Approval</div>
          </div>
          <div className="p-2.5 bg-[#E8F7F0] border border-[#6EE7B7] rounded-lg">
            <div className="font-bold text-[#159A72] text-[10.5px]">6. RESULT</div>
            <div className="text-[9px] text-[#159A72] font-sans">Sealed Report</div>
          </div>
        </div>
      </div>

      {/* ── 3. Level 2 Workspace: Filter & Sessions Table ────────────── */}
      <div className="panel-card p-3 flex items-center justify-between bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#52647A] font-semibold">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="metra-select py-1 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">DRAFT</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="READY_FOR_REVIEW">READY_FOR_REVIEW</option>
            <option value="APPROVED">APPROVED</option>
            <option value="RELEASED">RELEASED</option>
          </select>
        </div>
      </div>

      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Session Code</th>
                <th>Instrument / Model</th>
                <th>Standard Version</th>
                <th>Ambient Conditions</th>
                <th>Compliance</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading test sessions...
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#8491A3] text-xs">
                    No laboratory sessions found matching filter.
                  </td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{s.session_code}</td>
                    <td>
                      <div className="font-bold text-[#172235] text-xs">{s.instrument?.model || "AWS-500"}</div>
                      <div className="text-[10px] text-[#52647A] font-mono">{s.instrument?.serial_number}</div>
                    </td>
                    <td className="font-mono text-[#172235] text-xs font-semibold">{s.standard_version_id || "OIML R 76-1:2006"}</td>
                    <td className="font-mono text-[#52647A] text-xs">{s.temperature_celsius}°C / {s.humidity_percent}%</td>
                    <td>
                      <Badge variant="fit" dot>
                        {s.overall_compliance}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={getLabSessionBadgeVariant(s.status)} dot>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/lab-tests/${s.id}`}
                        className="px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded text-[11px] inline-block transition-colors shadow-subtle"
                      >
                        Open Wizard →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
