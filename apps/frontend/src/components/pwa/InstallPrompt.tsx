import { useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import { PWAInstall } from "@/components/dialog/pwa-dialog";
import { InstallBanner } from "@/components/pwa/install-banner";
import {
  clearBeforeInstallPrompt,
  getAppInstalled,
  getBeforeInstallPrompt,
  subscribeToPwaInstallEvents,
} from "@/components/pwa/install-events";
import { detectAppleDevice, isStandaloneMode } from "@/components/pwa/pwaDetection";

export const InstallPrompt = () => {
  const installEvent = useSyncExternalStore(
    subscribeToPwaInstallEvents,
    getBeforeInstallPrompt,
    () => null,
  );

  const appInstalled = useSyncExternalStore(
    subscribeToPwaInstallEvents,
    getAppInstalled,
    () => false,
  );

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isIosPromptDismissed, setIsIosPromptDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);

  const appleDevice = detectAppleDevice();
  const isStandalone = isStandaloneMode() || appInstalled;

  const requiresIosInstructions = Boolean(
    appleDevice && appleDevice !== "mac" && !isStandalone && !installEvent,
  );

  const shouldShowBanner =
    Boolean(installEvent) || (requiresIosInstructions && !isIosPromptDismissed);

  const dismiss = () => {
    setIsDialogOpen(false);

    if (requiresIosInstructions) {
      setIsIosPromptDismissed(true);
      return;
    }

    clearBeforeInstallPrompt();
  };

  const install = async () => {
    if (!installEvent || installing) return;

    setInstalling(true);

    try {
      await installEvent.prompt();
      await installEvent.userChoice;

      clearBeforeInstallPrompt();
      setIsDialogOpen(false);
    } finally {
      setInstalling(false);
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {shouldShowBanner && !isDialogOpen && (
          <InstallBanner
            requiresIosInstructions={requiresIosInstructions}
            onOpen={() => setIsDialogOpen(true)}
            onDismiss={dismiss}
          />
        )}
      </AnimatePresence>

      <PWAInstall
        open={isDialogOpen}
        requiresIosInstructions={requiresIosInstructions}
        installing={installing}
        onClose={dismiss}
        onInstall={install}
      />
    </>
  );
};
