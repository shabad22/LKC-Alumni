"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/alumni", label: "Alumni records" },
  { href: "/admin/import", label: "Import data" },
  { href: "/admin/users", label: "Admin accounts" },
  { href: "/admin/storage", label: "Media storage" },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="admin-navigation flex gap-2 overflow-x-auto pb-1 lg:grid lg:overflow-visible" aria-label="Admin navigation">
      {items.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`admin-navigation-link ${active ? "admin-navigation-link-active" : ""}`}
            href={href}
            key={href}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
