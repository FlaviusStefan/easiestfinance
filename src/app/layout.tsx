import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import AuthNav from "./components/AuthNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Easiest Financial Tracker",
  description: "Track income & expenses fast",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} bg-white text-slate-900 antialiased`}>
          <div className="min-h-dvh flex flex-col">
            <header className="border-b border-slate-200">
              <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                <a href="/" className="font-semibold tracking-tight">Easiest Finance</a>
                <AuthNav />
              </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-slate-200">
              <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-slate-600">
                © {new Date().getFullYear()} Created by{" "}
                <a
                  href="https://github.com/FlaviusStefan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-700 hover:text-slate-900 underline"
                >
                  Flavius-Stefan
                </a>
              </div>
            </footer>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
