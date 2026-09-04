"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1.5 text-xs text-[#52647A] font-mono">
      <Link
        href="/"
        className="flex items-center gap-1 hover:text-[#2563EB] transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
      </Link>
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          <ChevronRight className="w-3 h-3 text-[#8491A3]" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#2563EB] transition-colors truncate max-w-[180px]">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#172235] font-semibold truncate max-w-[220px]">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
