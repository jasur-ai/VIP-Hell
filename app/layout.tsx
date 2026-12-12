import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

const SITE =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://vip-hell.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "VIP HELL — a hotel that remembers everyone",
  description:
    "A short horror story told in the dark. The hotel remembers every guest. It has forgotten you.",
  applicationName: "VIP HELL",
  openGraph: {
    title: "VIP HELL — a hotel that remembers everyone",
    description: "A short horror story told in the dark. Eight scenes, no choices, one last page.",
    images: ["/images/atmo-corridor.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050506",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      </head>
      <body>{children}</body>
    </html>
  );
}
