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

export function AdminNavigation({ isPrimaryAdmin }: { isPrimaryAdmin: boolean }) {
  const pathname = usePathname();
  const visibleItems = items.filter(({ href }) =>
    isPrimaryAdmin || (href !== "/admin/users" && href !== "/admin/storage"),
  );

  return (
    <nav className="admin-navigation flex gap-2 overflow-x-auto pb-1 lg:grid lg:overflow-visible" aria-label="Admin navigation">
      {visibleItems.map(({ href, label }) => {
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
