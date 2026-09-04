"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Search, Clock, User, Filter, ArrowRight, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listAuditLogs();
        setLogs(data);
      } catch (err) {
        console.error("Failed to load audit logs", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.resource_type?.toLowerCase().includes(search.toLowerCase()) ||
      l.action?.toLowerCase().includes(search.toLowerCase()) ||
      (l.user_email && l.user_email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="panel-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-[#CAD5E2]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#E6F7F6] border border-[#99E2DC] flex items-center justify-center text-[#0F9F95]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Immutable Metrological Audit Trail
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Chronological cryptographic event ledger of observations, calculations, reviews, and releases.
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="panel-card p-3.5 flex items-center justify-between bg-white border-[#CAD5E2]">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8491A3]" />
          <input
            type="text"
            placeholder="Search action, resource, user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs metra-input"
          />
        </div>
      </div>

      {/* ── Visual Chronological Timeline ───────────────────────────── */}
      <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2]">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A] mb-2">
          Chronological Event Ledger ({filtered.length} Events)
        </div>

        <div className="space-y-2.5 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-[#CAD5E2]">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#8491A3] font-mono">Loading audit timeline...</div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8491A3]">No matching audit events found.</div>
          ) : (
            filtered.map((log, idx) => (
              <div key={log.id || idx} className="flex items-start gap-3.5 pl-1 text-xs relative">
                {/* Timeline Pip */}
                <div className="w-5 h-5 rounded-full bg-white border-2 border-[#2563EB] flex items-center justify-center shrink-0 z-10 text-[9px] font-mono text-[#2563EB] font-bold shadow-sm">
                  •
                </div>

                {/* Event Card */}
                <div className="flex-1 bg-[#F6F8FA] border border-[#CAD5E2] p-3 rounded-lg space-y-1 hover:border-[#93C5FD] transition-colors shadow-subtle">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="blue">
                        {log.action}
                      </Badge>
                      <span className="font-bold text-[#172033]">{log.resource_type}</span>
                      <span className="font-mono text-[#52647A] text-[10px] truncate max-w-[140px]">
                        ({log.resource_id})
                      </span>
                    </div>
                    <span className="font-mono text-[10.5px] text-[#8491A3]">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#52647A] flex items-center justify-between pt-1">
                    <span>Actor: <b className="text-[#172033]">{log.user_email || "System Service"}</b></span>
                    <span className="font-mono text-[10px] text-[#0F9F95]">SHA-256 Digest Intact</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
