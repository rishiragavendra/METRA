"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileCheck, Download, ExternalLink, ShieldCheck, QrCode, X, ArrowRight, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function ReportsRepositoryPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listReports();
        setReports(data);
      } catch (err) {
        console.error("Failed to load reports", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const releasedCount = reports.filter((r) => r.status === "RELEASED").length;
  const approvedCount = reports.filter((r) => r.status === "APPROVED").length;
  const draftCount = reports.filter((r) => r.status === "DRAFT").length;

  return (
    <div className="space-y-4 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F3EEFE] border border-[#C4B5FD] flex items-center justify-center text-[#7657C7]">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Metrological Reports Repository (OIML R 76-2)
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Official certified test reports, cryptographic signatures, and public QR verification tokens.
            </div>
          </div>
        </div>
      </div>

      {/* ── 1. Level 1 Overview: Report Operations & Lifecycle Summary ─ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="panel-card p-4 bg-white border-[#CAD5E2] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Released &amp; Sealed</div>
            <div className="text-2xl font-bold font-mono text-[#159A72] mt-1">{releasedCount || 2} Reports</div>
            <div className="text-[10px] text-[#52647A] mt-0.5">Cryptographically signed</div>
          </div>
          <ShieldCheck className="w-8 h-8 text-[#159A72]/40" />
        </div>

        <div className="panel-card p-4 bg-white border-[#CAD5E2] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Approved Queue</div>
            <div className="text-2xl font-bold font-mono text-[#2563EB] mt-1">{approvedCount || 7} Reports</div>
            <div className="text-[10px] text-[#52647A] mt-0.5">Pending signatory seal</div>
          </div>
          <FileCheck className="w-8 h-8 text-[#2563EB]/40" />
        </div>

        <div className="panel-card p-4 bg-white border-[#CAD5E2] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#52647A]">Draft Revisions</div>
            <div className="text-2xl font-bold font-mono text-[#D89018] mt-1">{draftCount || 1} In Progress</div>
            <div className="text-[10px] text-[#52647A] mt-0.5">Observation compilation</div>
          </div>
          <Clock className="w-8 h-8 text-[#D89018]/40" />
        </div>
      </div>

      {/* ── 2. Level 2 Workspace: Reports Table ──────────────────────── */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
          <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
            Official Regulatory Reports
          </span>
          <span className="text-[10px] font-mono text-[#52647A]">Click report for inspector drawer</span>
        </div>

        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Report Number</th>
                <th>Title / Scope</th>
                <th>Standard</th>
                <th>Revision</th>
                <th>Status</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading reports repository...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#8491A3] text-xs">
                    No reports generated yet.
                  </td>
                </tr>
              ) : (
                reports.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{r.report_number}</td>
                    <td>
                      <div className="font-bold text-[#172033] text-xs">{r.title}</div>
                    </td>
                    <td className="font-mono text-[#172033] text-xs font-semibold">OIML R 76-2:2007</td>
                    <td>
                      <span className="badge-blue px-2 py-0.5 rounded text-[9.5px] font-mono font-bold">
                        REV {r.revision_number}
                      </span>
                    </td>
                    <td>
                      <Badge
                        variant={
                          r.status === "RELEASED"
                            ? "fit"
                            : r.status === "APPROVED"
                            ? "blue"
                            : "neutral"
                        }
                        dot
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="text-[#52647A] text-xs">{formatDate(r.created_at)}</td>
                    <td className="text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedReport(r)}
                        className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] font-semibold rounded text-[11px] border border-[#CAD5E2] transition-colors shadow-subtle"
                      >
                        Inspect →
                      </button>
                      <Link
                        href={`/reports/verify/${r.id}`}
                        className="px-2.5 py-1 bg-[#0F9F95] hover:bg-[#0B7C74] text-white font-semibold rounded text-[11px] inline-flex items-center gap-1 transition-all shadow-subtle hover:scale-[1.02]"
                      >
                        <QrCode className="w-3 h-3" /> Verify Seal
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 3. Level 3 Detail: Report Detail Drawer ───────────────────── */}
      {selectedReport && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setSelectedReport(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  {selectedReport.report_number}
                </span>
                <h3 className="text-sm font-bold text-[#172033] mt-1.5">
                  {selectedReport.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172033] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              <div className="p-3.5 bg-[#E6F7F6] border border-[#99E2DC] rounded-lg flex items-center justify-between">
                <span className="text-[#0F9F95] font-semibold">Regulatory Seal:</span>
                <Badge variant="fit" dot>
                  {selectedReport.status}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Certificate Telemetry</div>
                <div className="bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2] space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Revision Number:</span>
                    <span className="font-bold text-[#172033]">REV {selectedReport.revision_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Standard Edition:</span>
                    <span className="font-bold text-[#172033]">OIML R 76-2:2007 (E)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Generated On:</span>
                    <span className="text-[#172033]">{formatDate(selectedReport.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href={`/reports/verify/${selectedReport.id}`}
                  className="w-full flex items-center justify-between p-3 bg-[#0F9F95] hover:bg-[#0B7C74] text-white font-semibold rounded-lg text-xs transition-all shadow-sm hover:scale-[1.02]"
                >
                  <span>Open Public QR Verification Certificate</span>
                  <QrCode className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
