"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  FlaskConical,
  Play,
  CheckCircle,
  AlertCircle,
  FileCheck,
  Plus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Send,
  Download,
  Layers,
  Sparkles,
  Info,
} from "lucide-react";
import { api } from "@/lib/api";
import { TestSession, TestType } from "@/types";
import { Badge, BadgeVariant } from "@/components/ui/Badge";

export default function GuidedTestWizardPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const sessionId = resolvedParams.id;

  const [session, setSession] = useState<TestSession | null>(null);
  const [activeTestType, setActiveTestType] = useState<TestType>("WEIGHING_PERFORMANCE");
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);

  // Observation form
  const [newObs, setNewObs] = useState({
    nominal_load: 100.0,
    applied_load: 100.0,
    raw_indication: 100.0,
    delta_l: 0.04,
    zero_indication: 0.0,
    zero_delta_l: 0.05,
    corner_position: "CENTER"
  });

  const loadSession = async () => {
    try {
      const data = await api.getTestSession(sessionId);
      setSession(data);
    } catch (err) {
      console.error("Failed to load session", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, [sessionId]);

  const handleAddObservation = async () => {
    if (!session) return;
    try {
      await api.submitObservation(session.id, {
        test_type: activeTestType,
        nominal_load: newObs.nominal_load,
        applied_load: newObs.applied_load,
        raw_indication: newObs.raw_indication,
        delta_l: newObs.delta_l,
        zero_indication: newObs.zero_indication,
        zero_delta_l: newObs.zero_delta_l,
        corner_position: newObs.corner_position
      });
      await loadSession();
    } catch (err: any) {
      alert(`Validation error: ${err.message}`);
    }
  };

  const handlePreFillStandardProfile = async () => {
    if (!session) return;
    const inst = session.instrument;
    const max = inst?.max_capacity || 500;

    const points = [
      { load: 2.0, ind: 2.00, dl: 0.05 },
      { load: 50.0, ind: 50.00, dl: 0.04 },
      { load: 200.0, ind: 200.01, dl: 0.04 },
      { load: 400.0, ind: 400.02, dl: 0.03 },
      { load: max, ind: max + 0.02, dl: 0.03 }
    ];

    try {
      const obsList = points.map((p, idx) => ({
        test_type: activeTestType,
        sequence_order: idx + 1,
        load_step_index: idx + 1,
        nominal_load: p.load,
        applied_load: p.load,
        raw_indication: p.ind,
        delta_l: p.dl,
        zero_indication: 0.0,
        zero_delta_l: 0.05
      }));
      await api.bulkSubmitObservations(session.id, obsList);
      await loadSession();
    } catch (err: any) {
      alert(`Pre-fill error: ${err.message}`);
    }
  };

  const handleCalculate = async () => {
    if (!session) return;
    setCalculating(true);
    try {
      const updated = await api.calculateTestSession(session.id);
      setSession(updated);
    } catch (err: any) {
      alert(`Calculation error: ${err.message}`);
    } finally {
      setCalculating(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!session) return;
    setSubmitting(true);
    try {
      const updated = await api.submitTestSessionForReview(session.id);
      setSession(updated);
    } catch (err: any) {
      alert(`Review submit error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!session) return;
    setGeneratingReport(true);
    try {
      const report = await api.generateReport(session.id, "Official OIML R 76-2 Report");
      alert(`Report ${report.report_number} generated successfully!`);
    } catch (err: any) {
      alert(`Report error: ${err.message}`);
    } finally {
      setGeneratingReport(false);
    }
  };

  if (loading || !session) {
    return <div className="p-12 text-center text-xs text-[#8491A3] font-mono">Loading Test Session Telemetry...</div>;
  }

  const inst = session.instrument;
  const filteredObs = session.observations?.filter((o) => o.test_type === activeTestType) || [];
  const filteredCalcs = session.calculations?.filter((c) => c.test_type === activeTestType) || [];

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Back Button */}
      <Link
        href="/lab-tests"
        className="inline-flex items-center gap-1.5 text-xs text-[#52647A] hover:text-[#172235] font-medium transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Test Sessions
      </Link>

      {/* ── 1. Top Session Header Banner (Navy Accent #18283D) ────────── */}
      <div className="panel-navy p-5 shadow-sm bg-[#18283D] border-[#223650]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-[#0F9F95] bg-[#0F9F95]/20 px-2 py-0.5 rounded border border-[#0F9F95]/40">
                {session.session_code}
              </span>
              <Badge variant="blue" dot>
                {session.status}
              </Badge>
              <Badge
                variant={
                  session.overall_compliance === "PASS"
                    ? "fit"
                    : session.overall_compliance === "FAIL"
                    ? "notfit"
                    : "neutral"
                }
                dot
              >
                COMPLIANCE: {session.overall_compliance}
              </Badge>
            </div>
            <h1 className="text-base font-bold text-white mt-1">
              {inst?.model || "AWS-500"} · SN: {inst?.serial_number} (Class {inst?.accuracy_class})
            </h1>
            <div className="text-xs text-slate-300 mt-0.5 font-mono text-[11px]">
              Standard: <span className="font-semibold text-white">OIML R 76-1:2006 (E)</span> · Ambient: <span className="text-white">{session.temperature_celsius}°C</span> / <span className="text-white">{session.humidity_percent}% RH</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCalculate}
              disabled={calculating || (session.observations?.length || 0) === 0}
              className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-40 hover:scale-[1.02]"
            >
              <Play className="w-3.5 h-3.5" />
              {calculating ? "Evaluating..." : "Run Calculation"}
            </button>
            <button
              onClick={handleSubmitReview}
              disabled={submitting || (session.calculations?.length || 0) === 0}
              className="px-3.5 py-1.5 bg-[#D89018] hover:bg-[#B45309] text-white text-xs font-semibold rounded-md shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-40 hover:scale-[1.02]"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Review
            </button>
            <button
              onClick={handleGenerateReport}
              disabled={generatingReport || (session.calculations?.length || 0) === 0}
              className="px-3.5 py-1.5 bg-[#159A72] hover:bg-[#0E7A5A] text-white text-xs font-semibold rounded-md shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-40 hover:scale-[1.02]"
            >
              <FileCheck className="w-3.5 h-3.5" />
              Report PDF
            </button>
          </div>
        </div>

        {/* Visual Test Workflow Stepper */}
        <div className="mt-4 pt-3.5 border-t border-[#223650] flex items-center justify-between text-[11px] font-mono font-semibold text-slate-300 overflow-x-auto pb-1 gap-2">
          <span className="text-[#60A5FA]">1. SETUP ✓</span>
          <span className="text-slate-500">→</span>
          <span className="text-[#0F9F95]">2. OBSERVE ({session.observations?.length || 0})</span>
          <span className="text-slate-500">→</span>
          <span className={(session.calculations?.length || 0) > 0 ? "text-[#159A72]" : "text-slate-500"}>3. CALCULATE</span>
          <span className="text-slate-500">→</span>
          <span className={session.status === "APPROVED" || session.status === "RELEASED" ? "text-[#159A72]" : "text-slate-500"}>4. REVIEW</span>
          <span className="text-slate-500">→</span>
          <span className={session.status === "RELEASED" ? "text-[#C4B5FD]" : "text-slate-500"}>5. SEALED REPORT</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex space-x-1 border-b border-[#CAD5E2] bg-white p-1.5 rounded-lg">
        {[
          { id: "WEIGHING_PERFORMANCE", label: "1. Weighing Performance (A.4.4)" },
          { id: "REPEATABILITY", label: "2. Repeatability (3.6.1)" },
          { id: "ECCENTRICITY", label: "3. Eccentricity (3.6.2)" },
          { id: "ZERO_SETTING", label: "4. Zero-Setting (4.5.2)" },
          { id: "CREEP", label: "5. Creep (3.9.4)" }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTestType(t.id as TestType)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTestType === t.id
                ? "bg-[#EBF2FF] text-[#2563EB] border border-[#93C5FD] font-bold shadow-subtle"
                : "text-[#52647A] hover:text-[#172235] hover:bg-[#EDF2F7]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Observation Form & Table */}
      <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
            Observation Entry Form
          </div>
          <button
            onClick={handlePreFillStandardProfile}
            className="px-3 py-1 bg-[#EBF2FF] hover:bg-[#DBEAFE] text-[#2563EB] font-bold text-xs rounded border border-[#93C5FD] flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> Pre-Fill 5-Step Load Profile
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2] text-xs">
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Load L (kg)</label>
            <input
              type="number"
              step="any"
              value={newObs.applied_load}
              onChange={(e) => setNewObs({ ...newObs, applied_load: parseFloat(e.target.value) || 0, nominal_load: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-bold text-[#172235]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Indication I (kg)</label>
            <input
              type="number"
              step="any"
              value={newObs.raw_indication}
              onChange={(e) => setNewObs({ ...newObs, raw_indication: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-bold text-[#172235]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">ΔL (kg)</label>
            <input
              type="number"
              step="any"
              value={newObs.delta_l}
              onChange={(e) => setNewObs({ ...newObs, delta_l: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Zero I0 (kg)</label>
            <input
              type="number"
              step="any"
              value={newObs.zero_indication}
              onChange={(e) => setNewObs({ ...newObs, zero_indication: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Zero ΔL0 (kg)</label>
            <input
              type="number"
              step="any"
              value={newObs.zero_delta_l}
              onChange={(e) => setNewObs({ ...newObs, zero_delta_l: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAddObservation}
              className="w-full py-1.5 bg-[#159A72] hover:bg-[#0E7A5A] text-white font-semibold rounded text-xs transition-colors flex items-center justify-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Record
            </button>
          </div>
        </div>

        {/* Observations Matrix */}
        <div className="overflow-x-auto rounded border border-[#CAD5E2]">
          <table className="metra-table">
            <thead>
              <tr>
                <th className="w-8">#</th>
                <th>Load L (kg)</th>
                <th>Indication I</th>
                <th>ΔL</th>
                <th>P = I+0.5e-ΔL</th>
                <th>Ec (Error)</th>
                <th>MPE Limit</th>
                <th>Ratio</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {filteredObs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-[#8491A3] text-xs">
                    No observations recorded. Click "Pre-Fill 5-Step Load Profile" to populate standard points.
                  </td>
                </tr>
              ) : (
                filteredObs.map((obs, idx) => {
                  const calc = filteredCalcs.find((c) => c.observation_id === obs.id) || filteredCalcs[idx];
                  return (
                    <tr key={obs.id}>
                      <td className="font-mono text-[#8491A3] font-bold">{idx + 1}</td>
                      <td className="font-bold text-[#172235] font-mono">{obs.applied_load.toFixed(3)}</td>
                      <td className="font-mono text-[#172235]">{obs.raw_indication.toFixed(3)}</td>
                      <td className="font-mono text-[#52647A]">{obs.delta_l.toFixed(3)}</td>
                      <td className="font-mono text-[#2563EB] font-bold">
                        {calc ? calc.calculated_indication.toFixed(3) : "-"}
                      </td>
                      <td className="font-mono font-bold text-[#172235]">
                        {calc ? `${calc.corrected_error > 0 ? "+" : ""}${calc.corrected_error.toFixed(3)}` : "-"}
                      </td>
                      <td className="font-mono text-[#52647A]">
                        {calc ? `±${calc.mpe_limit.toFixed(3)}` : "-"}
                      </td>
                      <td className="font-mono text-[#52647A]">
                        {calc ? `${(calc.error_mpe_ratio * 100).toFixed(1)}%` : "-"}
                      </td>
                      <td>
                        {calc ? (
                          <Badge
                            variant={calc.compliance_result === "PASS" ? "fit" : "notfit"}
                            dot
                          >
                            {calc.compliance_result}
                          </Badge>
                        ) : (
                          <span className="text-[#8491A3] font-mono text-[10px]">Uncalculated</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
