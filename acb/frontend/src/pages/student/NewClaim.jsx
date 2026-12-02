import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { UploadCloud, FileCheck2, Loader2, Copy, PartyPopper, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field, PageHeader, ValidationSteps } from "@/components/common";
import { cn } from "@/lib/utils";

const EMPTY = { course_code: "", course_name: "", credits: "", institution_name: "", semester: "", academic_year: "", grade: "", document_type: "", description: "" };

export default function NewClaim() {
  const [f, setF] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // {ok, steps, claim_id}
  const [drag, setDrag] = useState(false);
  const inp = useRef();
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrs({ ...errs, [k]: undefined }); };

  const quick = () => {
    const er = {};
    ["course_code", "course_name", "credits", "institution_name", "semester", "academic_year", "document_type"].forEach((k) => { if (!String(f[k]).trim()) er[k] = "Required"; });
    if (f.credits && (isNaN(f.credits) || +f.credits <= 0 || +f.credits > 12)) er.credits = "Enter 0.5 to 12";
    if (!file) er.file = "Attach a PDF, PNG or JPG (max 2 MB)";
    setErrs(er); return !Object.keys(er).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!quick()) { toast.error("Please complete the highlighted fields"); return; }
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    fd.append("document", file);
    setBusy(true); setResult(null);
    try {
      const r = await api.postForm("/student/claims", fd);
      setResult({ ok: true, steps: r.steps, claim_id: r.claim_id });
      toast.success(`Claim ${r.claim_id} submitted`);
      setF(EMPTY); setFile(null);
    } catch (err) {
      if (err.steps) setResult({ ok: false, steps: err.steps, message: err.message });
      toast.error(err.message);
    } finally { setBusy(false); }
  };

  const drop = (e) => { e.preventDefault(); setDrag(false); const x = e.dataTransfer.files?.[0]; if (x) { setFile(x); setErrs({ ...errs, file: undefined }); } };

  return (
    <>
      <PageHeader title="Claim academic credits" subtitle="Enter the course details and attach proof. We run three checks before your claim reaches an admin." />
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Claim details</CardTitle><CardDescription>Fields marked * are required.</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
              <Field label="Course code *" error={errs.course_code}><Input value={f.course_code} onChange={set("course_code")} placeholder="e.g. CS301" /></Field>
              <Field label="Course name *" error={errs.course_name}><Input value={f.course_name} onChange={set("course_name")} placeholder="Operating Systems" /></Field>
              <Field label="Credits *" error={errs.credits}><Input type="number" step="0.5" min="0.5" max="12" value={f.credits} onChange={set("credits")} placeholder="3" /></Field>
              <Field label="Grade" error={errs.grade}><Input value={f.grade} onChange={set("grade")} placeholder="A (optional)" maxLength={3} /></Field>
              <Field label="Institution / platform *" error={errs.institution_name} className="sm:col-span-2"><Input value={f.institution_name} onChange={set("institution_name")} placeholder="Where you earned the credits" /></Field>
              <Field label="Semester *" error={errs.semester}><Input value={f.semester} onChange={set("semester")} placeholder="Sem 5" /></Field>
              <Field label="Academic year *" error={errs.academic_year}><Input value={f.academic_year} onChange={set("academic_year")} placeholder="2025-26" /></Field>
              <Field label="Document type *" error={errs.document_type} className="sm:col-span-2">
                <Select value={f.document_type} onChange={set("document_type")}><option value="">Select…</option><option>Marksheet</option><option>Certificate</option><option>Transcript</option><option>Other</option></Select>
              </Field>
              <Field label="Supporting document *" error={errs.file} className="sm:col-span-2">
                <div onClick={() => inp.current.click()} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={drop} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && inp.current.click()}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-md border-2 border-dashed p-4 transition-colors", drag ? "border-ring bg-accent" : file ? "border-success/50 bg-success/5" : "hover:border-ring/60", errs.file && "border-destructive/60")}>
                  {file ? <FileCheck2 className="size-7 text-success" /> : <UploadCloud className="size-7 text-muted-foreground" />}
                  <div className="min-w-0 text-sm"><p className="truncate font-semibold">{file ? file.name : "Drop a file here or click to browse"}</p><p className="text-xs text-muted-foreground">{file ? `${(file.size / 1024).toFixed(0)} KB` : "PDF, PNG or JPG · up to 2 MB"}</p></div>
                  <input ref={inp} type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={(e) => { setFile(e.target.files[0] || null); setErrs({ ...errs, file: undefined }); }} />
                </div>
              </Field>
              <Field label="Notes" className="sm:col-span-2"><Textarea value={f.description} onChange={set("description")} placeholder="Anything the reviewer should know (optional)" /></Field>
              <Button size="lg" className="sm:col-span-2" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Submit claim</Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Card className="sticky top-6">
            <CardHeader><CardTitle>Validation pipeline</CardTitle><CardDescription>Mandatory fields, document and duplicate check, then store and Claim ID.</CardDescription></CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {busy ? <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Validating your claim…</motion.div>
                : !result ? <motion.p key="i" className="rounded-md bg-secondary p-4 text-sm text-muted-foreground">Results will appear here after you submit.</motion.p>
                : (
                  <motion.div key={result.claim_id || "err"} className="space-y-4">
                    {result.ok && (
                      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: "spring" }} className="rounded-lg bg-success p-4 text-white">
                        <p className="flex items-center gap-2 text-sm font-semibold"><PartyPopper className="size-4" />Submitted. Your Claim ID</p>
                        <div className="mt-1 flex items-center justify-between"><span className="font-display text-2xl font-extrabold">{result.claim_id}</span>
                          <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={() => { navigator.clipboard?.writeText(result.claim_id); toast.success("Claim ID copied"); }} aria-label="Copy claim ID"><Copy /></Button></div>
                        <Link to="/student/claims" className="text-sm underline">Track it in My claims</Link>
                      </motion.div>
                    )}
                    {!result.ok && <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm font-semibold text-destructive"><ShieldAlert className="size-4" />Not submitted. Fix the failed checks and try again.</div>}
                    <ValidationSteps steps={result.steps} />
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
