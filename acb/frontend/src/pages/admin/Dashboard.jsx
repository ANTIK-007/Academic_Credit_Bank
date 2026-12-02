import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Clock, BadgeCheck, Users, Landmark, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader, StatCard, PageLoader, EmptyState } from "@/components/common";
import { fmtDate } from "@/lib/utils";

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/admin/summary").then(setD).catch((e) => toast.error(e.message)); }, []);
  if (!d) return <PageLoader />;
  return (
    <>
      <PageHeader title="Registrar overview" subtitle="Verification workload and credit flow across all institutions.">
        <Button asChild><Link to="/admin/verify"><ShieldCheck />Review {d.status.Pending} pending</Link></Button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending claims" value={d.status.Pending} icon={Clock} tone="amber" hint="Waiting for review" />
        <StatCard label="Verified credits" value={d.verified_credits} decimals={1} icon={BadgeCheck} tone="mint" hint={`${d.redeemed_credits} redeemed`} />
        <StatCard label="Students" value={d.students} icon={Users} />
        <StatCard label="Institutions" value={d.institutions} icon={Landmark} tone="navy" />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Verified credits by institution</CardTitle></CardHeader>
          <CardContent className="h-64">
            {d.by_institution.length === 0 ? <EmptyState title="No verified credits yet" /> : (
              <ResponsiveContainer><BarChart data={d.by_institution} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid horizontal={false} strokeDasharray="3 3" /><XAxis type="number" tick={{ fontSize: 12 }} /><YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: "hsl(var(--secondary))" }} /><Bar dataKey="credits" fill="hsl(160 75% 32%)" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart></ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Latest activity</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {d.recent.map((c) => (
              <div key={c.claim_id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{c.course_name}</p><p className="truncate text-xs text-muted-foreground">{c.student_name} · {fmtDate(c.created_at)}</p></div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
