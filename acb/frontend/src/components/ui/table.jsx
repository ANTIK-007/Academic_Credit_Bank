import { cn } from "@/lib/utils";
export const Table = ({ className, ...p }) => <div className="w-full overflow-x-auto"><table className={cn("w-full text-sm", className)} {...p} /></div>;
export const THead = ({ className, ...p }) => <thead className={cn("border-b bg-secondary/60 text-left text-xs font-semibold text-muted-foreground", className)} {...p} />;
export const TR = ({ className, ...p }) => <tr className={cn("border-b last:border-0 transition-colors hover:bg-secondary/40", className)} {...p} />;
export const TH = ({ className, ...p }) => <th className={cn("h-10 whitespace-nowrap px-4 font-semibold", className)} {...p} />;
export const TD = ({ className, ...p }) => <td className={cn("px-4 py-3 align-middle", className)} {...p} />;
