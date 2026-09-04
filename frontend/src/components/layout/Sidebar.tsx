"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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
  Sliders,
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: any;
  badge?: string;
  badgeColor?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAVIGATION: NavSection[] = [
  {
    title: "CONTROL CENTER",
    items: [
      { name: "Executive Overview", href: "/", icon: LayoutDashboard },
      { name: "Operations Workspace", href: "/operations", icon: ActivitySquare, badge: "Live", badgeColor: "bg-[#2563EB]/20 text-[#60A5FA] border border-[#2563EB]/40" },
    ],
  },
  {
    title: "INSTRUMENTS & TESTING",
    items: [
      { name: "Instruments Registry", href: "/instruments", icon: Scale },
      { name: "Factory Testing", href: "/factory-tests", icon: Factory },
      { name: "Laboratory Testing", href: "/lab-tests", icon: FlaskConical, badge: "OIML", badgeColor: "bg-[#0F9F95]/20 text-[#2DD4BF] border border-[#0F9F95]/40" },
    ],
  },
  {
    title: "STANDARDS & CALCULATION",
    items: [
      { name: "Standards & Rules", href: "/rules", icon: BookOpen },
      { name: "Calculation Sandbox", href: "/rules/sandbox", icon: Calculator },
    ],
  },
  {
    title: "EVIDENCE & REPORTING",
    items: [
      { name: "Evidence Vault", href: "/evidence", icon: Camera },
      { name: "Reports Repository", href: "/reports", icon: FileCheck },
      { name: "Digital Handoff", href: "/digital-handoff", icon: ArrowRightLeft },
    ],
  },
  {
    title: "QUALITY & ASSURANCE",
    items: [
      { name: "Quality Intelligence", href: "/quality-intelligence", icon: LineChart },
      { name: "Risk & Investigations", href: "/risk-investigations", icon: AlertTriangle },
      { name: "Edge Cases Assurance", href: "/edge-cases", icon: ShieldAlert, badge: "18", badgeColor: "bg-[#7657C7]/20 text-[#C4B5FD] border border-[#7657C7]/40" },
    ],
  },
  {
    title: "GOVERNANCE",
    items: [
      { name: "Users & RBAC", href: "/users", icon: Users },
      { name: "Audit Trail", href: "/audit-trail", icon: ShieldCheck },
      { name: "Settings", href: "/settings", icon: SettingsIcon },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-[250px] bg-[#101B2D] border-r border-[#223650] flex flex-col shrink-0 h-screen sticky top-0 select-none z-40">
      {/* Brand Header */}
      <div className="h-14 px-4 border-b border-[#223650] flex items-center justify-between bg-[#101B2D]">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded bg-[#18283D] border border-[#2563EB]/40 flex items-center justify-center text-[#60A5FA] font-mono font-bold text-xs shadow-sm">
            M
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-white tracking-wider">
                NAWI SMARTTEST
              </span>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#0F9F95]/20 text-[#2DD4BF] border border-[#0F9F95]/40">
                METRA
              </span>
            </div>
            <div className="text-[9.5px] font-mono text-[#8491A3]">
              OIML R 76-1/2 · SIH26035
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAVIGATION.map((section) => (
          <div key={section.title} className="space-y-1">
            <div className="px-2.5 text-[9px] font-mono font-bold tracking-wider text-[#8491A3] uppercase">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-all relative ${
                      active
                        ? "bg-[#18283D] text-white shadow-sm font-semibold border-l-2 border-l-[#2563EB]"
                        : "text-[#CAD5E2] hover:text-white hover:bg-[#18283D]/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? "text-[#2563EB]" : "text-[#8491A3] group-hover:text-white"
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                          item.badgeColor || "bg-[#18283D] text-[#8491A3]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-[#223650] bg-[#101B2D] space-y-2">
        <div className="flex items-center justify-between text-[10.5px]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#159A72] pulse-dot-emerald" />
            <span className="font-mono text-slate-300 font-medium">Core Engine</span>
          </div>
          <span className="font-mono text-[9px] font-bold text-[#0F9F95] bg-[#0F9F95]/10 px-1.5 py-0.5 rounded border border-[#0F9F95]/30">
            R76 v1.0.0
          </span>
        </div>
      </div>
    </aside>
  );
}
