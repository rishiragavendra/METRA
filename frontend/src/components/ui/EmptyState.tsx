"use client";

import React from "react";
import Link from "next/link";
import { LucideIcon, FolderSearch } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = FolderSearch,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`p-8 text-center bg-white rounded-lg border border-[#CAD5E2] space-y-3 ${className}`}>
      <div className="w-12 h-12 rounded-full bg-[#F6F8FA] border border-[#CAD5E2] text-[#52647A] flex items-center justify-center mx-auto shadow-subtle">
        <Icon className="w-6 h-6 text-[#2563EB]" />
      </div>
      <div className="max-w-md mx-auto space-y-1">
        <h3 className="font-bold text-xs text-[#172033] uppercase tracking-wider">
          {title}
        </h3>
        <p className="text-[11.5px] text-[#52647A] leading-relaxed">
          {description}
        </p>
      </div>
      {(actionLabel && (actionHref || onAction)) && (
        <div className="pt-2">
          {actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-all hover:scale-[1.02]"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-md shadow-sm transition-all hover:scale-[1.02]"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
