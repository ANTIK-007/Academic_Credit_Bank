import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Search, Loader2, FileText, ExternalLink } from "lucide-react";
import { api, fileUrl } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Table, THead, TH, TD } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageHeader, EmptyState, Timeline, PageLoader } from "@/components/common";
import { fmtDate } from "@/lib/utils";

export default function MyClaims() {
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setRows(null); api.get(`/student/claims${status ? `?status=${status}` : ""}`).then(setRows).catch((e) => toast.error(e.message)); }, [status]);

  const track = async (id) => {
    if (!id.trim()) { toast.error("Enter a Claim ID to track"); return; }
    setBusy(true);
    try { setDetail(await api.get(`/student/claims/${encodeURIComponent(id.trim())}`)); setOpen(true); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My claims" subtitle="Everything you have claimed or had recorded, with live status. Track any Claim ID below." />
      <Card className="mb-5 p-4">
        <form onSubmit={(e) => { e.preventDefault(); track(q); }} className="flex flex-wrap gap-2">
          <div className="relative min-w-[240px] flex-1"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input className="pl-9" placeholder="Track by Claim ID, e.g. ACB-2026-00003" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button disabled={busy}>{busy && <Loader2 className="animate-spin" />}Track claim</Button>
          <Select className="w-40" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option>Pending</option><option>Verified</option><option>Rejected</option></Select>
        </form>
      </Card>

      {!rows ? <PageLoader /> : (
        <Card>
          {rows.length === 0 ? <EmptyState title="No claims found" text="Try another filter or submit a new claim." /> : (
            <Table>
              <THead><tr><TH>Claim ID</TH><TH>Course</TH><TH>Credits</TH><TH>Source</TH><TH>Date</TH><TH>Status</TH><TH></TH></tr></THead>
              <tbody>
                {rows.map((c, i) => (
                  <motion.tr key={c.claim_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b last:border-0 hover:bg-secondary/40">
                    <TD className="font-mono text-xs font-semibold">{c.claim_id}</TD>
                    <TD><p className="font-semibold">{c.course_name}</p><p className="text-xs text-muted-foreground">{c.course_code}</p></TD>
                    <TD className="font-bold">{c.credits}</TD>
                    <TD className="text-muted-foreground">{c.source === "institution" ? "Institution" : "Student claim"}</TD>
                    <TD className="whitespace-nowrap text-muted-foreground">{fmtDate(c.created_at)}</TD>
                    <TD><StatusBadge status={c.status} /></TD>
                    <TD><Button size="sm" variant="outline" onClick={() => track(c.claim_id)}>Track</Button></TD>
                  </motion.tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>{detail.claim.course_name}</DialogTitle>
                <DialogDescription>{detail.claim.claim_id} · {detail.claim.course_code} · {detail.claim.credits} credits</DialogDescription>
              </DialogHeader>
              <div className="mb-5 flex items-center justify-between rounded-md bg-secondary p-3">
                <StatusBadge status={detail.claim.status} />
                <p className="text-sm">Balance now <span className="font-display text-lg font-extrabold">{detail.balance.available}</span> credits</p>
              </div>
              <Timeline items={detail.timeline} />
              {detail.claim.document_url && <a href={fileUrl(detail.claim.document_url)} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-success hover:underline"><FileText className="size-4" />{detail.claim.document_name}<ExternalLink className="size-3" /></a>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
