import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Field, PageHeader, EmptyState } from "@/components/common";
import { fmtDate } from "@/lib/utils";

const EMPTY = { student: "", course_code: "", course_name: "", credits: "", semester: "", academic_year: "", grade: "" };

export default function SubmitCredits() {
  const [f, setF] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(null);
  const [rows, setRows] = useState([]);
  const load = () => api.get("/institution/credits").then(setRows).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrs({ ...errs, [k]: undefined }); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.student.trim().length < 3) er.student = "Enter the student's email or ID";
    if (!f.course_code.trim()) er.course_code = "Required";
    if (!f.course_name.trim()) er.course_name = "Required";
    if (!f.credits || +f.credits <= 0 || +f.credits > 12) er.credits = "0.5 to 12";
    if (!f.semester.trim()) er.semester = "Required";
    if (f.academic_year.trim().length < 4) er.academic_year = "e.g. 2025-26";
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const r = await api.post("/institution/credits", { ...f, credits: parseFloat(f.credits) });
      setOk(r); toast.success(`Record ${r.record_reference} saved`); setF({ ...EMPTY, semester: f.semester, academic_year: f.academic_year }); load();
    } catch (err) { setOk(null); toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Submit earned credits" subtitle="Records from your institution are verified on arrival and added to the student's balance." />
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Credit record</CardTitle><CardDescription>Demo student: student@acb.edu</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid grid-cols-2 gap-4" noValidate>
              <Field label="Student email or ID" error={errs.student} className="col-span-2"><Input value={f.student} onChange={set("student")} placeholder="student@college.edu or STU-0001" /></Field>
              <Field label="Course code" error={errs.course_code}><Input value={f.course_code} onChange={set("course_code")} placeholder="CS301" /></Field>
              <Field label="Credits" error={errs.credits}><Input type="number" step="0.5" value={f.credits} onChange={set("credits")} /></Field>
              <Field label="Course name" error={errs.course_name} className="col-span-2"><Input value={f.course_name} onChange={set("course_name")} /></Field>
              <Field label="Semester" error={errs.semester}><Input value={f.semester} onChange={set("semester")} placeholder="Sem 5" /></Field>
              <Field label="Academic year" error={errs.academic_year}><Input value={f.academic_year} onChange={set("academic_year")} placeholder="2025-26" /></Field>
              <Field label="Grade" className="col-span-2"><Input maxLength={3} value={f.grade} onChange={set("grade")} placeholder="A+" /></Field>
              <Button size="lg" className="col-span-2" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Submit record</Button>
            </form>
            {ok && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 rounded-md border border-success/30 bg-success/5 p-3 text-sm"><CheckCircle2 className="size-5 text-success" /><span>Saved as <b>{ok.record_reference}</b>. Student balance updated.</span></motion.div>}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Submitted records</CardTitle></CardHeader>
          <CardContent className="px-0">
            {rows.length === 0 ? <EmptyState title="No records yet" /> : (
              <Table><THead><tr><TH>Ref</TH><TH>Student</TH><TH>Course</TH><TH>Credits</TH><TH>Date</TH></tr></THead>
                <tbody>{rows.map((r) => <TR key={r.claim_id}><TD className="font-mono text-xs font-semibold">{r.claim_id}</TD><TD>{r.student_name}<p className="text-xs text-muted-foreground">{r.student_id}</p></TD><TD>{r.course_name}<p className="text-xs text-muted-foreground">{r.course_code} · {r.semester}</p></TD><TD className="font-bold">{r.credits}</TD><TD className="text-muted-foreground">{fmtDate(r.created_at)}</TD></TR>)}</tbody></Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
