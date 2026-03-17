/**
 * WHAT IS A PWA (Progressive Web App)?
 *
 * A Progressive Web App is a website that can be installed on a user's device
 * and behave like a native mobile or desktop app. It loads from the home screen,
 * runs fullscreen without a browser address bar, works offline, and can receive
 * push notifications — all without going through an app store.
 *
 * HOW PWA WORKS IN DEQUALITY:
 *
 * 1. SERVICE WORKER (vite-plugin-pwa + Workbox)
 *    A service worker is a background script that runs separately from the main app.
 *    It intercepts all network requests and decides whether to fetch from the network
 *    or serve from a local cache. We use Workbox (Google's service worker library)
 *    configured with two strategies:
 *    - NetworkFirst for Supabase API calls: tries the live network first, falls back
 *      to a 7-day cache if offline. This means traders can still read their trades,
 *      narratives, and analytics without an internet connection.
 *    - CacheFirst for static assets (images, fonts, icons): serves from cache
 *      immediately for speed, only hits the network if the asset is not cached yet.
 *
 * 2. WEB APP MANIFEST (vite.config.ts manifest block)
 *    A JSON file that tells the browser the app's name, icons, theme colour, and
 *    how it should display when installed. Setting display: 'standalone' makes the
 *    app open fullscreen without browser chrome, exactly like a native app.
 *
 * 3. INSTALL PROMPT (this component)
 *    When a browser detects that a site meets PWA criteria (HTTPS + service worker +
 *    manifest), it fires a 'beforeinstallprompt' event. We capture that event and
 *    show our own custom install banner rather than the browser's default one.
 *    Calling deferredPrompt.prompt() triggers the browser's native install dialog.
 *
 * WHY WE SHOW THE PROMPT EVERY SESSION UNTIL INSTALLED:
 *    DeQuality is built for daily trading use — traders open it before every session,
 *    log trades during the session, and review after. The app delivers the most value
 *    as a home screen app: instant access, no browser navigation, offline support.
 *    Research shows that repeated gentle nudges significantly increase install rates,
 *    particularly in markets where mobile app habits are driven by daily-use products.
 *    We detect installation via window.matchMedia('(display-mode: standalone)') —
 *    once installed, the prompt never appears again.
 *
 * 4. OFFLINE BANNER (OfflineBanner.tsx)
 *    Listens to the browser's online/offline events and shows an amber banner when
 *    the connection drops. Disappears automatically when connectivity is restored.
 *    Combined with the service worker cache, users can still read all their data
 *    from the past 7 days even with no internet.
 *
 * iOS NOTE:
 *    iOS Safari does not support the beforeinstallprompt event — Apple does not
 *    allow browsers to trigger install dialogs programmatically. Instead we detect
 *    iOS and show a manual instruction banner guiding the user through the
 *    Share → Add to Home Screen flow. This banner follows the same "show every
 *    session until installed" philosophy as the Android prompt.
 */

import { useState, useEffect } from "react";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showIOSBanner, setShowIOSBanner] = useState(false);

  useEffect(() => {
    const isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

    const isInStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true;

    // Already installed as PWA — never show anything
    if (isInStandaloneMode) return;

    if (isIOS) {
      // iOS Safari cannot fire beforeinstallprompt so we show manual instructions
      setShowIOSBanner(true);
      return;
    }

    // Android Chrome / desktop — use the native install prompt
    // We do NOT permanently dismiss — the prompt returns on every new session
    // until the user installs. This is intentional: the app is built for daily
    // trading use and works best as a home screen app.
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    // Whether accepted or dismissed by the OS dialog, hide for this session
    setShowPrompt(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    // Hide for this session only — will reappear next visit if not installed
    setShowPrompt(false);
  };

  const handleIOSDismiss = () => {
    // Hide for this session only — will reappear next visit if not installed
    setShowIOSBanner(false);
  };

  // iOS Safari — show manual installation instructions
  if (showIOSBanner) {
    return (
      <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-6 md:w-80">
        <div className="rounded-xl border border-border bg-card p-4 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Download className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Install DeQuality</p>
                <p className="text-xs text-muted-foreground">
                  Add to your home screen for the best trading experience
                </p>
              </div>
            </div>
            <button
              onClick={handleIOSDismiss}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 rounded-lg bg-muted px-3 py-2.5 space-y-2">
            <p className="text-xs font-medium">How to install on iPhone or iPad:</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              1. Tap the{" "}
              <span className="font-semibold text-foreground">Share</span>{" "}
              button{" "}
              <span className="font-semibold text-foreground">⎋</span>{" "}
              at the bottom of Safari
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              2. Scroll down and tap{" "}
              <span className="font-semibold text-foreground">
                Add to Home Screen
              </span>
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              3. Tap{" "}
              <span className="font-semibold text-foreground">Add</span>{" "}
              in the top right corner
            </p>
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="mt-3 w-full h-8 text-xs"
            onClick={handleIOSDismiss}
          >
            Got it
          </Button>
        </div>
      </div>
    );
  }

  // Android Chrome / desktop — native install prompt
  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-6 md:w-80">
      <div className="rounded-xl border border-border bg-card p-4 shadow-lg shadow-black/20">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Download className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Install DeQuality</p>
              <p className="text-xs text-muted-foreground">
                Add to your home screen for the best trading experience
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" className="flex-1 h-8 text-xs" onClick={handleInstall}>
            Install
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="flex-1 h-8 text-xs"
            onClick={handleDismiss}
          >
            Not now
          </Button>
        </div>
      </div>
    </div>
  );
}