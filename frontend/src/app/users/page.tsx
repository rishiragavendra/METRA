"use client";

import { useEffect, useState } from "react";
import { Users, ShieldCheck, UserCheck, Lock, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { User } from "@/types";
import { Badge, BadgeVariant } from "@/components/ui/Badge";

const ROLES_INFO = [
  { role: "ADMIN", title: "Central Metrology Admin", desc: "Full governance, ruleset management, user RBAC provisioning.", badge: "admin" as BadgeVariant },
  { role: "FACTORY_ENGINEER", title: "Factory Quality Engineer", desc: "Production line screening, pre-evaluation observations.", badge: "factory" as BadgeVariant },
  { role: "LAB_TECHNICIAN", title: "Laboratory Technician", desc: "Formal OIML R 76-2 tests, ΔL observation entries.", badge: "tech" as BadgeVariant },
  { role: "LAB_REVIEWER", title: "Quality Reviewer", desc: "Mathematical check, MPE compliance verification, return to draft.", badge: "reviewer" as BadgeVariant },
  { role: "APPROVER", title: "Authorized Signatory", desc: "Cryptographic signature sealing, public report release.", badge: "approver" as BadgeVariant },
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.listUsers();
        setUsers(data);
      } catch (err) {
        console.error("Failed to load users", err);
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
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
              Users &amp; Role-Based Access Governance (RBAC)
            </h1>
            <div className="text-[10.5px] text-[#52647A]">
              Segregation of duties between testing, review, and authorized signature release.
            </div>
          </div>
        </div>
      </div>

      {/* Role Matrix Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {ROLES_INFO.map((r) => (
          <div key={r.role} className="panel-card p-3.5 space-y-1.5 bg-white border-[#CAD5E2] flex flex-col justify-between">
            <div>
              <Badge variant={r.badge} dot>
                {r.role}
              </Badge>
              <div className="font-bold text-xs text-[#172033] mt-2">{r.title}</div>
              <div className="text-[10.5px] text-[#52647A] mt-1 leading-relaxed">{r.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="panel-card overflow-hidden border-[#CAD5E2] bg-white">
        <div className="px-4 py-3 border-b border-[#CAD5E2] bg-[#F6F8FA]">
          <span className="font-bold text-xs text-[#172033] uppercase tracking-wider">
            Active System Personas &amp; Credentials
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="metra-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Assigned Role</th>
                <th>Organization / Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-[#8491A3] text-xs">
                    Loading users...
                  </td>
                </tr>
              ) : (users.length > 0 ? users : [
                { id: "1", full_name: "Dr. Vikram Seth", email: "admin@metra.gov.in", role: "ADMIN", organization_name: "National Metrology Institute" },
                { id: "2", full_name: "Ananya Sharma", email: "reviewer@metra.gov.in", role: "LAB_REVIEWER", organization_name: "Accredited Lab Directorate" },
                { id: "3", full_name: "Rajesh Kumar", email: "tech@metra.gov.in", role: "LAB_TECHNICIAN", organization_name: "Testing Section A" },
                { id: "4", full_name: "Sanjay Verma", email: "factory@acmeweigh.com", role: "FACTORY_ENGINEER", organization_name: "Acme Weighing Ltd." },
                { id: "5", full_name: "Director General", email: "approver@metra.gov.in", role: "APPROVER", organization_name: "Legal Metrology Authority" }
              ]).map((u: any) => (
                <tr key={u.id}>
                  <td className="font-bold text-[#172033] text-xs">{u.full_name}</td>
                  <td className="font-mono text-[#52647A] text-xs">{u.email}</td>
                  <td>
                    <Badge variant="blue">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="text-[#172033] text-xs">{u.organization_name || u.department || "National Metrology Lab"}</td>
                  <td>
                    <Badge variant="fit" dot>
                      ACTIVE
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
