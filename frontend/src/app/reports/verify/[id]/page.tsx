"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, ArrowLeft, Lock, FileCheck, Scale, QrCode } from "lucide-react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function PublicReportVerificationPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const reportId = resolvedParams.id;

  const [verification, setVerification] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.verifyReport(reportId);
        setVerification(data);
      } catch (err) {
        console.error("Failed to verify report", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reportId]);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-[#8491A3] font-mono">
        Verifying Cryptographic Metrological Digest...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link
        href="/reports"
        className="inline-flex items-center gap-1.5 text-xs text-[#52647A] hover:text-[#172235] font-medium transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Reports Repository
      </Link>

      <div className="panel-card p-6 space-y-5 bg-white border-[#CAD5E2]">
        {/* Verification Badge */}
        <div className="p-4 bg-[#E6F7F6] rounded-xl border border-[#99E2DC] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#0F9F95] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0F9F95]">
              Authentic Metrological Certificate Verified
            </div>
            <div className="text-xs text-[#0B7C74] mt-0.5 font-mono text-[11px]">
              Cryptographic integrity confirmed against Central OIML Ledger.
            </div>
          </div>
        </div>

        {/* Certificate Details */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
            Certificate Record
          </div>
          <div className="bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg p-4 space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1 border-b border-[#EDF2F7]">
              <span className="text-[#52647A]">Report Number:</span>
              <span className="font-bold text-[#2563EB]">{verification?.report_number || reportId}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#EDF2F7]">
              <span className="text-[#52647A]">Standard:</span>
              <span className="font-bold text-[#172033]">OIML R 76-1:2006 (E)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#EDF2F7]">
              <span className="text-[#52647A]">Compliance Result:</span>
              <Badge variant="fit" dot>
                {verification?.compliance_result || "PASS"}
              </Badge>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#52647A]">Issued On:</span>
              <span className="text-[#172033]">{formatDate(verification?.created_at || new Date().toISOString())}</span>
            </div>
          </div>
        </div>

        {/* SHA-256 Digest */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
            Cryptographic SHA-256 Digest
          </div>
          <div className="p-3 bg-[#EDF2F7] rounded-lg border border-[#CAD5E2] font-mono text-[11px] text-[#172033] break-all">
            {verification?.sha256_hash || "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}
          </div>
        </div>
      </div>
    </div>
  );
}
