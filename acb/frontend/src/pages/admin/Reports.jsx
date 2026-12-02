import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Download, Printer, Loader2, FileBarChart } from "lucide-react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Field, PageHeader, StatCard, EmptyState } from "@/components/common";
import { Coins, ListChecks } from "lucide-react";
import { fmtDate } from "@/lib/utils";

export default function Reports() {
  const [f, setF] = useState({ report_type: "credits", status: "all", student: "", institution: "", date_from: "", date_to: "" });
  const [rep, setRep] = useState(null);
  const [empty, setEmpty] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const generate = async (e) => {
    e?.preventDefault();
    if (f.date_from && f.date_to && f.date_from > f.date_to) { toast.error("'From' date must be before 'To' date"); return; }
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
    setBusy(true); setEmpty(null);
    try { const r = await api.get(`/admin/reports?${qs}`); setRep(r); toast.success(`${r.report_id} generated`); }
    catch (err) { setRep(null); if (err.status === 404) setEmpty(err.message); else toast.error(err.message); } finally { setBusy(false); }
  };

  const csv = () => {
    const cols = rep.report_type === "credits" ? ["claim_id", "student_id", "student_name", "course_code", "course_name", "credits", "institution_name", "status", "created_at"] : ["request_id", "student_id", "student_name", "type", "credits", "target", "status", "created_at"];
    const body = rep.records.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","));
    const url = URL.createObjectURL(new Blob([[cols.join(","), ...body].join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `${rep.report_id}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const isCr = f.report_type === "credits";
  return (
    <>
      <PageHeader title="Credit reports" subtitle="Filter by criteria, generate a report, then export or print it." />
      <Card className="mb-5"><CardContent className="pt-5">
        <form onSubmit={generate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Field label="Report type"><Select value={f.report_type} onChange={(e) => setF({ ...f, report_type: e.target.value, status: "all" })}><option value="credits">Credits</option><option value="transfers">Transfers</option></Select></Field>
          <Field label="Status"><Select value={f.status} onChange={set("status")}><option value="all">All</option>{isCr ? <><option>Pending</option><option>Verified</option><option>Rejected</option></> : <option>Completed</option>}</Select></Field>
          <Field label="Student"><Input value={f.student} onChange={set("student")} placeholder="Name, ID or email" /></Field>
          {isCr && <Field label="Institution"><Input value={f.institution} onChange={set("institution")} placeholder="Any" /></Field>}
          <Field label="From"><Input type="date" value={f.date_from} onChange={set("date_from")} /></Field>
          <Field label="To"><Input type="date" value={f.date_to} onChange={set("date_to")} /></Field>
          <div className="flex items-end"><Button className="w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <FileBarChart />}Generate</Button></div>
        </form>
      </CardContent></Card>

      {empty && <Card><EmptyState title="No matching records" text={empty} /></Card>}
      {!rep && !empty && <Card><EmptyState title="No report yet" text="Pick your criteria and select Generate." /></Card>}
      {rep && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Records" value={rep.summary.total_records} icon={ListChecks} />
            <StatCard label="Total credits" value={rep.summary.total_credits} decimals={1} icon={Coins} tone="mint" />
            <Card className="p-5"><p className="text-sm font-medium text-muted-foreground">By status</p><div className="mt-3 flex flex-wrap gap-2">{Object.entries(rep.summary.by_status).map(([k, v]) => <span key={k} className="flex items-center gap-1.5"><StatusBadge status={k} /><b>{v}</b></span>)}</div></Card>
          </div>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
              <div><p className="font-display font-bold">{rep.report_id}</p><p className="text-xs text-muted-foreground">Generated {new Date(rep.generated_at).toLocaleString("en-IN")}</p></div>
              <div className="flex gap-2"><Button variant="outline" size="sm" onClick={csv}><Download />CSV</Button><Button variant="outline" size="sm" onClick={() => window.print()}><Printer />Print</Button></div>
            </div>
            <Table>
              <THead><tr>{isCr ? <><TH>Claim</TH><TH>Student</TH><TH>Course</TH><TH>Institution</TH></> : <><TH>Request</TH><TH>Student</TH><TH>Type</TH><TH>Target</TH></>}<TH>Credits</TH><TH>Date</TH><TH>Status</TH></tr></THead>
              <tbody>{rep.records.map((r) => isCr
                ? <TR key={r.claim_id}><TD className="font-mono text-xs">{r.claim_id}</TD><TD>{r.student_name}<p className="text-xs text-muted-foreground">{r.student_id}</p></TD><TD>{r.course_name}<p className="text-xs text-muted-foreground">{r.course_code}</p></TD><TD>{r.institution_name}</TD><TD className="font-bold">{r.credits}</TD><TD>{fmtDate(r.created_at)}</TD><TD><StatusBadge status={r.status} /></TD></TR>
                : <TR key={r.request_id}><TD className="font-mono text-xs">{r.request_id}</TD><TD>{r.student_name}<p className="text-xs text-muted-foreground">{r.student_id}</p></TD><TD>{r.type}</TD><TD>{r.target}</TD><TD className="font-bold">{r.credits}</TD><TD>{fmtDate(r.created_at)}</TD><TD><StatusBadge status={r.status} /></TD></TR>)}</tbody>
            </Table>
          </Card>
        </motion.div>
      )}
    </>
  );
}
