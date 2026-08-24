"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Search, PlusCircle, Package, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/productos/nuevo", label: "Añadir", icon: PlusCircle, isCta: true },
  { href: "/productos", label: "Productos", icon: Package },
  { href: "/estadisticas", label: "Stats", icon: BarChart3 },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navegación principal"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex justify-center">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className="flex flex-col items-center gap-1 px-2 py-2 text-xs font-medium focus-visible:outline-none"
              >
                {item.isCta ? (
                  <motion.span
                    whileTap={{ scale: 0.9 }}
                    className="flex h-11 w-11 -translate-y-3 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft-lg"
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <Icon
                    className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground")}
                    aria-hidden="true"
                  />
                )}
                <span className={cn(isActive ? "text-primary" : "text-muted-foreground", item.isCta && "sr-only")}>
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
