'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface InstallPromptProps {
  isIOS: boolean;
  isAndroid: boolean;
  isDesktop: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt({ isIOS, isAndroid, isDesktop }: InstallPromptProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    // Check if the app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;

    setIsInstalling(true);
    try {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;

      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
    } catch (error) {
      console.error('Installation failed:', error);
    } finally {
      setIsInstalling(false);
    }
  };

  if (isInstalled) {
    return (
      <div className="rounded-xl bg-green-100 px-6 py-4 text-center">
        <p className="font-bold text-green-800">
          ✓ Math Games is installed! Check your home screen.
        </p>
      </div>
    );
  }

  // Desktop/PWA support
  if (isDesktop && installPrompt) {
    return (
      <Button
        onClick={handleInstall}
        disabled={isInstalling}
        size="lg"
        className="h-14 rounded-full px-10 text-xl font-bold shadow transition hover:scale-105"
      >
        {isInstalling ? 'Installing...' : '📲 Install App'}
      </Button>
    );
  }

  // Android
  if (isAndroid && installPrompt) {
    return (
      <Button
        onClick={handleInstall}
        disabled={isInstalling}
        size="lg"
        className="h-14 rounded-full px-10 text-xl font-bold shadow transition hover:scale-105"
      >
        {isInstalling ? 'Installing...' : '📱 Install on Home Screen'}
      </Button>
    );
  }

  // iOS
  if (isIOS) {
    return (
      <div className="rounded-xl bg-blue-100 px-6 py-4 text-center">
        <p className="text-sm font-semibold text-blue-900">
          Tap the{' '}
          <span className="inline-block rounded bg-white px-2 py-1 font-mono text-xs">
            Share
          </span>{' '}
          button below and select &quot;Add to Home Screen&quot;
        </p>
      </div>
    );
  }

  // Fallback for browsers that don't support PWA install
  if (!installPrompt) {
    return null;
  }

  return null;
}
