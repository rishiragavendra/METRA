"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Factory, Plus, Layers, ArrowRight, ShieldCheck, Cpu, AlertTriangle, CheckCircle2, Play } from "lucide-react";
import { api } from "@/lib/api";
import { TestSession } from "@/types";
import { Badge } from "@/components/ui/Badge";

export default function FactoryTestsPage() {
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listTestSessions({ test_mode: "FACTORY_PRETEST" });
        setSessions(data);
      } catch (err) {
        console.error("Failed to load factory tests", err);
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
          <div className="w-9 h-9 rounded-lg bg-[#E6F7F6] border border-[#99E2DC] flex items-center justify-center text-[#0F9F95]">
            <Factory className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              Factory Quality Pre-Evaluation Workspace
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Manufacturing line quality screening, batch testing, and pre-calibration validation before lab handoff.
            </div>
          </div>
        </div>

        <Link
          href="/instruments/NAWI-2026-000001"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0F9F95] hover:bg-[#0B7C74] text-white text-xs font-semibold rounded-md transition-all shadow-sm shrink-0 hover:scale-[1.02]"
        >
          <Play className="w-3.5 h-3.5" /> Initialize Pre-Test Session
        </Link>
      </div>

      {/* ── 1. Level 1 Overview: Factory Health Strip ────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Active Production Lines</div>
          <div className="text-xl font-bold font-mono text-[#172235] mt-1">2 Lines Active</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">Line-1 &amp; Line-2 Online</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Screened Units</div>
          <div className="text-xl font-bold font-mono text-[#159A72] mt-1">48 Units</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">100% Pre-test coverage</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Monitored Batches</div>
          <div className="text-xl font-bold font-mono text-[#2563EB] mt-1">4 Batches</div>
          <div className="text-[10px] text-[#52647A] mt-0.5">Load cells &amp; mainboards</div>
        </div>

        <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Torque Alert</div>
          <div className="text-xl font-bold font-mono text-[#D89018] mt-1">LC-BATCH-17</div>
          <div className="text-[10px] text-[#92400E] mt-0.5">Station 3 Variance (18.3% Fail)</div>
        </div>
      </div>

      {/* ── 2. Hero Visual: Factory Quality Workflow Flow ─────────────── */}
      <div className="panel-card p-4 space-y-2.5 bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          Manufacturing-to-Laboratory Quality Process Flow
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono">
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">1. BATCH</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">LC-BATCH-17 Trace</div>
          </div>
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">2. SAMPLE</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">5 Units / Variant</div>
          </div>
          <div className="p-3 bg-[#E6F7F6] border border-[#99E2DC] rounded-lg">
            <div className="font-bold text-[#0F9F95] text-[11px]">3. SCREEN</div>
            <div className="text-[9.5px] text-[#0F9F95] font-sans mt-0.5">Repeatability Pre-check</div>
          </div>
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">4. VALIDATE</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">Ec &lt; 0.5 MPE Limits</div>
          </div>
          <div className="p-3 bg-[#EBF2FF] border border-[#93C5FD] rounded-lg">
            <div className="font-bold text-[#2563EB] text-[11px]">5. HANDOFF</div>
            <div className="text-[9.5px] text-[#2563EB] font-sans mt-0.5">Export Signed Package</div>
          </div>
        </div>
      </div>

      {/* ── 3. Level 2 Workspace: Sessions Queue / Rich Empty State ───── */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#172235] uppercase tracking-wider">
            Factory Pre-Evaluation Sessions
          </h2>
          <span className="text-[10px] font-mono text-[#52647A]">Showing active screening pipeline</span>
        </div>

        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Session Code</th>
                <th>Model / Serial</th>
                <th>Production Station</th>
                <th>Batch #</th>
                <th>Compliance Outcome</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading factory sessions...
                  </td>
                </tr>
              ) : sessions.length > 0 ? (
                sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{s.session_code}</td>
                    <td className="font-bold text-[#172235] text-xs">{s.instrument?.model}</td>
                    <td className="text-[#52647A] text-xs">Line-1 · Station-3</td>
                    <td className="font-mono text-[#D89018] font-bold">LC-BATCH-17</td>
                    <td>
                      <Badge variant="fit" dot>
                        {s.overall_compliance}
                      </Badge>
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/lab-tests/${s.id}`}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Inspect Observations →
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                /* Purposeful Beautiful Empty State */
                <tr>
                  <td colSpan={6} className="p-8 text-center bg-white">
                    <div className="max-w-md mx-auto space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#E6F7F6] text-[#0F9F95] flex items-center justify-center mx-auto border border-[#99E2DC]">
                        <Factory className="w-5 h-5" />
                      </div>
                      <div className="font-bold text-xs text-[#172235]">
                        No Pending Factory Pre-Evaluation Sessions
                      </div>
                      <p className="text-[11px] text-[#52647A]">
                        All manufactured batches have been screened and handed off to accredited laboratory intake.
                      </p>
                      <div className="pt-2">
                        <Link
                          href="/instruments"
                          className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md inline-block shadow-sm transition-colors"
                        >
                          Select Instrument from Registry
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
