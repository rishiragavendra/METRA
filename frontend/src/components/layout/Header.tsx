"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Search,
  ChevronDown,
  LayoutDashboard,
  ActivitySquare,
  Scale,
  Factory,
  FlaskConical,
  BookOpen,
  Calculator,
  Camera,
  FileCheck,
  LineChart,
  AlertTriangle,
  ArrowRightLeft,
  Users,
  ShieldCheck,
  Settings as SettingsIcon,
  ShieldAlert,
} from "lucide-react";
import { api, setAuthToken } from "@/lib/api";

const ROLES = [
  { label: "Director S. K. Verma", subtitle: "Admin · Central Metrology", email: "admin@nawismarttest.gov.in", role: "ADMIN" },
  { label: "Factory Engineer", subtitle: "Aether Weighing Instruments", email: "factory@aetherweighing.com", role: "FACTORY_ENGINEER" },
  { label: "Lab Technician", subtitle: "NPL India · Testing Division", email: "technician@nplindia.org", role: "LAB_TECHNICIAN" },
  { label: "Lab Reviewer", subtitle: "NPL India · Quality Review", email: "reviewer@nplindia.org", role: "LAB_REVIEWER" },
  { label: "Approver (Signatory)", subtitle: "NPL India · Authorization", email: "approver@nplindia.org", role: "APPROVER" },
];

const PAGE_TITLES: Record<string, { title: string; icon: any }> = {
  "/": { title: "Executive Operations Overview", icon: LayoutDashboard },
  "/operations": { title: "Metrology Operations Workspace", icon: ActivitySquare },
  "/instruments": { title: "Digital Instruments Registry", icon: Scale },
  "/factory-tests": { title: "Factory Testing & Pre-Evaluation", icon: Factory },
  "/lab-tests": { title: "Laboratory Evaluation Sessions", icon: FlaskConical },
  "/rules": { title: "Standards & Rules Engine", icon: BookOpen },
  "/rules/sandbox": { title: "Calculation Sandbox", icon: Calculator },
  "/evidence": { title: "Evidence Vault (SHA-256)", icon: Camera },
  "/reports": { title: "Reports Repository", icon: FileCheck },
  "/quality-intelligence": { title: "Quality Intelligence & Anomaly Analytics", icon: LineChart },
  "/risk-investigations": { title: "Risk & Root-Cause Investigations", icon: AlertTriangle },
  "/digital-handoff": { title: "Digital Test Package Handoff", icon: ArrowRightLeft },
  "/users": { title: "Users & RBAC Governance", icon: Users },
  "/audit-trail": { title: "Immutable Audit Trail", icon: ShieldCheck },
  "/settings": { title: "System Configuration", icon: SettingsIcon },
  "/edge-cases": { title: "Edge Case Assurance Map", icon: ShieldAlert },
};

function getPageInfo(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.entries(PAGE_TITLES).find(
    ([key]) => key !== "/" && pathname.startsWith(key)
  );
  return match ? match[1] : { title: "NAWI SMARTTEST", icon: LayoutDashboard };
}

export default function Header() {
  const pathname = usePathname();
  const pageInfo = getPageInfo(pathname);
  const PageIcon = pageInfo.icon;

  const [currentUser, setCurrentUser] = useState<any>({
    full_name: "Director S. K. Verma",
    role: "ADMIN",
    email: "admin@nawismarttest.gov.in",
  });
  const [roleOpen, setRoleOpen] = useState(false);

  const handleRoleChange = async (email: string) => {
    setRoleOpen(false);
    try {
      const res = await api.login({ email, password: "password123" });
      setAuthToken(res.access_token);
      setCurrentUser({
        full_name: res.full_name,
        role: res.role,
        email: res.email,
      });
      window.location.reload();
    } catch (err) {
      console.error("Failed to switch role", err);
    }
  };

  useEffect(() => {
    api.getMe().then(user => {
      if (user) setCurrentUser(user);
    }).catch(() => {});
  }, []);

  const initials = currentUser?.full_name
    ?.split(" ")
    .slice(0, 2)
    .map((n: string) => n[0])
    .join("") || "U";

  return (
    <header className="h-14 bg-[#F6F8FA] border-b border-[#CAD5E2] px-5 flex items-center justify-between sticky top-0 z-30 select-none shadow-sm">
      {/* Left: Page Identity */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-[#EBF2FF] border border-[#93C5FD] flex items-center justify-center text-[#2563EB]">
          <PageIcon className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-xs font-bold text-[#172235] tracking-tight uppercase">
            {pageInfo.title}
          </h1>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[10px] text-[#0F9F95] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F9F95] pulse-dot-teal" />
              System Healthy
            </span>
            <span className="text-[#CAD5E2]">•</span>
            <span className="text-[10px] text-[#52647A] font-mono">
              OIML R 76-1:2006 (E)
            </span>
          </div>
        </div>
      </div>

      {/* Right: Search + Role Switcher */}
      <div className="flex items-center gap-2.5">
        {/* Search */}
        <div className="hidden md:flex relative w-60">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8491A3]" />
          <input
            type="text"
            placeholder="Search telemetry, serials..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#CAD5E2] rounded-md text-[#172235] placeholder:text-[#8491A3] focus:outline-none focus:border-[#2563EB] transition-all shadow-subtle"
          />
        </div>

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setRoleOpen(!roleOpen)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-md border border-[#CAD5E2] bg-white hover:bg-[#F6F8FA] text-xs text-[#172235] transition-all shadow-subtle"
          >
            <div className="w-6 h-6 rounded bg-[#101B2D] text-white flex items-center justify-center text-[10px] font-bold">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-[#172235] leading-tight">
                {currentUser?.full_name?.split(" ").slice(0, 2).join(" ") || "User"}
              </div>
              <div className="text-[9px] text-[#2563EB] font-mono font-semibold leading-tight">
                {currentUser?.role || "ADMIN"}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#8491A3]" />
          </button>

          {roleOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setRoleOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-white border border-[#CAD5E2] rounded-lg shadow-xl z-50 py-1 overflow-hidden">
                <div className="px-3.5 py-2 border-b border-[#CAD5E2] bg-[#F6F8FA]">
                  <div className="text-[10px] uppercase tracking-wider text-[#52647A] font-bold">
                    Switch Active RBAC Persona
                  </div>
                </div>
                {ROLES.map((r) => (
                  <button
                    key={r.email}
                    onClick={() => handleRoleChange(r.email)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-[#F6F8FA] transition-colors ${
                      currentUser?.email === r.email ? "bg-[#EBF2FF] border-l-[3px] border-[#2563EB]" : ""
                    }`}
                  >
                    <div className="w-6 h-6 rounded bg-[#101B2D] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                      {r.label.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`text-xs font-bold leading-tight truncate ${
                        currentUser?.email === r.email ? "text-[#2563EB]" : "text-[#172235]"
                      }`}>
                        {r.label}
                      </div>
                      <div className="text-[10px] text-[#52647A] leading-tight truncate mt-0.5">{r.subtitle}</div>
                    </div>
                    {currentUser?.email === r.email && (
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
