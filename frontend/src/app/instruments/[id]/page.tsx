"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Scale,
  Calendar,
  Layers,
  FileCheck,
  ShieldAlert,
  Clock,
  Camera,
  LineChart,
  History,
  CheckCircle,
  AlertTriangle,
  FileText,
  Cpu,
  ArrowRight,
  ArrowLeft,
  Activity,
  Factory,
  FlaskConical,
  Award,
  KeyRound,
  Download,
  ExternalLink,
  ShieldCheck,
  Lock,
  QrCode,
} from "lucide-react";
import { api } from "@/lib/api";
import { Instrument } from "@/types";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const ALL_11_TABS = [
  { id: "overview", label: "Overview", icon: Scale },
  { id: "technical", label: "Technical Specs", icon: Cpu },
  { id: "factory_history", label: "Factory History", icon: Factory },
  { id: "lab_history", label: "Lab History", icon: FlaskConical },
  { id: "calibration", label: "Calibration", icon: Award },
  { id: "components", label: "Components & HW", icon: Layers },
  { id: "evidence", label: "Evidence Vault", icon: Camera },
  { id: "reports", label: "Reports & QR", icon: FileCheck },
  { id: "quality_intel", label: "Quality Intel", icon: LineChart },
  { id: "risk_assessment", label: "Risk Assessment", icon: ShieldAlert },
  { id: "audit_trail", label: "Audit Trail", icon: History },
];

