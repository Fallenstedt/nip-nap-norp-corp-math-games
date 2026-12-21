'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site';
import { InstallPrompt } from '@/components/InstallPrompt';

export default function InstallPage() {
  const [userAgent, setUserAgent] = useState<string>('');
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    setUserAgent(ua);

    const iosCheck = /iphone|ipad|ipod/.test(ua);
    const androidCheck = /android/.test(ua);
    const desktopCheck = !iosCheck && !androidCheck;

    setIsIOS(iosCheck);
    setIsAndroid(androidCheck);
    setIsDesktop(desktopCheck);
  }, []);

  return (
    <div className="flex flex-col gap-12">
      {/* Hero Section */}
      <section className="grid items-center gap-8 rounded-3xl border-4 border-brand-sunshine bg-[radial-gradient(circle_at_30%_40%,white,var(--brand-cream)_70%)] px-6 py-8 shadow-lg sm:grid-cols-[auto_1fr] sm:gap-12 sm:px-10 sm:py-12">
        <div className="mx-auto">
          <Image
            src={site.logo}
            alt={site.name}
            width={240}
            height={240}
            priority
            className="size-48 drop-shadow-xl sm:size-56 md:size-64"
          />
        </div>

        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <div>
            <h1 className="text-4xl font-bold sm:text-5xl">
              Install{' '}
              <span className="text-brand-coral">Math Games!</span>
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              Play anytime, even without internet. Keep your scores and progress saved.
            </p>
          </div>

          <InstallPrompt isIOS={isIOS} isAndroid={isAndroid} isDesktop={isDesktop} />
        </div>
      </section>

      {/* Instructions by Platform */}
      <section className="flex flex-col gap-8">
        <h2 className="text-3xl font-bold">How to Install</h2>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Desktop Instructions */}
          <div className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-6 shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-3xl">🖥️</span>
              <h3 className="text-xl font-bold">Chrome / Edge</h3>
            </div>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">1.</span>
                <span>Look for the install icon in your address bar</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">2.</span>
                <span>Click &quot;Install Math Games&quot;</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">3.</span>
                <span>Confirm the installation</span>
              </li>
            </ol>
            <p className="mt-4 text-xs text-gray-600">
              You can also click the button above to install!
            </p>
          </div>

          {/* iOS Instructions */}
          <div className="rounded-2xl border-2 border-purple-200 bg-purple-50 p-6 shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-3xl">🍎</span>
              <h3 className="text-xl font-bold">iPhone / iPad</h3>
            </div>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-purple-600">1.</span>
                <span>Tap the Share button at the bottom</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-purple-600">2.</span>
                <span>Scroll and tap &quot;Add to Home Screen&quot;</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-purple-600">3.</span>
                <span>Tap &quot;Add&quot; to confirm</span>
              </li>
            </ol>
            <p className="mt-4 text-xs text-gray-600">
              Safari, Chrome, and Firefox all support this.
            </p>
          </div>

          {/* Android Instructions */}
          <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-6 shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-3xl">🤖</span>
              <h3 className="text-xl font-bold">Android Phone</h3>
            </div>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-green-600">1.</span>
                <span>Tap the menu button (⋮)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600">2.</span>
                <span>Tap &quot;Install app&quot; or &quot;Add to Home screen&quot;</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600">3.</span>
                <span>Confirm the installation</span>
              </li>
            </ol>
            <p className="mt-4 text-xs text-gray-600">
              Or use the button above for quick installation.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="flex flex-col gap-6 rounded-2xl bg-gradient-to-br from-brand-sunshine/20 to-brand-coral/10 p-8">
        <h2 className="text-2xl font-bold">Why Install?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h3 className="font-bold">Faster Loading</h3>
              <p className="text-sm text-muted-foreground">
                App loads instantly from your device
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl">📱</span>
            <div>
              <h3 className="font-bold">Looks Like an App</h3>
              <p className="text-sm text-muted-foreground">
                Full screen, no browser clutter
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl">📡</span>
            <div>
              <h3 className="font-bold">Works Offline</h3>
              <p className="text-sm text-muted-foreground">
                Play even without internet
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl">💾</span>
            <div>
              <h3 className="font-bold">Save Your Progress</h3>
              <p className="text-sm text-muted-foreground">
                All your scores are kept safe
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl">🏆</span>
            <div>
              <h3 className="font-bold">Quick Access</h3>
              <p className="text-sm text-muted-foreground">
                Icon on your home screen for instant play
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl">🔔</span>
            <div>
              <h3 className="font-bold">Stay Updated</h3>
              <p className="text-sm text-muted-foreground">
                Automatically gets new games and features
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold">Troubleshooting</h2>
        <div className="space-y-4">
          <details className="rounded-lg border-2 border-gray-200 p-4">
            <summary className="cursor-pointer font-bold">
              I don&apos;t see an install button
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">
              The install button appears in the address bar (Chrome, Edge) or menu (mobile browsers). Make sure you&apos;re using a modern browser. If you still don&apos;t see it, follow the platform-specific instructions above.
            </p>
          </details>

          <details className="rounded-lg border-2 border-gray-200 p-4">
            <summary className="cursor-pointer font-bold">
              I want to uninstall the app
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">
              <strong>Desktop:</strong> Right-click the app and select Uninstall.
              <br />
              <strong>iOS:</strong> Long-press the app icon and tap &quot;Remove App&quot;.
              <br />
              <strong>Android:</strong> Long-press the app icon and tap &quot;Uninstall&quot;.
            </p>
          </details>

          <details className="rounded-lg border-2 border-gray-200 p-4">
            <summary className="cursor-pointer font-bold">
              My data is not syncing
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">
              Data is stored locally on your device. If you uninstall and reinstall the app, you&apos;ll lose your progress. Make sure to keep the app installed if you want to keep your scores!
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
