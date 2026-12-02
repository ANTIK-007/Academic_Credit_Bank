import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";
export const Label = ({ className, ...p }) => <LabelPrimitive.Root className={cn("text-sm font-semibold leading-none", className)} {...p} />;
