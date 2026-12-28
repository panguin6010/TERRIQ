import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/context";
import { LANGUAGE_COOKIE, pickLanguage } from "@/i18n/language";
import "./globals.css";

export const metadata: Metadata = { title: "TERRIQ", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e9edf2" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const language = pickLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value, (await headers()).get("accept-language"));
  return (
    <html lang={language}>
      <body>
        <LanguageProvider initial={language}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
