import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Check, X, FileText, Loader2, PartyPopper } from "lucide-react";
import { api, fileUrl } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageHeader, PageLoader } from "@/components/common";
import { fmtDate } from "@/lib/utils";

export default function Verification() {
  const [rows, setRows] = useState(null);
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => api.get("/admin/pending").then(setRows).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);
  const openDlg = (c, m) => { setSel(c); setMode(m); setRemarks(""); };

  const decide = async () => {
    if (mode === "reject" && !remarks.trim()) { toast.error("Add a reason so the student knows what to fix"); return; }
    setBusy(true);
    try {
      const r = await api.post(`/admin/verify/${sel.claim_id}`, { decision: mode, remarks });
      toast.success(r.message); setRows((x) => x.filter((c) => c.claim_id !== sel.claim_id)); setSel(null);
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (!rows) return <PageLoader />;
  return (
    <>
      <PageHeader title="Verification queue" subtitle="Review each claim against its supporting document. Approving adds the credits to the student's balance." />
      {rows.length === 0 ? (
        <Card className="grid place-items-center py-16 text-center"><PartyPopper className="mb-3 size-10 text-success" /><p className="font-display text-xl font-bold">Queue cleared</p><p className="text-sm text-muted-foreground">No claims are waiting for review.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <AnimatePresence>
            {rows.map((c) => (
              <motion.div key={c.claim_id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.25 } }}>
                <Card className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="font-mono text-xs font-semibold text-muted-foreground">{c.claim_id}</p><h3 className="mt-0.5 text-lg font-bold">{c.course_name}</h3><p className="text-sm text-muted-foreground">{c.course_code} · {c.institution_name}</p></div>
                    <div className="text-right"><p className="font-display text-3xl font-extrabold">{c.credits}</p><p className="text-xs text-muted-foreground">credits</p></div>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div><dt className="text-xs text-muted-foreground">Student</dt><dd className="font-semibold">{c.student_name}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Submitted</dt><dd className="font-semibold">{fmtDate(c.created_at)}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Term</dt><dd className="font-semibold">{c.semester} · {c.academic_year}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Document</dt><dd>{c.document_url ? <a href={fileUrl(c.document_url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-success hover:underline"><FileText className="size-3.5" />{c.document_type}</a> : <Badge variant="muted">{c.document_type || "Sample"}</Badge>}</dd></div>
                  </dl>
                  {c.description && <p className="mt-3 rounded-md bg-secondary p-2.5 text-sm text-muted-foreground">{c.description}</p>}
                  <div className="mt-auto flex gap-2 pt-5">
                    <Button variant="success" className="flex-1" onClick={() => openDlg(c, "approve")}><Check />Approve</Button>
                    <Button variant="outline" className="flex-1 text-destructive hover:bg-destructive/5" onClick={() => openDlg(c, "reject")}><X />Reject</Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent>
          {sel && (<>
            <DialogHeader><DialogTitle>{mode === "approve" ? "Approve" : "Reject"} {sel.claim_id}?</DialogTitle>
              <DialogDescription>{mode === "approve" ? `${sel.credits} credits will be added to ${sel.student_name}'s balance.` : "The student will see your reason in their claim timeline."}</DialogDescription></DialogHeader>
            <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder={mode === "approve" ? "Remarks (optional)" : "Reason for rejection (required)"} />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setSel(null)}>Cancel</Button>
              <Button variant={mode === "approve" ? "success" : "destructive"} onClick={decide} disabled={busy}>{busy && <Loader2 className="animate-spin" />}Confirm {mode}</Button>
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </>
  );
}
