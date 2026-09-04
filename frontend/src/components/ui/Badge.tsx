"use client";

import React from "react";

export type BadgeVariant =
  | "fit"
  | "notfit"
  | "pass"
  | "fail"
  | "blocked"
  | "flagged"
  | "review"
  | "mismatch"
  | "blue"
  | "purple"
  | "teal"
  | "neutral"
  | "admin"
  | "factory"
  | "tech"
  | "reviewer"
  | "approver";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}

const VARIANT_MAP: Record<BadgeVariant, { css: string; dotColor?: string }> = {
  fit: { css: "bg-[#E6F7F6] text-[#0F9F95] border border-[#99E2DC]", dotColor: "bg-[#0F9F95]" },
  pass: { css: "bg-[#E8F7F0] text-[#159A72] border border-[#6EE7B7]", dotColor: "bg-[#159A72]" },
  notfit: { css: "bg-[#FDECEC] text-[#C94B4B] border border-[#FCA5A5]", dotColor: "bg-[#C94B4B]" },
  fail: { css: "bg-[#FDECEC] text-[#C94B4B] border border-[#FCA5A5]", dotColor: "bg-[#C94B4B]" },
  blocked: { css: "bg-[#FDECEC] text-[#C94B4B] border border-[#FCA5A5]", dotColor: "bg-[#C94B4B]" },
  flagged: { css: "bg-[#FEF7EB] text-[#D89018] border border-[#FCD34D]", dotColor: "bg-[#D89018]" },
  review: { css: "bg-[#FFF7ED] text-[#C2410C] border border-[#FDBA74]", dotColor: "bg-[#C2410C]" },
  mismatch: { css: "bg-[#F3EEFE] text-[#7657C7] border border-[#C4B5FD]", dotColor: "bg-[#7657C7]" },
  purple: { css: "bg-[#F3EEFE] text-[#7657C7] border border-[#C4B5FD]", dotColor: "bg-[#7657C7]" },
  teal: { css: "bg-[#E6F7F6] text-[#0F9F95] border border-[#99E2DC]", dotColor: "bg-[#0F9F95]" },
  blue: { css: "bg-[#EBF2FF] text-[#2563EB] border border-[#93C5FD]", dotColor: "bg-[#2563EB]" },
  neutral: { css: "bg-[#EDF2F7] text-[#52647A] border border-[#CAD5E2]", dotColor: "bg-[#8491A3]" },
  admin: { css: "bg-[#101B2D] text-white border border-[#223650]", dotColor: "bg-[#2563EB]" },
  factory: { css: "bg-[#FEF7EB] text-[#D89018] border border-[#FCD34D]", dotColor: "bg-[#D89018]" },
  tech: { css: "bg-[#EBF2FF] text-[#2563EB] border border-[#93C5FD]", dotColor: "bg-[#2563EB]" },
  reviewer: { css: "bg-[#F3EEFE] text-[#7657C7] border border-[#C4B5FD]", dotColor: "bg-[#7657C7]" },
  approver: { css: "bg-[#E8F7F0] text-[#159A72] border border-[#6EE7B7]", dotColor: "bg-[#159A72]" },
};

export function Badge({ variant = "neutral", children, dot = false, className = "" }: BadgeProps) {
  const config = VARIANT_MAP[variant] || VARIANT_MAP.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-tight select-none shadow-subtle ${config.css} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor || "bg-current"}`} />}
      {children}
    </span>
  );
}