export default function InstrumentPassportPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const instrumentId = resolvedParams.id;

  const [passport, setPassport] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getInstrumentPassport(instrumentId);
        setPassport(data);
      } catch (err) {
        console.error("Failed to load passport", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [instrumentId]);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-[#8491A3] font-mono">
        Loading Digital Instrument Passport Telemetry...
      </div>
    );
  }

  if (!passport) {
    return (
      <div className="p-12 text-center text-xs text-[#8491A3] font-mono">
        Instrument passport record not found.
      </div>
    );
  }

  const breadcrumbs = [
    { label: "Instruments Registry", href: "/instruments" },
    { label: passport.instrument_id || "Passport" },
  ];

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Breadcrumbs items={breadcrumbs} />
        <Link
          href="/instruments"
          className="inline-flex items-center gap-1 text-xs text-[#52647A] hover:text-[#2563EB] font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Registry
        </Link>
      </div>

      {/* ── 1. Top Passport Header Banner (Medium Navy Accent #18283D) ─ */}
      <div className="panel-navy bg-grid-navy p-5 shadow-sm relative overflow-hidden bg-[#18283D] border-[#223650]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-lg bg-[#223650] border border-[#2563EB]/40 text-[#60A5FA] flex items-center justify-center font-bold shrink-0 shadow-sm">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-[#0F9F95] bg-[#0F9F95]/20 border border-[#0F9F95]/40 px-2.5 py-0.5 rounded">
                  {passport.instrument_id}
                </span>
                <Badge
                  variant={
                    passport.status === "APPROVED"
                      ? "fit"
                      : passport.status === "HIGH_RISK"
                      ? "flagged"
                      : "blue"
                  }
                  dot
                >
                  {passport.status}
                </Badge>
                {passport.serial_number === "AWS500-DEMO-001" && (
                  <span className="px-2 py-0.5 bg-[#7657C7]/20 text-[#C4B5FD] font-bold text-[10px] rounded border border-[#7657C7]/40 font-mono">
                    GOLDEN REFERENCE BENCHMARK
                  </span>
                )}
              </div>
              <h1 className="text-lg font-bold text-white mt-1">
                {passport.model} · Serial #{passport.serial_number}
              </h1>
              <div className="text-xs text-slate-300 mt-0.5 font-mono text-[11px]">
                Manufacturer: <span className="text-white font-medium">{passport.manufacturer?.name || "Aether Weighing Systems"}</span> · Accuracy Class: <span className="font-mono text-[#60A5FA] font-bold">{passport.accuracy_class}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/lab-tests/${passport.id || 'NAWI-2026-000001'}`}
              className="px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-all hover:scale-[1.02] flex items-center gap-1.5"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Launch Lab Wizard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. The 11-Tab Navigation Strip ───────────────────────────── */}
      <div className="panel-card p-1.5 bg-white border-[#CAD5E2] overflow-x-auto shadow-sm">
        <div className="flex items-center gap-1 min-w-[760px]">
          {ALL_11_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all shrink-0 ${
                  active
                    ? "bg-[#101B2D] text-white shadow-sm"
                    : "text-[#52647A] hover:text-[#172235] hover:bg-[#EDF2F7]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#0F9F95]" : "text-[#8491A3]"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 3. Tab Content Switcher ───────────────────────────────────── */}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {/* Operating Capacity Gauge Bar */}
          <div className="panel-card p-5 space-y-3 bg-white border-[#CAD5E2]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#172033] text-[11px] uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                Operating Capacity &amp; Scale Envelope (Min to Max)
              </span>
              <span className="font-mono text-[#52647A] text-[11px]">
                Max: <b className="text-[#172033]">{passport.max_capacity} {passport.unit}</b> · e = <b className="text-[#2563EB]">{passport.verification_scale_interval} {passport.unit}</b>
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="w-full h-4 bg-[#EDF2F7] rounded-md overflow-hidden flex border border-[#CAD5E2] relative">
                <div className="w-[5%] bg-slate-300" title="Dead load / Zero track" />
                <div className="w-[95%] bg-[#2563EB]/20 relative">
                  <div className="absolute left-[30%] top-0 bottom-0 w-1 bg-[#2563EB]" title="1/3 Max Eccentricity load" />
                  <div className="absolute left-[50%] top-0 bottom-0 w-1 bg-[#159A72]" title="1/2 Max Repeatability load" />
                </div>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[#52647A]">
                <span>Min: {passport.min_capacity || "2.0"} {passport.unit}</span>
                <span>1/3 Max: {(passport.max_capacity / 3).toFixed(1)} {passport.unit}</span>
                <span>1/2 Max: {(passport.max_capacity / 2).toFixed(1)} {passport.unit}</span>
                <span>Max: {passport.max_capacity} {passport.unit} (+9e cutoff)</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
              <div className="text-[10px] font-mono font-bold uppercase text-[#52647A]">Scale Divisions (n)</div>
              <div className="text-xl font-bold font-mono text-[#172033] mt-1">{passport.scale_interval_count?.toLocaleString() || "5,000"}</div>
              <div className="text-[10px] text-[#52647A] mt-0.5">n = Max / e</div>
            </div>
            <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
              <div className="text-[10px] font-mono font-bold uppercase text-[#52647A]">Load Cell Batch</div>
              <div className="text-xl font-bold font-mono text-[#D89018] mt-1">{passport.load_cell_batch || "LC-BATCH-17"}</div>
              <div className="text-[10px] text-[#52647A] mt-0.5">Torque checked</div>
            </div>
            <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
              <div className="text-[10px] font-mono font-bold uppercase text-[#52647A]">Firmware Version</div>
              <div className="text-xl font-bold font-mono text-[#2563EB] mt-1">{passport.firmware_version || "v2.4.1"}</div>
              <div className="text-[10px] text-[#159A72] font-semibold mt-0.5">● Certified Build</div>
            </div>
            <div className="panel-card p-3.5 bg-white border-[#CAD5E2]">
              <div className="text-[10px] font-mono font-bold uppercase text-[#52647A]">Operational Fitness</div>
              <div className="text-xl font-bold font-mono text-[#159A72] mt-1">FIT (Class III)</div>
              <div className="text-[10px] text-[#52647A] mt-0.5">Industrial &amp; Commercial</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TECHNICAL SPECS */}
      {activeTab === "technical" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="font-bold text-xs text-[#172033] uppercase tracking-wider border-b border-[#EDF2F7] pb-2">
            Metrological Technical Parameters (OIML R 76-1:2006)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#F6F8FA] p-4 rounded-lg border border-[#CAD5E2] space-y-2 font-mono text-[11px]">
              <div className="flex justify-between"><span className="text-[#52647A]">Accuracy Class:</span><span className="font-bold text-[#172033]">{passport.accuracy_class}</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Max Capacity (Max):</span><span className="font-bold text-[#172033]">{passport.max_capacity} {passport.unit}</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Min Capacity (Min):</span><span className="font-bold text-[#172033]">{passport.min_capacity || "2.0"} {passport.unit}</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Scale Interval (e):</span><span className="font-bold text-[#2563EB]">{passport.verification_scale_interval} {passport.unit}</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Actual Scale Interval (d):</span><span className="font-bold text-[#172033]">{passport.verification_scale_interval} {passport.unit}</span></div>
            </div>
            <div className="bg-[#F6F8FA] p-4 rounded-lg border border-[#CAD5E2] space-y-2 font-mono text-[11px]">
              <div className="flex justify-between"><span className="text-[#52647A]">Tare Mechanism:</span><span className="font-bold text-[#172033]">Subtractive (Max T = -100kg)</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Zero Tracking Range:</span><span className="font-bold text-[#172033]">±4% Max</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Thermal Limits:</span><span className="font-bold text-[#172033]">-10°C to +40°C</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Power Voltage:</span><span className="font-bold text-[#172033]">230V AC ±10%, 50Hz</span></div>
              <div className="flex justify-between"><span className="text-[#52647A]">Platter Dimensions:</span><span className="font-bold text-[#172033]">600mm × 800mm (Stainless)</span></div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FACTORY HISTORY */}
      {activeTab === "factory_history" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="font-bold text-xs text-[#172033] uppercase tracking-wider border-b border-[#EDF2F7] pb-2">
            Manufacturing Line Pre-Evaluation Logs
          </div>
          <table className="metra-table">
            <thead>
              <tr>
                <th>Batch #</th>
                <th>Station</th>
                <th>Pre-Screening Type</th>
                <th>Max Observed Error</th>
                <th>Result</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-mono font-bold text-[#D89018]">LC-BATCH-17</td>
                <td>Line-1 · Station-3</td>
                <td>Repeatability Pre-check</td>
                <td className="font-mono text-[#159A72] font-bold">+0.038 kg</td>
                <td><Badge variant="pass">PASSED</Badge></td>
                <td className="font-mono text-[#8491A3]">2026-08-20 09:14</td>
              </tr>
              <tr>
                <td className="font-mono font-bold text-[#D89018]">LC-BATCH-17</td>
                <td>Line-1 · Station-2</td>
                <td>Corner Trimming Initial</td>
                <td className="font-mono text-[#D89018] font-bold">+0.048 kg</td>
                <td><Badge variant="flagged">TRIMMED</Badge></td>
                <td className="font-mono text-[#8491A3]">2026-08-20 08:32</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: LAB HISTORY */}
      {activeTab === "lab_history" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="font-bold text-xs text-[#172033] uppercase tracking-wider border-b border-[#EDF2F7] pb-2">
            Formal Accredited Laboratory Evaluation Sessions
          </div>
          <table className="metra-table">
            <thead>
              <tr>
                <th>Session Code</th>
                <th>Standard</th>
                <th>Ambient</th>
                <th>Corrected Ec</th>
                <th>MPE Limit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-mono font-bold text-[#2563EB]">NAWI-2026-000001</td>
                <td>OIML R 76-1:2006</td>
                <td className="font-mono">20.4°C / 51%</td>
                <td className="font-mono text-[#159A72] font-bold">+0.0420 kg</td>
                <td className="font-mono">±0.0500 kg</td>
                <td><Badge variant="fit">APPROVED</Badge></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: CALIBRATION */}
      {activeTab === "calibration" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="font-bold text-xs text-[#172033] uppercase tracking-wider border-b border-[#EDF2F7] pb-2">
            Traceable Calibration Standards &amp; Expiry
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#52647A]">Standard Class</div>
              <div className="text-sm font-bold text-[#172033]">OIML Class M1 Weights</div>
              <div className="text-[10px] text-[#52647A]">Certificate #NPL-CAL-2026-88</div>
            </div>
            <div className="p-3 bg-[#E8F7F0] border border-[#6EE7B7] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#159A72]">Calibration Status</div>
              <div className="text-sm font-bold text-[#159A72]">Valid &amp; Traceable</div>
              <div className="text-[10px] text-[#065F46]">Expiry: 2027-08-15 (355 days)</div>
            </div>
            <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#52647A]">Traceability Chain</div>
              <div className="text-sm font-bold text-[#172033]">National Physical Lab</div>
              <div className="text-[10px] text-[#52647A]">Unbroken SI Traceability</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: COMPONENTS & HW */}
      {activeTab === "components" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="font-bold text-xs text-[#172033] uppercase tracking-wider border-b border-[#EDF2F7] pb-2">
            Hardware Bill of Materials &amp; Batch Traceability
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1.5 font-mono">
              <div className="font-bold text-[#172033] text-xs">Load-Cell Assembly</div>
              <div className="text-[11px] text-[#52647A]">Model: <b className="text-[#172033]">{passport.load_cell_model || "LC-AWS-500K"}</b></div>
              <div className="text-[11px] text-[#52647A]">Batch: <b className="text-[#D89018]">{passport.load_cell_batch || "LC-BATCH-17"}</b></div>
              <div className="text-[10px] text-[#159A72]">Strain Gauge Sensitivity: 2.0 mV/V</div>
            </div>
            <div className="p-3.5 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1.5 font-mono">
              <div className="font-bold text-[#172033] text-xs">Mainboard Controller (PCB)</div>
              <div className="text-[11px] text-[#52647A]">Revision: <b className="text-[#172033]">{passport.pcb_version || "REV-C3"}</b></div>
              <div className="text-[11px] text-[#52647A]">Firmware: <b className="text-[#2563EB]">{passport.firmware_version || "v2.4.1"}</b></div>
              <div className="text-[10px] text-[#159A72]">24-Bit ADC Delta-Sigma</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: EVIDENCE VAULT */}
      {activeTab === "evidence" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2">
            <div className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Linked Regulatory Evidence Files (SHA-256 Vault)
            </div>
            <Link href="/evidence" className="text-[#2563EB] font-semibold text-xs hover:underline flex items-center gap-1">
              Open Evidence Vault <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#2563EB] font-bold">NAMEPLATE_PHOTO</div>
              <div className="font-bold text-[#172033]">Markings &amp; Inscriptions</div>
              <div className="text-[9.5px] font-mono text-[#8491A3] truncate">e3b0c44298fc1c149afbf4c8996fb924...</div>
            </div>
            <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#2563EB] font-bold">SEAL_IMAGE</div>
              <div className="font-bold text-[#172033]">Lead Seal &amp; Lockout Verification</div>
              <div className="text-[9.5px] font-mono text-[#8491A3] truncate">4f53cda18c2baa0c0354bb5f9a3ecbe5...</div>
            </div>
            <div className="p-3 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg space-y-1">
              <div className="text-[10px] font-mono text-[#2563EB] font-bold">CALIBRATION_CERT</div>
              <div className="font-bold text-[#172033]">Class M1 Reference Weight Certificate</div>
              <div className="text-[9.5px] font-mono text-[#8491A3] truncate">98234abcf291884dcfe110034a781290...</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: REPORTS & QR */}
      {activeTab === "reports" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2">
            <div className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Issued OIML R 76-2 Test Reports
            </div>
            <Link href="/reports" className="text-[#2563EB] font-semibold text-xs hover:underline flex items-center gap-1">
              Reports Repository <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-4 bg-[#F6F8FA] border border-[#CAD5E2] rounded-lg flex items-center justify-between">
            <div>
              <div className="font-mono font-bold text-[#2563EB] text-sm">REP-2026-000001</div>
              <div className="font-bold text-[#172033] mt-0.5">OIML R 76-2 Pattern Evaluation Report</div>
              <div className="text-[11px] text-[#52647A] font-mono mt-0.5">Signed by: Director General (Authorized Signatory)</div>
            </div>
            <Link
              href="/reports/verify/1"
              className="px-3.5 py-1.5 bg-[#0F9F95] hover:bg-[#0B7C74] text-white font-semibold rounded text-xs inline-flex items-center gap-1.5 transition-all shadow-subtle hover:scale-[1.02]"
            >
              <QrCode className="w-3.5 h-3.5" /> View Public QR Seal
            </Link>
          </div>
        </div>
      )}

      {/* TAB 9: QUALITY INTEL */}
      {activeTab === "quality_intel" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2">
            <div className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Platter Eccentricity &amp; Repeatability Spread Intelligence
            </div>
            <Link href="/quality-intelligence" className="text-[#2563EB] font-semibold text-xs hover:underline flex items-center gap-1">
              Quality Analytics Hub <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3 p-4 bg-[#F6F8FA] rounded-lg border border-[#CAD5E2] text-center font-mono">
            <div className="p-3 bg-white rounded border border-[#CAD5E2]">
              <div className="text-[10px] text-[#52647A]">FL Corner</div>
              <div className="text-sm font-bold text-[#159A72] mt-1">+14.2 g</div>
            </div>
            <div className="p-3 bg-white rounded border border-[#CAD5E2]">
              <div className="text-[10px] text-[#52647A]">Center (Ref)</div>
              <div className="text-sm font-bold text-[#159A72] mt-1">+6.5 g</div>
            </div>
            <div className="p-3 bg-white rounded border border-[#CAD5E2]">
              <div className="text-[10px] text-[#52647A]">FR Corner</div>
              <div className="text-sm font-bold text-[#159A72] mt-1">+16.8 g</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 10: RISK ASSESSMENT */}
      {activeTab === "risk_assessment" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2">
            <div className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Automated Risk Scoring &amp; Anomaly Classification
            </div>
            <Link href="/risk-investigations" className="text-[#D89018] font-semibold text-xs hover:underline flex items-center gap-1">
              RCA Investigations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-4 bg-[#FEF7EB] border border-[#FCD34D] rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#92400E] text-xs">Overall Risk Rating: LOW (Score: 18 / 100)</span>
              <Badge variant="fit" dot>ACCEPTABLE RISK</Badge>
            </div>
            <p className="text-[11.5px] text-[#78350F] leading-relaxed">
              No historical drift anomalies detected. All repeatability points are below 50% of the maximum permissible error threshold.
            </p>
          </div>
        </div>
      )}

      {/* TAB 11: AUDIT TRAIL */}
      {activeTab === "audit_trail" && (
        <div className="panel-card p-5 space-y-4 bg-white border-[#CAD5E2] text-xs">
          <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-2">
            <div className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Immutable Lifecycle Event Log for this Instrument
            </div>
            <Link href="/audit-trail" className="text-[#2563EB] font-semibold text-xs hover:underline flex items-center gap-1">
              Full Audit Ledger <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2 font-mono text-[11px]">
            <div className="p-3 bg-[#F6F8FA] rounded border border-[#CAD5E2] flex justify-between items-center">
              <div>
                <span className="text-[#2563EB] font-bold">INSTRUMENT_REGISTERED</span> · Passport Created
              </div>
              <span className="text-[#8491A3]">2026-08-15 10:00:00</span>
            </div>
            <div className="p-3 bg-[#F6F8FA] rounded border border-[#CAD5E2] flex justify-between items-center">
              <div>
                <span className="text-[#D89018] font-bold">FACTORY_PRETEST_COMPLETED</span> · Batch Screened
              </div>
              <span className="text-[#8491A3]">2026-08-20 09:14:00</span>
            </div>
            <div className="p-3 bg-[#F6F8FA] rounded border border-[#CAD5E2] flex justify-between items-center">
              <div>
                <span className="text-[#159A72] font-bold">REPORT_RELEASED</span> · Certified by Approver
              </div>
              <span className="text-[#8491A3]">2026-08-22 14:30:00</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
