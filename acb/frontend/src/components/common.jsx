import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { CheckCircle2, XCircle, Loader2, Inbox } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn, fmtDateTime } from "@/lib/utils";

export function AnimatedNumber({ value = 0, decimals = 0 }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => v.toFixed(decimals));
  useEffect(() => { const c = animate(mv, value, { duration: 0.9, ease: "easeOut" }); return () => c.stop(); }, [value]);
  return <motion.span>{text}</motion.span>;
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const tones = {
  navy: "bg-primary/10 text-primary", mint: "bg-success/12 text-success",
  amber: "bg-warning/15 text-[hsl(30_90%_32%)]", rose: "bg-destructive/10 text-destructive",
};
export function StatCard({ label, value, decimals = 0, icon: Icon, tone = "navy", hint }) {
  return (
    <Card className="p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-extrabold"><AnimatedNumber value={value} decimals={decimals} /></p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {Icon && <div className={cn("grid size-10 place-items-center rounded-lg", tones[tone])}><Icon className="size-5" /></div>}
      </div>
    </Card>
  );
}

export function Field({ label, error, children, className, hint }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="grid place-items-center px-6 py-12 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground"><Inbox className="size-6" /></div>
      <p className="font-display font-bold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-muted-foreground">{text}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

export const Skeleton = ({ className }) => <div className={cn("animate-pulse rounded-md bg-secondary", className)} />;
export const PageLoader = () => (
  <div className="space-y-4">
    <Skeleton className="h-9 w-64" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
    <Skeleton className="h-64" />
  </div>
);

/** Animated pipeline for the claim validation workflow (DFD Level 3: 2.2.1 -> 2.2.4 -> 2.3 -> 2.4) */
export function ValidationSteps({ steps, running }) {
  return (
    <ol className="space-y-2.5">
      {steps.map((s, i) => (
        <motion.li key={s.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.28, type: "spring", stiffness: 260, damping: 24 }}
          className={cn("flex items-start gap-3 rounded-md border p-3", s.ok ? "border-success/25 bg-success/5" : "border-destructive/30 bg-destructive/5")}>
          {s.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" /> : <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />}
          <div className="min-w-0">
            <p className="text-sm font-semibold">{s.name} <span className="ml-1 text-xs font-medium text-muted-foreground">Process {s.id}</span></p>
            <p className="break-words text-sm text-muted-foreground">{s.message}</p>
          </div>
        </motion.li>
      ))}
      {running && <li className="flex items-center gap-2 px-1 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Running checks…</li>}
    </ol>
  );
}

export function Timeline({ items }) {
  const color = { done: "bg-success", current: "bg-warning", failed: "bg-destructive" };
  return (
    <ol className="relative ml-2 border-l-2 border-dashed border-border">
      {items.map((t, i) => (
        <motion.li key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} className="relative pb-5 pl-6 last:pb-0">
          <span className={cn("absolute -left-[9px] top-1 size-4 rounded-full ring-4 ring-card", color[t.state])}>
            {t.state === "current" && <span className="absolute inset-0 animate-ping rounded-full bg-warning/60" />}
          </span>
          <p className="text-sm font-bold">{t.label}</p>
          {t.detail && <p className="text-sm text-muted-foreground">{t.detail}</p>}
          {t.at && <p className="mt-0.5 text-xs text-muted-foreground">{fmtDateTime(t.at)}</p>}
        </motion.li>
      ))}
    </ol>
  );
}
