/*
 * File:        app/layout.tsx
 * Authors:     jerry        - 2026-11-30, page layout, fonts and page title
 *              braden246-sd - 2026-12-02, header, footer and dark theme
 *              jerry        - 2026-12-07, login session provider, IMR name
 * Description: The root layout that wraps every page of the Internet Movies
 *              Rental (IMR) app.
 *              Its input is "children", the content of whichever page is
 *              being shown. Processing loads the Geist fonts, sets the page
 *              metadata (title and description shown in the browser tab), and
 *              applies the dark background and smooth scrolling to the whole
 *              document. The output is the full HTML page: a sticky Header at
 *              the top, the page content in the middle and a Footer at the
 *              bottom, all inside AuthProvider so every part knows who is
 *              logged in.
 */
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";

// ---- Fonts: load Geist and Geist Mono as CSS variables ----
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ---- Metadata: browser tab title and page description ----
export const metadata: Metadata = {
  title: "IMR | Internet Movies Rental",
  description: "Suggest movies for the Internet Movies Rental catalogue",
};

// ---- Root layout: header, page content, footer ----
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <AuthProvider>
          <Header />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
