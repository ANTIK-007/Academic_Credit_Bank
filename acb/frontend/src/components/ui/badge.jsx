import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    variant: {
      default: "bg-primary/10 text-primary",
      success: "bg-success/12 text-success",
      warning: "bg-warning/15 text-[hsl(30_90%_32%)]",
      destructive: "bg-destructive/10 text-destructive",
      muted: "bg-muted text-muted-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});
export const Badge = ({ className, variant, ...p }) => <span className={cn(badgeVariants({ variant }), className)} {...p} />;

const map = { Verified: "success", Completed: "success", Pending: "warning", Rejected: "destructive" };
export const StatusBadge = ({ status }) => (
  <Badge variant={map[status] || "muted"}><span className="size-1.5 rounded-full bg-current" />{status}</Badge>
);
