"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { IdCard, LayoutDashboard, LogOut, UserPlus, UserRound } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import type { Role } from "@/types/auth";

const NAV_LINKS: Record<Role, { href: string; label: string; icon: typeof IdCard }[]> = {
  admin: [
    { href: "/", label: "Data Siswa", icon: LayoutDashboard },
    { href: "/input", label: "Tambah Siswa", icon: UserPlus },
  ],
  siswa: [{ href: "/kartu", label: "Kartu Saya", icon: IdCard }],
};

export default function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (!user) return null;

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const links = NAV_LINKS[user.role];

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 border-b border-zinc-100 bg-white/80 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-6">
          <Link
            href={user.role === "admin" ? "/" : "/kartu"}
            className="flex shrink-0 items-center gap-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-green-600 to-green-800 text-white shadow-sm">
              <IdCard size={18} />
            </span>
            <span className="hidden text-sm font-bold text-zinc-900 sm:block">
              Kartu Pelajar Digital
            </span>
          </Link>

          <nav className="flex items-center gap-1 rounded-full bg-zinc-100 p-1">
            {links.map((link) => {
              const active = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? "text-white"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="topbar-active-link"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-green-700 shadow-sm"
                    />
                  )}
                  <Icon size={14} className="relative" />
                  <span className="relative hidden sm:inline">{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 rounded-full bg-zinc-100 py-1 pr-3 pl-1">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-700 text-white">
              <UserRound size={14} />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-xs font-semibold text-zinc-800">
                {user.username}
              </span>
              <span className="block text-[10px] text-zinc-500 capitalize">
                {user.role}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
