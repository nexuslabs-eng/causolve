import { lazy, Suspense, useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

import { PWAInstallPrompt } from "@/components/pwa/PWAInstallPrompt";
import { DeferredPWAUpdatePrompt } from "@/components/pwa/DeferredPWAUpdatePrompt";
import { AppLoading } from "@/components/loading/AppLoading";

const AppRouter = lazy(async () => {
  const [{ RouterProvider }, { router }] = await Promise.all([
    import("react-router-dom"),
    import("@/app/router/router"),
  ]);

  const Router = () => <RouterProvider router={router} />;

  return { default: Router };
});

const RouterFallback = () => (
  <main className="grid min-h-svh place-items-center bg-background" aria-busy="true">
    <AppLoading />
  </main>
);

const ReactQueryDevtools = lazy(async () => {
  const module = await import("@tanstack/react-query-devtools");

  return {
    default: module.ReactQueryDevtools,
  };
});

const Toaster = lazy(async () => {
  const module = await import("@/components/ui/sonner");

  return { default: module.Toaster };
});

const DeferredToaster = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setMounted(true);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <Toaster />
    </Suspense>
  );
};

const AppRuntime = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<RouterFallback />}>
        <AppRouter />
      </Suspense>

      <DeferredToaster />

      {import.meta.env.DEV && (
        <Suspense fallback={null}>
          <ReactQueryDevtools initialIsOpen={false} />
        </Suspense>
      )}

      <DeferredPWAUpdatePrompt />
      <PWAInstallPrompt />
    </QueryClientProvider>
  );
};

export default AppRuntime;
