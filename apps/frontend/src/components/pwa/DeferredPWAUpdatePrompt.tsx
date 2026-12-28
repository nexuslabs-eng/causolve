import { lazy, Suspense, useEffect, useState } from "react";

const PWAUpdatePrompt = lazy(async () => {
  const module = await import("@/components/pwa/PWAUpdatePrompt");

  return {
    default: module.PWAUpdatePrompt,
  };
});

export const DeferredPWAUpdatePrompt = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (idleWindow.requestIdleCallback) {
      const idleId = idleWindow.requestIdleCallback(
        () => {
          setEnabled(true);
        },
        { timeout: 3000 },
      );

      return () => {
        idleWindow.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = window.setTimeout(() => {
      setEnabled(true);
    }, 1500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!enabled) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <PWAUpdatePrompt />
    </Suspense>
  );
};
