import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "NAWI SMARTTEST / METRA — Legal Metrology Compliance Platform",
  description: "Non-Automatic Weighing Instruments (OIML R 76-1:2006) Automation and Quality Assurance Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#E7EDF3] text-[#172235] flex flex-col antialiased">
        <div className="flex flex-1 min-h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 bg-[#E7EDF3]">
            <Header />
            <main className="flex-1 p-5 overflow-y-auto">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
