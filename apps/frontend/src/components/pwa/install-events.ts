export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

type Listener = () => void;

let installEvent: BeforeInstallPromptEvent | null = null;
let appInstalled = false;

const listeners = new Set<Listener>();

const notifyListeners = () => {
  listeners.forEach((listener) => {
    listener();
  });
};

const handleBeforeInstallPrompt = (event: BeforeInstallPromptEvent) => {
  event.preventDefault();
  installEvent = event;
  notifyListeners();
};

const handleAppInstalled = () => {
  installEvent = null;
  appInstalled = true;
  notifyListeners();
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  window.addEventListener("appinstalled", handleAppInstalled);
}

export const subscribeToPwaInstallEvents = (listener: Listener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getBeforeInstallPrompt = () => installEvent;

export const getAppInstalled = () => appInstalled;

export const clearBeforeInstallPrompt = () => {
  installEvent = null;
  notifyListeners();
};
