import { Suspense, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, FilePlus2, ListChecks, ArrowLeftRight, Building2, ShieldCheck, BarChart3, LogOut, Menu, X, Landmark } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/common";
import { cn } from "@/lib/utils";

const NAV = {
  student: [
    { to: "/student", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/student/claim", label: "New claim", icon: FilePlus2 },
    { to: "/student/claims", label: "My claims", icon: ListChecks },
    { to: "/student/transfer", label: "Transfer & redeem", icon: ArrowLeftRight },
  ],
  institution: [
    { to: "/institution", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/institution/submit", label: "Submit credits", icon: Building2 },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/verify", label: "Verification queue", icon: ShieldCheck },
    { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  ],
};

function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="grid size-10 place-items-center rounded-xl bg-emerald-400 text-primary"><Landmark className="size-5" /></div>
        <div className="leading-tight">
          <p className="font-display text-lg font-extrabold">Credit Bank</p>
          <p className="text-xs text-white/60">Academic credits, banked</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV[user.role].map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} onClick={onNavigate} className={({ isActive }) => cn("relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors", isActive ? "text-primary" : "text-white/75 hover:bg-white/10 hover:text-white")}>
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-md bg-emerald-300" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <n.icon className="relative size-[18px]" /><span className="relative">{n.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 rounded-lg bg-white/10 p-3">
        <p className="truncate text-sm font-bold">{user.name}</p>
        <p className="truncate text-xs text-white/60">{user.user_id} · {user.role}</p>
        <Button variant="ghost" size="sm" onClick={logout} className="mt-2 w-full justify-start text-white hover:bg-white/15 hover:text-white"><LogOut />Log out</Button>
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block"><Sidebar /></aside>
      <div className="flex items-center justify-between bg-primary px-4 py-3 text-white lg:hidden">
        <span className="font-display font-extrabold">Credit Bank</span>
        <Button variant="ghost" size="icon" className="hover:bg-white/10" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></Button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
            <motion.div className="absolute inset-y-0 left-0 w-72" initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <button className="absolute right-3 top-3 z-10 text-white" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
              <Sidebar onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <main className="grid-paper min-w-0 p-4 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mx-auto max-w-6xl">
            <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
