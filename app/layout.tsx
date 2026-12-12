import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "VIP HELL — hotel room 404",
  description:
    "In 1998 a boy checked into room 404 and never checked out. A short emotional horror story told in photographs.",
  applicationName: "VIP HELL",
  openGraph: {
    title: "VIP HELL — hotel room 404",
    description: "A short horror story told in photographs. Eight pages, three decisions, one letter.",
    images: ["/images/gate.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#070609",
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
