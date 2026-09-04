"use client";

import { useState } from "react";
import { Calculator, Play, CheckCircle, AlertCircle, Sparkles, BookOpen, Layers, X, FileText, ChevronRight, Zap } from "lucide-react";
import { api } from "@/lib/api";
import { AccuracyClass, TestType } from "@/types";
import { Badge } from "@/components/ui/Badge";

export default function CalculationSandboxPage() {
  const [params, setParams] = useState({
    accuracy_class: "CLASS_III" as AccuracyClass,
    max_capacity: 500.0,
    verification_scale_interval: 0.1,
    applied_load: 100.0,
    raw_indication: 100.0,
    delta_l: 0.04,
    zero_indication: 0.0,
    zero_delta_l: 0.05,
    test_type: "WEIGHING_PERFORMANCE" as TestType,
    unit: "kg",
    is_in_service: false
  });

  const [result, setResult] = useState<any | null>(null);
  const [traceOpen, setTraceOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (customParams = params) => {
    setLoading(true);
    try {
      const res = await api.executeSandbox(customParams);
      setResult(res);
    } catch (err: any) {
      alert(`Sandbox error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (load: number, raw: number, dl: number) => {
    const nextParams = {
      ...params,
      applied_load: load,
      raw_indication: raw,
      delta_l: dl
    };
    setParams(nextParams);
    handleCalculate(nextParams);
  };

  const scaleDivisionsN = params.applied_load / (params.verification_scale_interval || 0.1);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              OIML R 76 Calculation Sandbox &amp; MPE Zone Visualizer
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Interactive piecewise MPE boundaries, ΔL elimination of rounding error, and intermediate substitutions.
            </div>
          </div>
        </div>

        {/* Quick Presets for Demo */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => applyPreset(50.0, 50.00, 0.04)}
            className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] border border-[#CAD5E2] rounded text-[10px] font-mono font-bold transition-all shadow-subtle hover:scale-[1.02]"
          >
            Zone 1 (50kg)
          </button>
          <button
            onClick={() => applyPreset(100.0, 100.00, 0.04)}
            className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] border border-[#CAD5E2] rounded text-[10px] font-mono font-bold transition-all shadow-subtle hover:scale-[1.02]"
          >
            Zone 2 (100kg)
          </button>
          <button
            onClick={() => applyPreset(350.0, 350.02, 0.03)}
            className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] border border-[#CAD5E2] rounded text-[10px] font-mono font-bold transition-all shadow-subtle hover:scale-[1.02]"
          >
            Zone 3 (350kg)
          </button>
        </div>
      </div>

      {/* ── 1. Hero Visual: Interactive Piecewise MPE Zone Visualizer ── */}
      <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#172033] text-[11px] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#2563EB]" />
            Class III Piecewise MPE Zones (Table 6)
          </span>
          <span className="font-mono text-[#52647A] text-[11.5px]">
            Current Load: <b className="text-[#2563EB]">{scaleDivisionsN.toFixed(0)} e</b> ({params.applied_load} kg)
          </span>
        </div>

        {/* Zone Visual Segment Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-5 bg-[#EDF2F7] rounded-md overflow-hidden flex border border-[#CAD5E2] shadow-inner">
            {/* Zone 1: 0 - 500e (±0.5e) */}
            <div
              className={`w-1/4 border-r border-[#CAD5E2] transition-all flex items-center justify-center text-[9.5px] font-mono font-bold ${
                scaleDivisionsN <= 500 ? "bg-[#2563EB] text-white shadow-sm" : "bg-[#F6F8FA] text-[#8491A3]"
              }`}
            >
              Zone 1 (±0.5e)
            </div>
            {/* Zone 2: 500e - 2000e (±1.0e) */}
            <div
              className={`w-2/4 border-r border-[#CAD5E2] transition-all flex items-center justify-center text-[9.5px] font-mono font-bold ${
                scaleDivisionsN > 500 && scaleDivisionsN <= 2000 ? "bg-[#2563EB] text-white shadow-sm" : "bg-[#F6F8FA] text-[#8491A3]"
              }`}
            >
              Zone 2 (±1.0e)
            </div>
            {/* Zone 3: >2000e (±1.5e) */}
            <div
              className={`w-1/4 transition-all flex items-center justify-center text-[9.5px] font-mono font-bold ${
                scaleDivisionsN > 2000 ? "bg-[#2563EB] text-white shadow-sm" : "bg-[#F6F8FA] text-[#8491A3]"
              }`}
            >
              Zone 3 (±1.5e)
            </div>
          </div>
          <div className="flex justify-between text-[10.5px] font-mono text-[#52647A]">
            <span>0e (Min)</span>
            <span>500e (50kg)</span>
            <span>2000e (200kg)</span>
            <span>Max (500kg)</span>
          </div>
        </div>
      </div>

      {/* ── 2. Level 2 Workspace: Parameter Configuration Form ───────── */}
      <div className="panel-card p-5 space-y-4 text-xs bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          Configure Test Parameters
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Class</label>
            <select
              value={params.accuracy_class}
              onChange={(e) => setParams({ ...params, accuracy_class: e.target.value as AccuracyClass })}
              className="w-full metra-select font-mono text-[#2563EB] font-bold"
            >
              <option value="CLASS_I">Class I (Special)</option>
              <option value="CLASS_II">Class II (High)</option>
              <option value="CLASS_III">Class III (Medium)</option>
              <option value="CLASS_IIII">Class IIII (Ordinary)</option>
            </select>
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Max (kg)</label>
            <input
              type="number"
              step="any"
              value={params.max_capacity}
              onChange={(e) => setParams({ ...params, max_capacity: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono font-bold text-[#172033]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Interval e (kg)</label>
            <input
              type="number"
              step="any"
              value={params.verification_scale_interval}
              onChange={(e) => setParams({ ...params, verification_scale_interval: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#2563EB] font-bold"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Applied Load L (kg)</label>
            <input
              type="number"
              step="any"
              value={params.applied_load}
              onChange={(e) => setParams({ ...params, applied_load: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono font-bold text-[#172033]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-3 border-t border-[#EDF2F7]">
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Raw Indication I (kg)</label>
            <input
              type="number"
              step="any"
              value={params.raw_indication}
              onChange={(e) => setParams({ ...params, raw_indication: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono font-bold text-[#172033]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">ΔL (kg)</label>
            <input
              type="number"
              step="any"
              value={params.delta_l}
              onChange={(e) => setParams({ ...params, delta_l: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Zero Indication I0</label>
            <input
              type="number"
              step="any"
              value={params.zero_indication}
              onChange={(e) => setParams({ ...params, zero_indication: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
          <div>
            <label className="block text-[#52647A] font-semibold mb-1">Zero ΔL0 (kg)</label>
            <input
              type="number"
              step="any"
              value={params.zero_delta_l}
              onChange={(e) => setParams({ ...params, zero_delta_l: parseFloat(e.target.value) || 0 })}
              className="w-full metra-input font-mono text-[#52647A]"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[#EDF2F7] flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-[#172033] cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={params.is_in_service}
              onChange={(e) => setParams({ ...params, is_in_service: e.target.checked })}
              className="rounded text-[#2563EB] focus:ring-0"
            />
            In-Service Verification Mode (Double MPE)
          </label>

          <button
            onClick={() => handleCalculate()}
            disabled={loading}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-md transition-all flex items-center gap-2 shadow-sm hover:scale-[1.02]"
          >
            <Play className="w-3.5 h-3.5" /> {loading ? "Evaluating..." : "Run Sandbox Calculation"}
          </button>
        </div>
      </div>

      {/* Result Card & Drawer Trigger */}
      {result && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2]">
          <div
            className={`p-4 rounded-lg border flex items-center justify-between ${
              result.compliance_result === "PASS"
                ? "bg-[#E8F7F0] text-[#159A72] border-[#6EE7B7]"
                : "bg-[#FDECEC] text-[#C94B4B] border-[#FCA5A5]"
            }`}
          >
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#52647A]">
                Evaluation Outcome
              </div>
              <div className="text-lg font-bold flex items-center gap-2 mt-0.5">
                {result.compliance_result === "PASS" ? (
                  <CheckCircle className="w-5 h-5 text-[#159A72]" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#C94B4B]" />
                )}
                {result.compliance_result}
              </div>
              <div className="text-xs mt-0.5 font-medium">{result.summary_explanation}</div>
            </div>

            <div className="text-right font-mono text-xs space-y-1">
              <div>Scale Divisions: <span className="font-bold text-[#172033]">{result.scale_divisions_n} e</span></div>
              <div>Corrected Error Ec: <span className="font-bold text-base text-[#172033]">{result.corrected_error_ec > 0 ? "+" : ""}{result.corrected_error_ec?.toFixed(4)} kg</span></div>
              <div>MPE Limit: <span className="font-bold text-[#52647A]">±{result.mpe_limit?.toFixed(4)} kg</span></div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setTraceOpen(true)}
              className="px-4 py-2 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] font-semibold rounded-md border border-[#CAD5E2] text-xs transition-all flex items-center gap-1.5 shadow-subtle hover:scale-[1.02]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Inspect Step-by-Step Calculation Trace Drawer →</span>
            </button>
          </div>
        </div>
      )}

      {/* ── 3. Level 3 Detail: Calculation Trace Drawer ───────────────── */}
      {traceOpen && result && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setTraceOpen(false)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-lg bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  OIML R 76-1:2006 MATHEMATICAL DERIVATION
                </span>
                <h3 className="text-sm font-bold text-[#172033] mt-1.5">
                  Calculation Trace &amp; Formula Substitutions
                </h3>
              </div>
              <button
                onClick={() => setTraceOpen(false)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172033] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs flex-1">
              {result.steps?.map((step: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-[#F6F8FA] rounded-lg border border-[#CAD5E2] text-xs space-y-1.5">
                  <div className="font-bold text-[#172033]">{step.step_name}</div>
                  <div className="font-mono text-[#2563EB] font-bold text-[11.5px]">{step.formula}</div>
                  <div className="font-mono text-[#172033] bg-white p-2.5 rounded border border-[#CAD5E2] text-[11.5px]">
                    {step.substituted_values}
                  </div>
                  <div className="text-[11px] text-[#52647A] leading-relaxed">{step.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
