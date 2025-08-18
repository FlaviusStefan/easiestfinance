import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import AuthBar from "./components/AuthBar";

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
          <header className="border-b">
            <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-end">
              <AuthBar />
            </div>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
