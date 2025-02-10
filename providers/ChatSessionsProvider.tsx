"use client";

import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "@/db/data/supabase";
import { Message } from "ai";
import { User } from "@/context/AuthContext";
import { Model } from "@/types";
import { getStorageKey } from "@/lib/utils/storage";

// 定义全局计时器
let uniqueSaveTimeout: NodeJS.Timeout | null = null;

// 定义会话结构
interface ChatSession {
  userId: number;
  pdfId: string;
  messages: Message[];
  selectedModel: Model | undefined;
  lastUpdated: string;
}

interface ChatSessionsContextProps {
  initializeSessions: (user: User) => Promise<void>;
  refreshSession: (user: User, pdfId: string, model: Model | undefined) => void;
  saveSession: (
    user: User,
    pdfId: string,
    model: Model | undefined,
    messages: Message[]
  ) => void;
}

const ChatSessionsContext = createContext<ChatSessionsContextProps | undefined>(
  undefined
);

export const useChatSessions = () => {
  const context = useContext(ChatSessionsContext);
  if (!context) {
    throw new Error(
      "useChatSessions must be used within a ChatSessionsProvider"
    );
  }
  return context;
};

export const ChatSessionsProvider: FC<PropsWithChildren<{}>> = ({
  children,
}) => {
  // 初始化会话数据：从数据库加载所有会话并写入 localStorage
  const initializeSessions = async (user: User) => {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching sessions:", error.message);
      return;
    }

    // 存储每个会话数据到 localStorage
    data?.forEach((session: any) => {
      const pdfId = session.pdf_id;
      if (pdfId) {
        const storageKey = getStorageKey(user, pdfId);
        if (storageKey) {
          const sessionData = {
            messages: session.messages,
            selectedModel: session.model,
          };
          localStorage.setItem(storageKey, JSON.stringify(sessionData));
        }
      }
    });
  };

  // 保存会话到服务器和 localStorage
  const saveSession = (
    user: User,
    pdfId: string,
    model: Model | undefined,
    messages: Message[]
  ) => {
    // note messages of array(0) will also be saved
    if (!pdfId || !messages || !user?.id) return;

    const storageKey = getStorageKey(user, pdfId);

    const performSave = async () => {
      const { error } = await supabase
        .from("chat_sessions")
        .upsert(
          {
            user_id: user.id,
            pdf_id: pdfId,
            model: model,
            messages,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,pdf_id" }
        )
        .select("*");

      console.log("[ChatSessionsProvider] Saving session:", {
        user_id: user.id,
        pdf_id: pdfId,
        model: model,
        messages: messages,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error("Error saving session:", error.message);
      } else if (storageKey) {
        const sessionData = {
          messages,
          selectedModel: model,
        };
        localStorage.setItem(storageKey, JSON.stringify(sessionData));
      }
    };

    if (uniqueSaveTimeout) {
      clearTimeout(uniqueSaveTimeout);
    }

    uniqueSaveTimeout = setTimeout(() => {
      performSave();
    }, 5000);
  };

  // 刷新会话（例如在删除或清空聊天记录后）
  const refreshSession = (
    user: User,
    pdfId: string,
    model: Model | undefined
  ) => {
    if (!user?.id || !pdfId) return;

    const storageKey = getStorageKey(user, pdfId);
    if (storageKey) {
      localStorage.removeItem(storageKey);
    }

    saveSession(user, pdfId, model, []);
  };

  const value = useMemo(
    () => ({
      initializeSessions,
      refreshSession,
      saveSession,
    }),
    []
  );

  return (
    <ChatSessionsContext.Provider value={value}>
      {children}
    </ChatSessionsContext.Provider>
  );
};
