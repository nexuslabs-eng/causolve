import { Menu, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Sidebar } from "@/features/docs/components/Sidebar";
import { Button } from "@/components/ui/button";

export const DocLayout = () => {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:px-8">
          <Link to="/docs" className="flex items-center gap-2 font-semibold text-foreground">
            <span className="text-primary">Causolve</span>
            <span className="hidden text-muted-foreground sm:inline">Documentation</span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <a
              href="/workspace"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
            >
              Open app
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open documentation navigation"
              aria-expanded={mobileNavigationOpen}
              onClick={() => setMobileNavigationOpen((open) => !open)}
            >
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      {mobileNavigationOpen && (
        <div className="border-b border-border bg-surface px-5 py-5 md:hidden">
          <Sidebar onNavigate={() => setMobileNavigationOpen(false)} />
        </div>
      )}

      <div className="mx-auto grid w-full max-w-7xl md:grid-cols-[220px_minmax(0,1fr)] md:gap-12 md:px-8">
        <aside className="hidden border-r border-border py-10 pr-6 md:block">
          <Sidebar />
        </aside>

        <main className="min-w-0 px-5 py-10 sm:px-8 md:px-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
