import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MobileNav } from "@/components/MobileNav";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { InstallPromptListener } from "@/lib/install/use-install-prompt";
import { site } from "@/lib/site";
import splashScreens from "@/lib/splash-screens.json";
import "./globals.css";

// Self-hosted so the installed app never depends on Google Fonts being reachable.
const fredoka = localFont({
  src: "./fonts/Fredoka-Variable.woff2",
  variable: "--font-fredoka",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: site.name,
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.shortName,
  appleWebApp: {
    capable: true,
    title: site.shortName,
    statusBarStyle: "default",
    // iOS doesn't build a launch screen from the manifest, so give it one per screen size.
    startupImage: splashScreens.map(({ width, height, ratio }) => ({
      url: `/splash/${width * ratio}x${height * ratio}.jpg`,
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
    })),
  },
  // favicon.ico in this folder is picked up by Next.js on its own.
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  width: "device-width",
  initialScale: 1,
  // Makes the safe-area insets real numbers instead of 0, so MobileNav can stay
  // clear of the iPhone home indicator. globals.css keeps the sides clear.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4 sm:py-8">{children}</main>
        <SiteFooter />
        <MobileNav />
        <InstallPromptListener />
      </body>
    </html>
  );
}
