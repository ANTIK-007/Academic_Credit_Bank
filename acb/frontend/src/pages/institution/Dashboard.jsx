import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileStack, Users, Coins, Building2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard, PageLoader, EmptyState } from "@/components/common";
import { fmtDate } from "@/lib/utils";

export default function InstitutionDashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/institution/summary").then(setD).catch((e) => toast.error(e.message)); }, []);
  if (!d) return <PageLoader />;
  return (
    <>
      <PageHeader title={user.institution_name || user.name} subtitle="Credit records you have submitted to the Credit Bank.">
        <Button asChild><Link to="/institution/submit"><Building2 />Submit credits</Link></Button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Records submitted" value={d.total_records} icon={FileStack} />
        <StatCard label="Credits issued" value={d.total_credits} decimals={1} icon={Coins} tone="mint" />
        <StatCard label="Students covered" value={d.students} icon={Users} tone="amber" />
      </div>
      <Card className="mt-5">
        <CardHeader><CardTitle>Latest records</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {d.recent.length === 0 ? <EmptyState title="No records yet" text="Submit earned credits for your students." /> : d.recent.map((r) => (
            <div key={r.claim_id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><p className="font-semibold">{r.course_name} <span className="text-muted-foreground">({r.course_code})</span></p><p className="text-xs text-muted-foreground">{r.student_name} · {r.student_id} · {fmtDate(r.created_at)}</p></div>
              <span className="font-display font-bold">{r.credits} cr</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
