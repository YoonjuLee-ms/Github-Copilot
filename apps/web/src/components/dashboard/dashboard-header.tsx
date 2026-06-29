import { Building2 } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

// Top navigation/header for the executive dashboard screen.
export function DashboardHeader() {
  return (
    <>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Building2 className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight">ATS Intelligence</p>
          <p className="text-xs text-muted-foreground">Executive Dashboard</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="hidden sm:inline-flex">
          Export Brief
        </Button>
        <ThemeToggle />
      </div>
    </>
  );
}
