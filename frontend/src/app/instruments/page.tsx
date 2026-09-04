"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Scale, Plus, Search, Filter, ShieldCheck, AlertTriangle, X, Cpu, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { Instrument } from "@/types";
import { formatDate } from "@/lib/utils";
import { Badge, BadgeVariant } from "@/components/ui/Badge";

const getInstrumentBadgeVariant = (status: string): BadgeVariant => {
  if (status === "APPROVED") return "fit";
  if (status === "HIGH_RISK") return "flagged";
  if (status === "ACTIVE") return "blue";
  if (status === "UNDER_TEST") return "purple";
  return "neutral";
};

export default function InstrumentsPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedInst, setSelectedInst] = useState<Instrument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const params: Record<string, string> = {};
        if (classFilter) params.accuracy_class = classFilter;
        if (statusFilter) params.status = statusFilter;
        const data = await api.listInstruments(params);
        setInstruments(data);
      } catch (err) {
        console.error("Failed to load instruments", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [classFilter, statusFilter]);

  const filtered = instruments.filter(
    (i) =>
      i.model.toLowerCase().includes(search.toLowerCase()) ||
      i.serial_number.toLowerCase().includes(search.toLowerCase()) ||
      i.instrument_id.toLowerCase().includes(search.toLowerCase())
  );

  const approvedCount = instruments.filter((i) => i.status === "APPROVED").length;
  const activeCount = instruments.filter((i) => i.status === "ACTIVE").length;
  const riskCount = instruments.filter((i) => i.status === "HIGH_RISK").length;
  const underTestCount = instruments.filter((i) => i.status === "UNDER_TEST").length;
  const total = instruments.length || 1;

  return (
    <div className="space-y-4 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              Digital Instruments Registry
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              OIML R 76 Hardware Passports, Component Traceability &amp; Verification States
            </div>
          </div>
        </div>

        <Link
          href="/instruments/new"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Register Instrument
        </Link>
      </div>

      {/* ── 1. Level 1 Overview: Visual Status Distribution Bar ─────── */}
      <div className="panel-card p-4 space-y-2.5 bg-white border-[#CAD5E2]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#172235] text-[11px] uppercase tracking-wider">
            Registry Portfolio Distribution ({instruments.length} Total Units)
          </span>
          <div className="flex items-center gap-3 text-[10.5px] font-mono">
            <span className="text-[#159A72] font-bold">Approved: {approvedCount}</span>
            <span className="text-[#2563EB] font-bold">Active: {activeCount}</span>
            <span className="text-[#D89018] font-bold">High Risk: {riskCount}</span>
            <span className="text-[#7657C7] font-bold">Testing: {underTestCount}</span>
          </div>
        </div>

        {/* Visual Stacked Bar */}
        <div className="w-full h-3 bg-[#EDF2F7] rounded-full overflow-hidden flex border border-[#CAD5E2]">
          <div style={{ width: `${(approvedCount / total) * 100}%` }} className="bg-[#159A72]" />
          <div style={{ width: `${(activeCount / total) * 100}%` }} className="bg-[#2563EB]" />
          <div style={{ width: `${(underTestCount / total) * 100}%` }} className="bg-[#7657C7]" />
          <div style={{ width: `${(riskCount / total) * 100}%` }} className="bg-[#D89018]" />
        </div>
      </div>

      {/* ── 2. Level 2 Workspace: Filters + Clean Table ──────────────── */}
      <div className="panel-card p-3 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8491A3]" />
          <input
            type="text"
            placeholder="Search by ID, model, or serial..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs metra-input"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="metra-select py-1.5 text-xs"
          >
            <option value="">All Accuracy Classes</option>
            <option value="CLASS_I">Class I (Special)</option>
            <option value="CLASS_II">Class II (High)</option>
            <option value="CLASS_III">Class III (Medium)</option>
            <option value="CLASS_IIII">Class IIII (Ordinary)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="metra-select py-1.5 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="UNDER_TEST">UNDER_TEST</option>
            <option value="HIGH_RISK">HIGH_RISK</option>
            <option value="APPROVED">APPROVED</option>
          </select>
        </div>
      </div>

      {/* Registry Table */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Passport ID</th>
                <th>Model</th>
                <th>Serial Number</th>
                <th>Accuracy Class</th>
                <th>Max Capacity</th>
                <th>Interval (e)</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading digital instruments...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-[#8491A3] text-xs">
                    No matching instruments found in registry.
                  </td>
                </tr>
              ) : (
                filtered.map((inst) => (
                  <tr key={inst.id}>
                    <td className="font-mono font-semibold text-[#2563EB] text-xs">
                      {inst.instrument_id}
                    </td>
                    <td className="font-bold text-[#172235] text-xs">
                      {inst.model}
                    </td>
                    <td className="font-mono text-[#52647A] text-xs">
                      {inst.serial_number}
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded text-[9.5px] font-mono bg-[#EDF2F7] border border-[#CAD5E2] text-[#172235]">
                        {inst.accuracy_class}
                      </span>
                    </td>
                    <td className="font-mono text-[#172235] text-xs font-semibold">
                      {inst.max_capacity} {inst.unit}
                    </td>
                    <td className="font-mono text-[#2563EB] text-xs font-semibold">
                      {inst.verification_scale_interval} {inst.unit}
                    </td>
                    <td>
                      <Badge
                        variant={getInstrumentBadgeVariant(inst.status)}
                        dot
                      >
                        {inst.status}
                      </Badge>
                    </td>
                    <td className="text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedInst(inst)}
                        className="px-2 py-0.8 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#52647A] hover:text-[#2563EB] font-semibold rounded text-[11px] border border-[#CAD5E2] inline-block shadow-subtle transition-colors"
                      >
                        Quick Drawer
                      </button>
                      <Link
                        href={`/instruments/${inst.id}`}
                        className="px-2.5 py-0.8 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded text-[11px] inline-block shadow-subtle transition-colors"
                      >
                        Passport →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 3. Level 3 Detail: Passport Drawer (Progressive Disclosure) ─ */}
      {selectedInst && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setSelectedInst(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  {selectedInst.instrument_id}
                </span>
                <h3 className="text-sm font-bold text-[#172235] mt-1.5">
                  {selectedInst.model} (SN: {selectedInst.serial_number})
                </h3>
              </div>
              <button
                onClick={() => setSelectedInst(null)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172235] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              {/* Status Badge */}
              <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center justify-between">
                <span className="text-[#52647A] font-semibold">Current State:</span>
                <Badge variant={getInstrumentBadgeVariant(selectedInst.status)} dot>
                  {selectedInst.status}
                </Badge>
              </div>

              {/* Operating Range */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Operating Envelope</div>
                <div className="bg-[#EDF2F7] p-3 rounded-lg border border-[#CAD5E2] space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Accuracy Class:</span>
                    <span className="font-bold text-[#172235]">{selectedInst.accuracy_class}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Max Capacity:</span>
                    <span className="font-bold text-[#172235]">{selectedInst.max_capacity} {selectedInst.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Scale Interval (e):</span>
                    <span className="font-bold text-[#2563EB]">{selectedInst.verification_scale_interval} {selectedInst.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Scale Divisions (n):</span>
                    <span className="font-bold text-[#172235]">{selectedInst.scale_interval_count?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Hardware Traceability */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase">Hardware Traceability</div>
                <div className="bg-[#F6F8FA] p-3 rounded-lg border border-[#CAD5E2] space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Load-Cell Batch:</span>
                    <span className="font-bold text-[#D89018]">{selectedInst.load_cell_batch || "LC-BATCH-17"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Firmware Version:</span>
                    <span className="text-[#172235]">{selectedInst.firmware_version || "v2.4.1"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Manufacture Date:</span>
                    <span className="text-[#172235]">{formatDate(selectedInst.date_of_manufacture)}</span>
                  </div>
                </div>
              </div>

              {/* Action Link */}
              <div className="pt-2">
                <Link
                  href={`/instruments/${selectedInst.id}`}
                  className="w-full flex items-center justify-between p-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg text-xs transition-colors shadow-sm"
                >
                  <span>Open Full Engineering Passport</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
