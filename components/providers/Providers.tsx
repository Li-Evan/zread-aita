"use client";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { SettingsProvider } from "@/providers/SettingsProvider";
import { ModelsProvider } from "@/providers/ModelsProvider";
import { PdfsProvider } from "@/providers/PdfsProvider";
import { ChatProvider } from "@/providers/ChatProvider";
import { ChatSessionsProvider } from "@/providers/ChatSessionsProvider";
import { Pdf } from "@/types";

export function Providers({ 
  children, 
  initialPdfs 
}: { 
  children: React.ReactNode;
  initialPdfs?: Pdf[];
}) {
  return (
    <AuthProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <SettingsProvider>
          <PdfsProvider initialPdfs={initialPdfs}>
            <ModelsProvider>
              <ChatSessionsProvider>
                <ChatProvider>
                  {children}
                </ChatProvider>
              </ChatSessionsProvider>
            </ModelsProvider>
          </PdfsProvider>
        </SettingsProvider>
      </ThemeProvider>
    </AuthProvider>
  );
} 