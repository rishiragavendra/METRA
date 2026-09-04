"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Calculator, Search, CheckCircle, ShieldCheck, Lock, X, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";

export default function RulesCatalogPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [selectedRule, setSelectedRule] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listRules();
        setRules(data);
      } catch (err) {
        console.error("Failed to load rules", err);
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
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172235] uppercase tracking-wider">
              OIML Standards &amp; Regulatory Rules Catalog
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Authoritative metrological clauses, piecewise MPE limits, and mathematical evaluation logic.
            </div>
          </div>
        </div>

        <Link
          href="/rules/sandbox"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md transition-all shadow-sm shrink-0 hover:scale-[1.02]"
        >
          <Calculator className="w-3.5 h-3.5" /> Open Calculation Sandbox
        </Link>
      </div>

      {/* ── 1. Level 1 Overview: OIML Rule Map ───────────────────────── */}
      <div className="panel-card p-4 space-y-2.5 bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A]">
          OIML Regulatory Architecture Mapping
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono">
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">1. STANDARD</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">OIML R 76-1:2006 (E)</div>
          </div>
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">2. FAMILIES</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">Classes I, II, III, IIII</div>
          </div>
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">3. TEST TYPES</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">Weighing, Repeat, Ecc</div>
          </div>
          <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg">
            <div className="font-bold text-[#172235] text-[11px]">4. APPLICABILITY</div>
            <div className="text-[9.5px] text-[#52647A] font-sans mt-0.5">Max, Min, e, n bounds</div>
          </div>
          <div className="p-3 bg-[#E6F7F6] border border-[#99E2DC] rounded-lg">
            <div className="font-bold text-[#0F9F95] text-[11px]">5. CALCULATION</div>
            <div className="text-[9.5px] text-[#0F9F95] font-sans mt-0.5">Piecewise MPE Table 6</div>
          </div>
        </div>
      </div>

      {/* ── 2. Level 2 Workspace: Rules Table ────────────────────────── */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-center justify-between">
          <span className="font-bold text-xs text-[#172235] uppercase tracking-wider">
            Deterministic Engine Ruleset ({rules.length || 24} Rules Locked)
          </span>
          <Badge variant="fit" dot>
            R76-ENGINE-v1.0.0 LOCKED
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Rule Code</th>
                <th>Standard Clause</th>
                <th>Rule Title</th>
                <th>Test Type</th>
                <th>Deterministic Logic</th>
                <th className="text-right">Clause Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading OIML rule catalog...
                  </td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[#8491A3] text-xs">
                    No rules retrieved.
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="font-mono font-bold text-[#2563EB] text-xs">{rule.rule_code}</td>
                    <td className="font-mono text-[#52647A] text-xs font-semibold">{rule.clause_reference}</td>
                    <td className="font-bold text-[#172235] text-xs">{rule.title}</td>
                    <td>
                      <span className="px-2 py-0.5 rounded text-[9.5px] font-mono bg-[#EDF2F7] border border-[#CAD5E2] text-[#172235]">
                        {rule.test_type}
                      </span>
                    </td>
                    <td className="text-xs text-[#52647A] max-w-xs truncate font-mono">
                      {rule.description}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => setSelectedRule(rule)}
                        className="px-2.5 py-1 bg-[#F6F8FA] hover:bg-[#EBF2FF] text-[#2563EB] font-semibold rounded text-[11px] border border-[#CAD5E2] inline-block shadow-subtle transition-colors"
                      >
                        Inspect Clause →
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 3. Level 3 Detail: Rule Clause Drawer ─────────────────────── */}
      {selectedRule && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40"
            onClick={() => setSelectedRule(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#CAD5E2] shadow-2xl z-50 drawer-enter overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-[#CAD5E2] bg-[#F6F8FA] flex items-start justify-between sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#2563EB] bg-[#EBF2FF] border border-[#93C5FD] px-2 py-0.5 rounded">
                  {selectedRule.clause_reference}
                </span>
                <h3 className="text-sm font-bold text-[#172235] mt-1.5">
                  {selectedRule.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRule(null)}
                className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172235] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs flex-1">
              <div>
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase mb-1">Standard Clause Description</div>
                <p className="text-[11.5px] text-[#172235] leading-relaxed bg-[#F6F8FA] p-3 rounded-lg border border-[#CAD5E2]">
                  {selectedRule.description}
                </p>
              </div>

              <div>
                <div className="text-[10px] font-mono font-bold text-[#52647A] uppercase mb-1">Rule Implementation Metadata</div>
                <div className="bg-[#EDF2F7] p-3 rounded-lg border border-[#CAD5E2] space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Rule Code:</span>
                    <span className="font-bold text-[#2563EB]">{selectedRule.rule_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">Test Category:</span>
                    <span className="font-bold text-[#172235]">{selectedRule.test_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52647A]">MPE Formula:</span>
                    <span className="font-bold text-[#159A72]">{selectedRule.mpe_formula || "Table 6 Piecewise"}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/rules/sandbox"
                  className="w-full flex items-center justify-between p-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg text-xs transition-all shadow-sm hover:scale-[1.02]"
                >
                  <span>Test this rule in Calculation Sandbox</span>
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
