import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
export const Tabs = TabsPrimitive.Root;
export const TabsList = ({ className, ...p }) => <TabsPrimitive.List className={cn("inline-flex h-10 items-center gap-1 rounded-md bg-secondary p-1", className)} {...p} />;
export const TabsTrigger = ({ className, ...p }) => (
  <TabsPrimitive.Trigger className={cn("inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-4 py-1.5 text-sm font-semibold text-muted-foreground transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm", className)} {...p} />
);
export const TabsContent = ({ className, ...p }) => <TabsPrimitive.Content className={cn("mt-4 focus-visible:outline-none", className)} {...p} />;
