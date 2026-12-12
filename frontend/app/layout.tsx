import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@frontend/styles/globals.css";
import "@frontend/styles/workspace.css";
import "@frontend/styles/action-layout.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bhai — The Agentic Study Orchestrator",
  description: "Your Intelligent Academic Companion",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
