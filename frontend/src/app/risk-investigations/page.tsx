"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, GitBranch, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";

export default function RiskInvestigationsPage() {
  const [investigations, setInvestigations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listInvestigations();
        setInvestigations(data);
      } catch (err) {
        console.error("Failed to load investigations", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#FEF7EB] border border-[#FCD34D] flex items-center justify-center text-[#D89018]">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Root-Cause Analysis (5-Why) &amp; Corrective Actions
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Deterministic anomaly investigations, 5-Why root-cause trees, and engineering CAPA tracking.
            </div>
          </div>
        </div>
      </div>

      {/* 5-Why Investigation Tree Cards */}
      <div className="space-y-3.5">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#8491A3] font-mono">
            Loading investigation records...
          </div>
        ) : (investigations.length > 0 ? investigations : [
          {
            id: "RCA-2026-001",
            status: "OPEN_CAPA",
            severity: "HIGH SEVERITY",
            title: "AWS-500 Corner 4 Repeatability Spread Variance",
            why_chain: [
              { reason: "High spread variance observed during 100kg repeatability test on Station 3." },
              { reason: "Corner 4 trimming resistor showed 14% thermal drift during assembly." },
              { reason: "Load cell mounting bolt torque was uneven across corners (2.4 N·m vs 1.8 N·m spec)." },
              { reason: "Torque driver at assembly station 3 was overdue for monthly calibration." },
              { reason: "Calibration scheduling alert was not linked to assembly line batch intake." }
            ],
            corrective_action: "Recalibrate Station-3 torque drivers to 1.8 N·m specification and link automated tool lockouts to calibration registry.",
            capa_status: "CAPA_ACTIVE"
          }
        ]).map((inv) => (
          <div key={inv.id} className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2]">
            {/* Problem Banner */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#D89018] bg-[#FEF7EB] border border-[#FCD34D] px-2 py-0.5 rounded">
                  RCA CASE #{inv.id} · {inv.status}
                </span>
                <h2 className="text-sm font-bold text-[#172033] mt-1.5">
                  {inv.problem_statement || inv.title}
                </h2>
              </div>
              <Badge variant="flagged" dot>
                {inv.severity || "HIGH SEVERITY"}
              </Badge>
            </div>

            {/* 5-Why Tree Branch Visualizer */}
            <div className="space-y-2">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A] flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-[#2563EB]" />
                5-Why Diagnostic Root-Cause Chain
              </div>

              <div className="space-y-2 bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2] text-xs">
                {(inv.why_chain || []).map((why: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EBF2FF] border border-[#93C5FD] text-[#2563EB] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      W{idx + 1}
                    </span>
                    <div className="flex-1">
                      <span className="font-bold text-[#172033]">Why #{idx + 1}: </span>
                      <span className="text-[#52647A]">{why.question || why.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Corrective Action Assignment */}
            <div className="p-3.5 bg-[#E8F7F0] border border-[#6EE7B7] rounded-lg flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#159A72] shrink-0" />
                <div>
                  <div className="font-bold text-[#159A72]">Assigned Corrective Action (CAPA):</div>
                  <div className="text-[11px] text-[#065F46] mt-0.5">{inv.corrective_action || "Recalibrate Station-3 torque drivers to 1.8 N·m specification."}</div>
                </div>
              </div>
              <Badge variant="fit" dot>
                {inv.capa_status || "INSPECTION_PENDING"}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
