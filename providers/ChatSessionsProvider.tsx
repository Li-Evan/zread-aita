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

// 定义一个全局唯一的计时器变量
let uniqueSaveTimeout: NodeJS.Timeout | null = null;

// 定义会话结构，包括 userId 字段
interface ChatSession {
  userId: number;
  pdfId: string;
  messages: Message[];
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
  // 获取存储键：基于 userId 和 PDF 的 ID
  const getStorageKey = (user: User, pdfId: string) => {
    return user?.id ? `chat_session_${user.id}_${pdfId}` : null;
  };

  // 初始化会话数据：从数据库加载指定用户的所有会话并写入 localStorage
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

    // 将每个会话数据存储到 localStorage
    data?.forEach((session: any) => {
      const pdfId = session.pdf_id;
      if (pdfId) {
        const storageKey = getStorageKey(user, pdfId);
        if (storageKey) {
          const sessionData = {
            userId: session.user_id,
            pdfId,
            messages: session.messages,
            lastUpdated: session.updated_at,
          };
          localStorage.setItem(storageKey, JSON.stringify(sessionData));
        }
      }
    });
  };

  // 保存会话到服务器和 localStorage，带延迟保存逻辑
  const saveSession = (
    user: User,
    pdfId: string,
    model: Model | undefined,
    messages: Message[]
  ) => {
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

      if (error) {
        console.error("Error saving session:", error.message);
      } else if (storageKey) {
        const sessionData = {
          userId: user.id,
          pdfId,
          messages,
          lastUpdated: new Date().toISOString(),
        };
        localStorage.setItem(storageKey, JSON.stringify(sessionData));
      }
    };

    // 如果已有的延迟保存定时器存在，则清除
    if (uniqueSaveTimeout) {
      clearTimeout(uniqueSaveTimeout);
    }

    // 设置新的延迟保存定时器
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

    // 清空服务器聊天数据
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
