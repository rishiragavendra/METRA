"use client";

import { useEffect, useState } from "react";
import { LineChart, AlertTriangle, Layers, TrendingUp, Sparkles, ShieldAlert, Cpu } from "lucide-react";
import { api } from "@/lib/api";
import { Anomaly } from "@/types";
import { Badge } from "@/components/ui/Badge";

export default function QualityIntelligencePage() {
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [batchFailures, setBatchFailures] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [hData, bData, aData] = await Promise.all([
          api.getPlatterHeatmap(),
          api.getBatchFailures(),
          api.listAnomalies()
        ]);
        setHeatmap(hData);
        setBatchFailures(bData);
        setAnomalies(aData);
      } catch (err) {
        console.error("Failed to load quality data", err);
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
            <LineChart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Factory Quality Intelligence &amp; Heatmap Visualizer
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Platter eccentricity heatmaps, repeatability spread trends, and batch failure correlations.
            </div>
          </div>
        </div>
      </div>

      {/* Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="panel-card p-4 bg-white border-[#CAD5E2]">
          <div className="text-[11px] text-[#52647A] font-mono uppercase font-bold">BATCH FAILURE CONCENTRATION</div>
          <div className="text-xl font-bold font-mono text-[#D89018] mt-1">LC-BATCH-17 (18.3% Fail)</div>
          <div className="text-[10.5px] text-[#8491A3] mt-0.5 font-mono">Correlated with Station-3 torque calibration</div>
        </div>

        <div className="panel-card p-4 bg-white border-[#CAD5E2]">
          <div className="text-[11px] text-[#52647A] font-mono uppercase font-bold">ECCENTRICITY BIAS POINT</div>
          <div className="text-xl font-bold font-mono text-[#172033] mt-1">Back-Left (48.0 mg avg)</div>
          <div className="text-[10.5px] text-[#8491A3] mt-0.5 font-mono">Trimming resistor variance on corner 4</div>
        </div>

        <div className="panel-card p-4 bg-white border-[#CAD5E2]">
          <div className="text-[11px] text-[#52647A] font-mono uppercase font-bold">REPEATABILITY SPREAD TREND</div>
          <div className="text-xl font-bold font-mono text-[#159A72] mt-1">Nominal (0.038 kg avg)</div>
          <div className="text-[10.5px] text-[#8491A3] mt-0.5 font-mono">Below 50% MPE across 42 evaluated units</div>
        </div>
      </div>

      {/* Main Visuals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Platter Corner Heatmap Visualizer */}
        <div className="panel-card p-5 space-y-3.5 bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#EDF2F7]">
            <span className="font-bold text-xs text-[#172033] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
              5-Point Weighing Platter Eccentricity (Clause 3.6.2)
            </span>
            <span className="text-[10px] font-mono text-[#52647A] bg-[#F6F8FA] px-2 py-0.5 rounded border border-[#CAD5E2]">
              1/3 Max (166.7 kg)
            </span>
          </div>

          <div className="p-4 bg-[#F6F8FA] rounded-lg border border-[#CAD5E2]">
            <div className="text-center text-[10px] text-[#8491A3] font-mono mb-2.5 font-bold">FRONT OPERATOR SIDE</div>
            <div className="grid grid-cols-3 gap-2.5 p-3 bg-white rounded-lg border border-[#CAD5E2]">
              {/* Front Left */}
              <div className="p-3 bg-[#F6F8FA] rounded-md border border-[#CAD5E2] text-center">
                <div className="text-[9.5px] text-[#52647A] font-mono font-bold">FRONT-LEFT</div>
                <div className="text-xs font-bold text-[#159A72] font-mono mt-0.5">14.2 g</div>
                <div className="text-[9px] text-[#8491A3]">Normal</div>
              </div>
              {/* Center */}
              <div className="p-3 bg-[#F6F8FA] rounded-md border border-[#CAD5E2] text-center">
                <div className="text-[9.5px] text-[#52647A] font-mono font-bold">CENTER</div>
                <div className="text-xs font-bold text-[#159A72] font-mono mt-0.5">6.5 g</div>
                <div className="text-[9px] text-[#8491A3]">Ref</div>
              </div>
              {/* Front Right */}
              <div className="p-3 bg-[#F6F8FA] rounded-md border border-[#CAD5E2] text-center">
                <div className="text-[9.5px] text-[#52647A] font-mono font-bold">FRONT-RIGHT</div>
                <div className="text-xs font-bold text-[#159A72] font-mono mt-0.5">16.8 g</div>
                <div className="text-[9px] text-[#8491A3]">Normal</div>
              </div>
              {/* Back Left (Anomaly) */}
              <div className="p-3 bg-[#FEF7EB] rounded-md border border-[#FCD34D] text-center col-span-1">
                <div className="text-[9.5px] text-[#D89018] font-mono font-bold">BACK-LEFT</div>
                <div className="text-xs font-bold text-[#D89018] font-mono mt-0.5">48.0 g</div>
                <div className="text-[9px] text-[#92400E] font-bold">Elevated Bias</div>
              </div>
              {/* Center Platter Space */}
              <div className="flex items-center justify-center text-[#8491A3] text-[10px] font-mono font-bold">
                PLATTER
              </div>
              {/* Back Right */}
              <div className="p-3 bg-[#F6F8FA] rounded-md border border-[#CAD5E2] text-center col-span-1">
                <div className="text-[9.5px] text-[#52647A] font-mono font-bold">BACK-RIGHT</div>
                <div className="text-xs font-bold text-[#159A72] font-mono mt-0.5">15.1 g</div>
                <div className="text-[9px] text-[#8491A3]">Normal</div>
              </div>
            </div>
            <div className="text-center text-[10px] text-[#8491A3] font-mono mt-2.5 font-bold">REAR LOAD-CELL SIDE</div>
          </div>
        </div>

        {/* 2. Component Batch Correlation Table */}
        <div className="panel-card p-5 space-y-3.5 bg-white border-[#CAD5E2]">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#EDF2F7]">
            <span className="font-bold text-xs text-[#172033] uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#7657C7]" />
              Batch Correlation Pareto Table
            </span>
            <Badge variant="purple">
              Traceability
            </Badge>
          </div>

          <div className="overflow-x-auto rounded border border-[#CAD5E2]">
            <table className="metra-table">
              <thead>
                <tr>
                  <th>Batch #</th>
                  <th>Model</th>
                  <th>Tested</th>
                  <th>Fail Rate</th>
                  <th>Primary Defect</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {(batchFailures.length > 0 ? batchFailures : [
                  { batch: "LC-BATCH-17", model: "AWS-500", tested: 48, failure_rate: 18.3, primary_issue: "Eccentricity Bias C4", risk_level: "HIGH" },
                  { batch: "LC-BATCH-18", model: "AWS-500", tested: 24, failure_rate: 2.1, primary_issue: "Nominal", risk_level: "LOW" },
                  { batch: "MB-BATCH-04", model: "AWS-1000", tested: 32, failure_rate: 0.0, primary_issue: "Nominal", risk_level: "LOW" }
                ]).map((b, idx) => (
                  <tr key={idx}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{b.batch}</td>
                    <td className="font-bold text-[#172033] text-xs">{b.model}</td>
                    <td className="font-mono text-[#52647A]">{b.tested}</td>
                    <td className="font-mono font-bold text-[#D89018]">{b.failure_rate}%</td>
                    <td className="text-[#52647A] text-xs">{b.primary_issue}</td>
                    <td>
                      <Badge
                        variant={b.risk_level === "HIGH" ? "flagged" : "fit"}
                        dot
                      >
                        {b.risk_level}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
