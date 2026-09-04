"use client";

import { Settings, ShieldCheck, Database, Lock, Server, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              System Configuration &amp; Metrological Parameters
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Engine version locks, cryptographic SHA-256 storage, and regulatory authority profile.
            </div>
          </div>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#159A72]" />
            <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              OIML Ruleset Lock
            </span>
          </div>
          <div className="bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2] space-y-2 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#52647A]">Active Standard:</span>
              <span className="font-bold text-[#172033]">OIML R 76-1:2006 (E)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52647A]">Engine Version:</span>
              <span className="font-bold text-[#2563EB]">v1.0.0-PROD</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52647A]">Lock Status:</span>
              <Badge variant="fit" dot>IMMUTABLE</Badge>
            </div>
          </div>
        </div>

        <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#2563EB]" />
            <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Database &amp; SHA-256 Vault Health
            </span>
          </div>
          <div className="bg-[#F6F8FA] p-3.5 rounded-lg border border-[#CAD5E2] space-y-2 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#52647A]">Storage Engine:</span>
              <span className="font-bold text-[#172033]">SQLite / PostgreSQL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52647A]">Audit Partition:</span>
              <span className="font-bold text-[#159A72]">ONLINE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52647A]">Evidence Vault:</span>
              <Badge variant="fit" dot>SHA-256 VERIFIED</Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
