"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ActivitySquare,
  Scale,
  FlaskConical,
  Factory,
  FileCheck,
  Plus,
  Play,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  Clock,
} from "lucide-react";
import { api } from "@/lib/api";
import { Instrument, TestSession } from "@/types";
import { Badge, BadgeVariant } from "@/components/ui/Badge";

const getSessionBadgeVariant = (status: string): BadgeVariant => {
  if (status === "RELEASED") return "fit";
  if (status === "READY_FOR_REVIEW") return "review";
  if (status === "CORRECTION_REQUIRED") return "notfit";
  if (status === "IN_PROGRESS") return "blue";
  return "neutral";
};

export default function OperationsWorkspacePage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [labSessions, setLabSessions] = useState<TestSession[]>([]);
  const [factorySessions, setFactorySessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [instData, labData, factData] = await Promise.all([
          api.listInstruments(),
          api.listTestSessions({ test_mode: "LABORATORY_EVALUATION" }),
          api.listTestSessions({ test_mode: "FACTORY_PRETEST" }),
        ]);
        setInstruments(instData);
        setLabSessions(labData);
        setFactorySessions(factData);
      } catch (err) {
        console.error("Failed to load operations data", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-4 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <ActivitySquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              Metrology Operations Workspace &amp; Active Queue
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Active testing queue, laboratory evaluation sessions, pre-test screening, and review pipeline.
            </div>
          </div>
        </div>

        {/* Quick Operations Shortcuts */}
        <div className="flex items-center gap-2">
          <Link
            href="/lab-tests/NAWI-2026-000001"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-colors"
          >
            <Play className="w-3 h-3" /> Quick Test Wizard
          </Link>
          <Link
            href="/instruments/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#172235] text-xs font-semibold rounded-md border border-[#CAD5E2] transition-colors"
          >
            <Plus className="w-3 h-3" /> Register Instrument
          </Link>
        </div>
      </div>

      {/* ── Active Operational Queue Grid ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Laboratory Evaluation Sessions */}
        <div className="panel-card overflow-hidden flex flex-col justify-between border-[#CAD5E2] bg-white">
          <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#2563EB]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#172235]">
                Laboratory Testing Queue ({labSessions.length})
              </span>
            </div>
            <Link
              href="/lab-tests"
              className="text-[11px] font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              All Lab Sessions →
            </Link>
          </div>

          <div className="p-0">
            {labSessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#8491A3] font-mono">
                No active laboratory evaluations in queue.
              </div>
            ) : (
              <table className="metra-table">
                <thead>
                  <tr>
                    <th>Session Code</th>
                    <th>Standard</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {labSessions.slice(0, 5).map((session) => (
                    <tr key={session.id}>
                      <td className="font-mono font-bold text-[#2563EB]">
                        {session.session_code || session.id.slice(0, 8)}
                      </td>
                      <td className="font-mono text-[#52647A]">OIML R 76-1</td>
                      <td>
                        <Badge
                          variant={getSessionBadgeVariant(session.status)}
                          dot
                        >
                          {session.status}
                        </Badge>
                      </td>
                      <td>
                        <Link
                          href={`/lab-tests/${session.id}`}
                          className="px-2 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] rounded border border-[#CAD5E2] font-semibold text-[10px] inline-flex items-center gap-1"
                        >
                          Evaluate <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Factory Pre-Evaluation Screening Sessions */}
        <div className="panel-card overflow-hidden flex flex-col justify-between border-[#CAD5E2] bg-white">
          <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Factory className="w-4 h-4 text-[#0F9F95]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#172235]">
                Factory Screening Sessions ({factorySessions.length})
              </span>
            </div>
            <Link
              href="/factory-tests"
              className="text-[11px] font-semibold text-[#0F9F95] hover:underline flex items-center gap-1"
            >
              Factory Hub →
            </Link>
          </div>

          <div className="p-0">
            {factorySessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#8491A3] font-mono">
                No active factory pre-evaluations currently recorded.
              </div>
            ) : (
              <table className="metra-table">
                <thead>
                  <tr>
                    <th>Batch / Session</th>
                    <th>Station</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {factorySessions.slice(0, 5).map((session) => (
                    <tr key={session.id}>
                      <td className="font-mono font-bold text-[#D89018]">
                        {session.session_code || "LC-BATCH-17"}
                      </td>
                      <td className="font-mono text-[#52647A]">Station-3</td>
                      <td>
                        <Badge variant="flagged" dot>
                          {session.status}
                        </Badge>
                      </td>
                      <td>
                        <Link
                          href={`/factory-tests`}
                          className="px-2 py-1 bg-[#F6F8FA] hover:bg-[#FEF7EB] text-[#D89018] rounded border border-[#CAD5E2] font-semibold text-[10px] inline-flex items-center gap-1"
                        >
                          View Batch <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ── Active Instruments Registry Snapshot ─────────────────────── */}
      <div className="panel-card overflow-hidden bg-white border-[#CAD5E2]">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#2563EB]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#172235]">
              Real-Time Instrument Telemetry Snapshot ({instruments.length})
            </span>
          </div>
          <Link
            href="/instruments"
            className="text-[11px] font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
          >
            Full Registry →
          </Link>
        </div>

        <table className="metra-table">
          <thead>
            <tr>
              <th>Instrument ID</th>
              <th>Model / Serial</th>
              <th>Accuracy Class</th>
              <th>Max Capacity</th>
              <th>Status</th>
              <th>Passport</th>
            </tr>
          </thead>
          <tbody>
            {instruments.slice(0, 6).map((inst) => (
              <tr key={inst.id}>
                <td className="font-mono font-bold text-[#2563EB]">
                  {inst.instrument_id}
                </td>
                <td>
                  <span className="font-bold text-[#172235]">{inst.model}</span>
                  <span className="text-[#8491A3] font-mono text-[10px] ml-1.5">
                    #{inst.serial_number}
                  </span>
                </td>
                <td className="font-mono text-[#52647A]">{inst.accuracy_class}</td>
                <td className="font-mono text-[#172235]">
                  {inst.max_capacity} {inst.unit} (e = {inst.verification_scale_interval} {inst.unit})
                </td>
                <td>
                  <Badge
                    variant={
                      inst.status === "APPROVED"
                        ? "fit"
                        : inst.status === "HIGH_RISK"
                        ? "flagged"
                        : "blue"
                    }
                    dot
                  >
                    {inst.status}
                  </Badge>
                </td>
                <td>
                  <Link
                    href={`/instruments/${inst.id}`}
                    className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] rounded border border-[#CAD5E2] font-semibold text-[10.5px] inline-flex items-center gap-1"
                  >
                    Open Passport <ArrowRight className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
