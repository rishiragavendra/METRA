"use client";

import { useState } from "react";
import { ArrowRightLeft, Download, Upload, CheckCircle, ShieldCheck, FileText, Sparkles, Factory, FlaskConical, FileCheck, X, Eye } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";

export default function DigitalHandoffPage() {
  const [instrumentId, setInstrumentId] = useState("NAWI-2026-000001");
  const [exportedPackage, setExportedPackage] = useState<any | null>(null);
  const [importStatus, setImportStatus] = useState<any | null>(null);
  const [jsonInspectorOpen, setJsonInspectorOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const inst = await api.getInstrument(instrumentId);
      const targetId = inst ? inst.id : instrumentId;
      const pkg = await api.exportHandoffPackage(targetId, "Factory Pre-Evaluation Test Package for Laboratory Evaluation");
      setExportedPackage(pkg);
    } catch (err: any) {
      alert(`Export error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateImport = async () => {
    if (!exportedPackage) return;
    try {
      const res = await api.importHandoffPackage(exportedPackage);
      setImportStatus(res);
    } catch (err: any) {
      alert(`Import error: ${err.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              Factory-to-Lab Digital Test Handoff
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Eliminates manual retyping between manufacturing quality and legal metrology labs via signed digital packages.
            </div>
          </div>
        </div>
      </div>

      {/* ── 1. Hero Visual: 5-Stage Handoff Pipeline Diagram ─────────── */}
      <div className="panel-card p-4 space-y-2.5 bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          Digital Package Transfer Pipeline
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono">
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center gap-2">
            <Factory className="w-4 h-4 text-[#0F9F95] shrink-0" />
            <div>
              <div className="font-bold text-[#0F9F95] text-[11px]">1. FACTORY</div>
              <div className="text-[9.5px] text-[#52647A] font-sans">Pre-Evaluation</div>
            </div>
          </div>

          <div className="p-3 bg-[#F6F8FA] border border-[#93C5FD] rounded-lg flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-[#2563EB] shrink-0" />
            <div>
              <div className="font-bold text-[#2563EB] text-[11px]">2. SIGNED PKG</div>
              <div className="text-[9.5px] text-[#52647A] font-sans">SHA-256 Digest</div>
            </div>
          </div>

          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#52647A] shrink-0" />
            <div>
              <div className="font-bold text-[#172235] text-[11px]">3. LAB INTAKE</div>
              <div className="text-[9.5px] text-[#52647A] font-sans">Auto-Populate</div>
            </div>
          </div>

          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#52647A] shrink-0" />
            <div>
              <div className="font-bold text-[#172235] text-[11px]">4. R 76 CHECK</div>
              <div className="text-[9.5px] text-[#52647A] font-sans">OIML Eval</div>
            </div>
          </div>

          <div className="p-3 bg-[#E8F7F0] border border-[#6EE7B7] rounded-lg flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-[#159A72] shrink-0" />
            <div>
              <div className="font-bold text-[#159A72] text-[11px]">5. RELEASE</div>
              <div className="text-[9.5px] text-[#159A72] font-sans">QR Token</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. Level 2 Workspace: Package Generator ──────────────────── */}
      <div className="panel-card p-5 space-y-4 text-xs bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          Generate &amp; Intake Digital Package
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={instrumentId}
            onChange={(e) => setInstrumentId(e.target.value)}
            placeholder="Instrument ID (e.g. NAWI-2026-000001)..."
            className="w-full sm:w-80 metra-input font-mono"
          />
          <button
            onClick={handleExport}
            disabled={loading}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-md transition-all flex items-center gap-2 shrink-0 shadow-sm hover:scale-[1.02]"
          >
            <Download className="w-3.5 h-3.5" /> {loading ? "Exporting..." : "Generate Signed Package"}
          </button>
        </div>

        {exportedPackage && (
          <div className="space-y-3 pt-3 border-t border-[#EDF2F7]">
            <div className="flex items-center justify-between p-3 bg-[#F6F8FA] rounded-lg border border-[#CAD5E2]">
              <div>
                <div className="font-bold text-[#172235]">
                  Package ID: <span className="font-mono text-[#2563EB]">{exportedPackage.package_id}</span>
                </div>
                <div className="text-[10.5px] text-[#52647A] font-mono mt-0.5">
                  Signature: {exportedPackage.digital_signature}
                </div>
              </div>
              <button
                onClick={() => setJsonInspectorOpen(true)}
                className="px-3 py-1 bg-white hover:bg-[#EBF2FF] text-[#2563EB] font-semibold rounded text-xs border border-[#CAD5E2] transition-colors flex items-center gap-1.5 shadow-subtle"
              >
                <Eye className="w-3.5 h-3.5" /> Inspect Package JSON
              </button>
            </div>

            <button
              onClick={handleSimulateImport}
              className="px-4 py-2 bg-[#159A72] hover:bg-[#0E7A5A] text-white font-semibold rounded-md transition-all flex items-center gap-2 shadow-sm hover:scale-[1.02]"
            >
              <Upload className="w-3.5 h-3.5" /> Verify &amp; Intake into Laboratory Suite
            </button>
          </div>
        )}

        {importStatus && (
          <div className="p-4 bg-[#E8F7F0] text-[#159A72] rounded-lg border border-[#6EE7B7] flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-[#159A72] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#159A72]">Package Verified &amp; Intaked Successfully!</div>
              <div className="text-xs text-[#065F46] mt-0.5">
                Model: <span className="font-semibold text-[#172235]">{importStatus.model}</span> (SN: {importStatus.instrument_serial}).
                Cryptographic signature valid. Pre-evaluation observations mapped into lab workspace.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 3. Level 3 Detail: Package Inspector Drawer ───────────────── */}
      {jsonInspectorOpen && exportedPackage && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setJsonInspectorOpen(false)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-lg bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  {exportedPackage.package_id}
                </span>
                <h3 className="text-sm font-bold text-[#172235] mt-1.5">
                  Signed Handoff Payload (JSON)
                </h3>
              </div>
              <button
                onClick={() => setJsonInspectorOpen(false)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172235] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              <div className="bg-[#101B2D] text-[#0F9F95] p-4 rounded-lg font-mono text-[11px] overflow-x-auto shadow-inner max-h-[75vh] border border-[#223650]">
                <pre>{JSON.stringify(exportedPackage, null, 2)}</pre>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
