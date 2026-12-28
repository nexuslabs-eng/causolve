import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const PWAUpdatePrompt = () => {
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,

    onRegisteredSW(swUrl, registration) {
      if (import.meta.env.DEV) {
        console.info("Causolve service worker registered:", swUrl, registration);
      }
    },

    onRegisterError(error) {
      console.error("Causolve service worker registration failed:", error);
    },
  });

  const closeDialog = () => {
    if (updating) return;

    setUpdateError(null);
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  const handleUpdate = async () => {
    if (updating) return;

    setUpdating(true);
    setUpdateError(null);

    try {
      await updateServiceWorker(true);
    } catch (error) {
      console.error("Causolve service worker update failed:", error);
      setUpdateError("The update could not be completed. Please try again.");
      setUpdating(false);
    }
  };

  return (
    <Dialog
      open={needRefresh}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
    >
      <DialogPortal>
        <DialogBackdrop />

        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <DialogContent className="max-h-[min(90vh,720px)] max-w-md overflow-y-auto p-0">
            <header className="flex items-start gap-4 border-b border-border px-5 py-5 sm:px-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-info-soft text-primary">
                <RefreshCw aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <DialogTitle className="text-lg">Causolve update available</DialogTitle>

                <DialogDescription>
                  A newer version of Causolve is ready. Update now to use the latest improvements.
                </DialogDescription>
              </div>
            </header>

            {updateError && (
              <p className="px-5 pt-4 text-sm text-destructive sm:px-6" role="alert">
                {updateError}
              </p>
            )}

            <footer className="flex flex-wrap justify-end gap-2 border-t border-border bg-surface px-5 py-4 sm:px-6">
              <Button type="button" variant="outline" onClick={closeDialog} disabled={updating}>
                Later
              </Button>

              <Button
                type="button"
                variant="brand"
                onClick={() => void handleUpdate()}
                disabled={updating}
              >
                <RefreshCw aria-hidden="true" className={cn(updating && "animate-spin")} />
                {updating ? "Updating..." : "Update now"}
              </Button>
            </footer>
          </DialogContent>
        </div>
      </DialogPortal>
    </Dialog>
  );
};
