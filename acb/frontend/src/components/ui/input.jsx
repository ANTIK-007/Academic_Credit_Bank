import * as React from "react";
import { cn } from "@/lib/utils";

const base = "flex w-full rounded-md border border-input bg-card px-3 text-sm transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring disabled:opacity-50";
export const Input = React.forwardRef(({ className, ...p }, ref) => <input ref={ref} className={cn(base, "h-10", className)} {...p} />);
export const Textarea = React.forwardRef(({ className, ...p }, ref) => <textarea ref={ref} className={cn(base, "min-h-[80px] py-2", className)} {...p} />);
const chevron = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='3'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
export const Select = React.forwardRef(({ className, children, style, ...p }, ref) => (
  <select ref={ref} style={{ backgroundImage: chevron, backgroundRepeat: "no-repeat", backgroundPosition: "right 0.75rem center", backgroundSize: "12px", ...style }} className={cn(base, "h-10 appearance-none pr-8", className)} {...p}>{children}</select>
));
