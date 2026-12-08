import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ProductShell({ children }: { children: ReactNode }) {
  return (
    <div className="pt-36 sm:pt-24 lg:pt-16">
      <header className="fixed inset-x-0 top-0 z-40 h-36 border-b border-border bg-background sm:h-24 lg:h-16">
        <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-3 px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
            <img src="/corridor-logo.svg" alt="CORRIDOR" className="h-9 w-auto shrink-0" />
            <span className="text-xs text-muted-foreground">
              Early-warning intelligence for critical mineral supply chains
            </span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-fit max-w-full shrink-0 font-normal text-muted-foreground"
              >
                Case 01 — Cobalt
                <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Case 01 — Cobalt (active)</DropdownMenuItem>
              <DropdownMenuItem disabled>More cases — coming soon</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      {children}
      <footer className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-4 text-xs leading-relaxed text-muted-foreground">
          Every signal is source-linked. Method: signals → KPIs → scenarios → backtest. Data as of
          29 January 2026.
        </p>
      </footer>
    </div>
  );
}
