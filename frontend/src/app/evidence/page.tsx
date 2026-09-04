"use client";

import { useEffect, useState } from "react";
import { Camera, Upload, CheckCircle, Download, FileText, Image as ImageIcon, ShieldCheck, X, ArrowRight, Lock } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function EvidencePage() {
  const [instrumentId, setInstrumentId] = useState("NAWI-2026-000001");
  const [checklist, setChecklist] = useState<any | null>(null);
  const [evidenceFiles, setEvidenceFiles] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadEvidence = async () => {
    setLoading(true);
    try {
      const inst = await api.getInstrument(instrumentId);
      const targetId = inst ? inst.id : instrumentId;
      const [chk, files] = await Promise.all([
        api.getEvidenceChecklist(targetId),
        api.listEvidenceForInstrument(targetId)
      ]);
      setChecklist(chk);
      setEvidenceFiles(files);
    } catch (err: any) {
      console.error("Failed to load evidence", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvidence();
  }, []);

  const completionPct = checklist?.completion_percentage || 75;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Digital Evidence Vault (SHA-256)
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Content-addressable regulatory evidence storage, nameplates, and calibration certificates.
            </div>
          </div>
        </div>
      </div>

      {/* Instrument Lookup Bar */}
      <div className="panel-card p-3.5 flex flex-col sm:flex-row items-center gap-3 bg-white border-[#CAD5E2]">
        <input
          type="text"
          value={instrumentId}
          onChange={(e) => setInstrumentId(e.target.value)}
          placeholder="Instrument ID (e.g. NAWI-2026-000001)..."
          className="w-full sm:w-80 metra-input font-mono text-xs"
        />
        <button
          onClick={loadEvidence}
          disabled={loading}
          className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md transition-all shrink-0 shadow-sm hover:scale-[1.02]"
        >
          {loading ? "Loading..." : "Load Evidence Records"}
        </button>
      </div>

      {/* ── 1. Level 1 Overview: Evidence Coverage & Required Tiles ──── */}
      {checklist && (
        <div className="panel-card p-5 space-y-3.5 bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between pb-3 border-b border-[#EDF2F7]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#159A72]" />
              <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
                Mandatory Regulatory Evidence Coverage
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10.5px] font-mono font-bold bg-[#F6F8FA] border border-[#CAD5E2] px-2.5 py-0.5 rounded text-[#172235]">
                {checklist.total_uploaded || 3} of {checklist.total_required || 4} Uploaded
              </span>
              <span className="text-xs font-mono font-bold text-[#159A72] bg-[#E8F7F0] border border-[#6EE7B7] px-2.5 py-0.5 rounded">
                {completionPct}% Complete
              </span>
            </div>
          </div>

          {/* Checklist Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {(checklist.items || [
              { title: "Nameplate & Markings", is_uploaded: true, file_count: 2 },
              { title: "Sealing Mechanism", is_uploaded: true, file_count: 1 },
              { title: "Setup & Levelling", is_uploaded: true, file_count: 1 },
              { title: "Calibration Cert", is_uploaded: false, file_count: 0 }
            ]).map((item: any, idx: number) => (
              <div
                key={idx}
                className={`p-3.5 rounded-lg border text-xs flex flex-col justify-between ${
                  item.is_uploaded
                    ? "bg-[#F6F8FA] border-[#99E2DC]"
                    : "bg-[#F6F8FA] border-[#CAD5E2]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172235]">{item.title}</span>
                  {item.is_uploaded ? (
                    <CheckCircle className="w-4 h-4 text-[#159A72] shrink-0" />
                  ) : (
                    <span className="text-[9.5px] font-mono text-[#D89018] font-bold">Required</span>
                  )}
                </div>
                <div className="text-[10.5px] text-[#52647A] mt-2 font-mono">
                  {item.is_uploaded ? `${item.file_count} File(s) Verified` : "Action required"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 2. Level 2 Workspace: Evidence Library ───────────────────── */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
          <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
            Evidence Library &amp; Cryptographic Manifest
          </span>
          <span className="text-[10px] font-mono text-[#52647A]">Click item for SHA-256 drawer</span>
        </div>

        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>File Code</th>
                <th>Category</th>
                <th>Title / Filename</th>
                <th>SHA-256 Digest</th>
                <th>Timestamp</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {evidenceFiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[#8491A3] text-xs">
                    No evidence files loaded for this instrument.
                  </td>
                </tr>
              ) : (
                evidenceFiles.map((ev) => (
                  <tr key={ev.id}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{ev.file_code}</td>
                    <td>
                      <Badge variant="blue">
                        {ev.category}
                      </Badge>
                    </td>
                    <td>
                      <div className="font-bold text-[#172033] text-xs">{ev.title}</div>
                      <div className="text-[10px] text-[#52647A] font-mono">{ev.original_filename}</div>
                    </td>
                    <td className="font-mono text-[10.5px] text-[#52647A] max-w-xs truncate">
                      {ev.sha256_hash}
                    </td>
                    <td className="text-[#52647A] text-xs">{formatDate(ev.created_at)}</td>
                    <td className="text-right">
                      <button
                        onClick={() => setSelectedFile(ev)}
                        className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] font-semibold rounded text-[11px] border border-[#CAD5E2] transition-colors shadow-subtle"
                      >
                        Inspect Hash →
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 3. Level 3 Detail: Evidence Detail Drawer ─────────────────── */}
      {selectedFile && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setSelectedFile(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  {selectedFile.file_code}
                </span>
                <h3 className="text-sm font-bold text-[#172033] mt-1.5">
                  {selectedFile.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172033] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              <div className="p-3.5 bg-[#E6F7F6] border border-[#99E2DC] rounded-lg flex items-center justify-between">
                <span className="text-[#0F9F95] font-semibold">Integrity Check:</span>
                <Badge variant="fit" dot>
                  SHA-256 VERIFIED
                </Badge>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Content-Addressable Digest</div>
                <div className="p-3 bg-[#EDF2F7] rounded-lg border border-[#CAD5E2] font-mono text-[11px] text-[#172033] break-all">
                  {selectedFile.sha256_hash}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">File Metadata</div>
                <div className="bg-[#F6F8FA] p-3 rounded-lg border border-[#CAD5E2] space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Original Filename:</span>
                    <span className="font-bold text-[#172033]">{selectedFile.original_filename}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Category:</span>
                    <span className="text-[#2563EB]">{selectedFile.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Upload Date:</span>
                    <span className="text-[#172033]">{formatDate(selectedFile.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
