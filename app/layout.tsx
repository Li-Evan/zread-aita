import { SettingsProvider } from "@/providers/SettingsProvider";
import { ModelsProvider } from "@/providers/ModelsProvider";
import { PdfsProvider } from "@/providers/PdfsProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Navbar } from "../components/common/navbar";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ChatProvider } from "@/providers/ChatProvider";
import { ChatSessionsProvider } from "@/providers/ChatSessionsProvider";
import { Analytics } from "@vercel/analytics/react";
import { getAllFilesWithinBucket } from "@/db/storage/helpers";
import { Pdf } from "@/types";
import { Header } from "@/components/ui/header";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { FaWandMagicSparkles, FaArrowRightToBracket } from "react-icons/fa6";
import { AuthProvider } from "@/context/AuthContext"; // 导入 AuthProvider
import { listPdfs } from "@/lib/api/pdf";
import axios from "axios";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Teaching Assistant",
  description: "A new Teaching Assistant",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  // TODO(nieqi): check why listPdfs fails here.
  // const pdfs = await listPdfs("1");
  const pdfs: Pdf[] | undefined = [];
  
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {" "}
          {/* 包裹整个应用 */}
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SettingsProvider>
              <PdfsProvider initialPdfs={pdfs}>
                <ModelsProvider>
                  <ChatSessionsProvider>
                    <ChatProvider>
                      <Navbar />
                      {children}
                    </ChatProvider>
                  </ChatSessionsProvider>
                </ModelsProvider>
              </PdfsProvider>
            </SettingsProvider>
          </ThemeProvider>
          <Toaster position="bottom-left" />
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  );
}
