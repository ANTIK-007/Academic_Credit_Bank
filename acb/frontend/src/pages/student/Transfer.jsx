import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowRightLeft, Gift, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { AnimatedNumber, Field, PageHeader, EmptyState } from "@/components/common";
import { cn, fmtDate } from "@/lib/utils";

const TYPES = [
  { id: "Transfer", icon: ArrowRightLeft, title: "Transfer", text: "Move credits to another institution" },
  { id: "Redemption", icon: Gift, title: "Redeem", text: "Use credits for a course or exemption" },
];

export default function Transfer() {
  const [bal, setBal] = useState(null);
  const [hist, setHist] = useState([]);
  const [f, setF] = useState({ type: "Transfer", credits: "", target: "", details: "" });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const load = () => Promise.all([api.get("/student/summary"), api.get("/student/transfers")]).then(([s, h]) => { setBal(s.balance); setHist(h); }).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    const c = parseFloat(f.credits);
    if (!c || c <= 0) er.credits = "Enter credits greater than 0";
    else if (c > bal.available) er.credits = `You only have ${bal.available} credits available`;
    if (f.target.trim().length < 2) er.target = f.type === "Transfer" ? "Enter the destination institution" : "Enter what you are redeeming for";
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const r = await api.post("/student/transfers", { ...f, credits: c });
      setDone(r.transfer); setBal(r.balance); toast.success(`${r.transfer.request_id} completed`);
      setF({ ...f, credits: "", target: "", details: "" }); load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Transfer & redeem credits" subtitle="Credits leave your balance as soon as the request completes." />
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>New request</CardTitle><CardDescription>Available: <b className="text-foreground">{bal ? <AnimatedNumber value={bal.available} decimals={1} /> : "…"}</b> credits</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="grid gap-3 sm:grid-cols-2">
                {TYPES.map((t) => (
                  <button type="button" key={t.id} onClick={() => setF({ ...f, type: t.id })} className={cn("relative flex items-start gap-3 rounded-lg border p-4 text-left transition-all", f.type === t.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40")}>
                    <t.icon className="mt-0.5 size-5 text-primary" /><div><p className="font-bold">{t.title}</p><p className="text-xs text-muted-foreground">{t.text}</p></div>
                    {f.type === t.id && <motion.span layoutId="tsel" className="absolute right-3 top-3 size-2 rounded-full bg-success" />}
                  </button>
                ))}
              </div>
              <Field label="Credits" error={errs.credits}><Input type="number" step="0.5" min="0.5" value={f.credits} onChange={(e) => setF({ ...f, credits: e.target.value })} placeholder="e.g. 4" /></Field>
              <Field label={f.type === "Transfer" ? "Destination institution" : "Redeem for"} error={errs.target}><Input value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} placeholder={f.type === "Transfer" ? "IIT Kharagpur" : "Open elective exemption"} /></Field>
              <Field label="Details"><Textarea value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} placeholder="Program, semester or reference (optional)" /></Field>
              <Button size="lg" className="w-full" disabled={busy || !bal}>{busy && <Loader2 className="animate-spin" />}Submit {f.type.toLowerCase()} request</Button>
            </form>
            {done && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-3 rounded-md border border-success/30 bg-success/5 p-4">
                <CheckCircle2 className="size-5 text-success" />
                <div className="text-sm"><p className="font-bold">{done.request_id} · {done.type} completed</p><p className="text-muted-foreground">{done.credits} credits to {done.target}. New balance: <b>{done.balance_after}</b></p></div>
              </motion.div>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>History</CardTitle></CardHeader>
          <CardContent className="px-0">
            {hist.length === 0 ? <EmptyState title="No requests yet" text="Your transfers and redemptions will be listed here." /> : (
              <Table><THead><tr><TH>Request</TH><TH>Credits</TH><TH>Status</TH></tr></THead>
                <tbody>{hist.map((t) => <TR key={t.request_id}><TD><p className="font-semibold">{t.target}</p><p className="text-xs text-muted-foreground">{t.request_id} · {t.type} · {fmtDate(t.created_at)}</p></TD><TD className="font-bold">−{t.credits}</TD><TD><StatusBadge status={t.status} /></TD></TR>)}</tbody></Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
