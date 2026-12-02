import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Wallet, BadgeCheck, Clock, ArrowUpRight, FilePlus2, ArrowLeftRight, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { AnimatedNumber, PageHeader, StatCard, PageLoader, EmptyState } from "@/components/common";
import { fmtDate } from "@/lib/utils";
import { toast } from "sonner";

const COLORS = { Verified: "#059669", Pending: "#d97706", Rejected: "#dc2626" };

export default function StudentDashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/student/summary").then(setD).catch((e) => toast.error(e.message)); }, []);
  if (!d) return <PageLoader />;
  const b = d.balance;
  const chart = Object.entries(d.claims_by_status).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} subtitle={`Student ID ${user.user_id}. Here is where your credits stand today.`}>
        <div className="flex gap-2">
          <Button asChild><Link to="/student/claim"><FilePlus2 />New claim</Link></Button>
          <Button asChild variant="outline"><Link to="/student/transfer"><ArrowLeftRight />Transfer</Link></Button>
        </div>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* The passbook: the one expressive element on this screen */}
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="passbook relative overflow-hidden rounded-xl p-6 text-white shadow-xl lg:col-span-1">
          <div className="holo animate-shimmer absolute inset-0" />
          <div className="relative flex items-center justify-between text-xs font-semibold text-white/70"><span>CREDIT PASSBOOK</span><Sparkles className="size-4 text-amber-300" /></div>
          <p className="relative mt-8 text-sm text-white/70">Available balance</p>
          <p className="relative font-display text-6xl font-extrabold"><AnimatedNumber value={b.available} decimals={1} /></p>
          <p className="relative text-sm text-white/70">credits ready to transfer or redeem</p>
          <div className="relative mt-8 flex justify-between border-t border-white/20 pt-3 text-xs">
            <span>{user.name}</span><span className="font-bold tracking-wider">{user.user_id}</span>
          </div>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-3 lg:col-span-2">
          <StatCard label="Earned" value={b.earned} decimals={1} icon={BadgeCheck} tone="mint" hint="Verified credits" />
          <StatCard label="Redeemed" value={b.redeemed} decimals={1} icon={Wallet} tone="navy" hint={`${d.transfers} request${d.transfers === 1 ? "" : "s"}`} />
          <StatCard label="Pending" value={b.pending} decimals={1} icon={Clock} tone="amber" hint="Awaiting review" />
          <Card className="sm:col-span-3">
            <CardHeader><CardTitle>Claim status</CardTitle></CardHeader>
            <CardContent>
              {chart.length === 0 ? <EmptyState title="No claims yet" text="Submit your first claim to start banking credits."><Button asChild size="sm"><Link to="/student/claim">Make a claim</Link></Button></EmptyState> : (
                <div className="flex items-center gap-6">
                  <div className="h-36 w-36"><ResponsiveContainer><PieChart><Pie data={chart} dataKey="value" innerRadius={42} outerRadius={64} paddingAngle={3} stroke="none">{chart.map((c) => <Cell key={c.name} fill={COLORS[c.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
                  <ul className="space-y-2 text-sm">{chart.map((c) => <li key={c.name} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: COLORS[c.name] }} /><span className="w-20 font-semibold">{c.name}</span><span className="text-muted-foreground">{c.value} claim{c.value > 1 ? "s" : ""}</span></li>)}</ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-5">
        <CardHeader className="flex-row items-center justify-between"><CardTitle>Recent activity</CardTitle><Button asChild variant="ghost" size="sm"><Link to="/student/claims">View all<ArrowUpRight /></Link></Button></CardHeader>
        <CardContent className="divide-y">
          {d.recent.length === 0 && <EmptyState title="Nothing here yet" />}
          {d.recent.map((c, i) => (
            <motion.div key={c.claim_id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><p className="font-semibold">{c.course_name}</p><p className="text-xs text-muted-foreground">{c.claim_id} · {c.course_code} · {fmtDate(c.created_at)}</p></div>
              <div className="flex items-center gap-3"><span className="font-display font-bold">{c.credits} cr</span><StatusBadge status={c.status} /></div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
