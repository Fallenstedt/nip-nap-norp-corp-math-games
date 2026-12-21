'use client';

import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { useInstallPrompt } from '@/lib/install/use-install-prompt';
import { browserFrom, installMethod, type Browser, type InstallMethod } from '@/lib/install/install-method';
import { canWebInstall, webInstall, type WebInstallResult } from '@/lib/install/web-install';

const subscribeToNothing = () => () => {};

/** `null` on the server, which does not know the browser. */
function useBrowser(): Browser | null {
  return useSyncExternalStore(
    subscribeToNothing,
    () => browserFrom(navigator.userAgent, navigator.maxTouchPoints),
    () => null,
  );
}

function useIsStandalone(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(display-mode: standalone)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(display-mode: standalone)').matches,
    () => false,
  );
}

/** A failed install falls back to the steps in the browser menu. */
function shownMethod(method: InstallMethod, result: WebInstallResult | null): InstallMethod {
  if (result === 'installed') return 'installed';
  if (result === 'failed') return 'browser-menu';
  return method;
}

/** The install button, or the steps to install Math Games in this browser. */
export function InstallPrompt() {
  const browser = useBrowser();
  const isStandalone = useIsStandalone();
  const hasWebInstall = useSyncExternalStore(subscribeToNothing, canWebInstall, () => false);
  const { canPrompt, prompt } = useInstallPrompt();
  const [result, setResult] = useState<WebInstallResult | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);

  if (!browser) return null;

  const method = shownMethod(
    installMethod({ browser, isStandalone, canWebInstall: hasWebInstall, canPrompt }),
    result,
  );

  // The browser needs a recent click, so start the install first in the handler.
  async function install() {
    setIsInstalling(true);
    try {
      if (method === 'web-install') setResult(await webInstall());
      else await prompt();
    } finally {
      setIsInstalling(false);
    }
  }

  switch (method) {
    case 'installed':
      return (
        <Note tone="green">
          ✓ Math Games is installed!{' '}
          {isStandalone ? 'You are playing in the app.' : 'Open it from your home screen or your apps.'}
        </Note>
      );
    case 'web-install':
    case 'prompt':
      return (
        <Button
          onClick={install}
          disabled={isInstalling}
          size="lg"
          className="h-14 rounded-full px-10 text-xl font-bold shadow transition hover:scale-105"
        >
          {isInstalling ? 'Installing...' : '📲 Install App'}
        </Button>
      );
    case 'ios':
      return (
        <Note>
          Tap the <Key>Share</Key> button (in Safari it can be in the ••• menu), then tap{' '}
          &quot;Add to Home Screen&quot;.
        </Note>
      );
    case 'mac-safari':
      return (
        <Note>
          In the menu bar, choose <Key>File</Key> then <Key>Add to Dock</Key>. This needs Safari 17 or later.
        </Note>
      );
    case 'firefox':
      return <Note>Firefox can&apos;t install apps. Open this page in Chrome or Edge to install Math Games.</Note>;
    case 'browser-menu':
      return (
        <Note>
          Open your browser&apos;s menu and choose &quot;Install app&quot; or &quot;Add to Home screen&quot;. Already
          installed? Open Math Games from your apps.
        </Note>
      );
  }
}

function Note({ tone = 'blue', children }: { tone?: 'blue' | 'green'; children: React.ReactNode }) {
  const colors = tone === 'green' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-900';
  return (
    <div className={`rounded-xl px-6 py-4 text-center ${colors}`}>
      <p className="text-sm font-semibold">{children}</p>
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return <span className="inline-block rounded bg-white px-2 py-1 font-mono text-xs">{children}</span>;
}
