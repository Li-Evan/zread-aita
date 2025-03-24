"use client";

import { UseChatHelpers, useChat as useVercelChat } from "ai/react";
import { nanoid } from "nanoid";
import {
  createContext,
  PropsWithChildren,
  useContext,
  FC,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useModels } from "./ModelsProvider";
import { usePdfs } from "./PdfsProvider";
import { useSettings } from "./SettingsProvider";
import { useAuth } from "@/context/AuthContext";
import { useChatSessions } from "./ChatSessionsProvider";

interface ChatContextProps extends UseChatHelpers {
  resetChat: () => void;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }

  return context;
};

interface ChatProviderProps extends PropsWithChildren { }

export const ChatProvider: FC<ChatProviderProps> = ({ children }) => {
  const { selectedPdf } = usePdfs();
  const { selectedModel } = useModels();
  const { user } = useAuth();
  const { settings } = useSettings();
  const [id, setId] = useState(nanoid());
  const { refreshSession } = useChatSessions();

  const chat = useVercelChat({
    id,
    body: {
      pdf: selectedPdf,
      model: selectedModel,
      settings,
      course: user?.course,
    },
    headers: {
      'x-vercel-ai-data-stream': 'v1'
    },
  });

  // 获取存储键：基于 userId 和 PDF 的 ID
  const getStorageKey = () => {
    if (user?.id && selectedPdf) {
      return `chat_session_${user.id}_${selectedPdf.id}`;
    }
    return null;
  };

  // 刷新 chatId 并清空当前对话记录
  const resetChat = () => {
    // debugger;
    const storageKey = getStorageKey();
    if (storageKey) {
      // 清空与当前 PDF 关联的对话记录
      localStorage.removeItem(storageKey);

      if (selectedPdf?.id) {
        refreshSession(user, selectedPdf.id, selectedModel);
      }
    }

    // 更新 chatId
    setId(nanoid()); // 每次调用都生成一个新 ID
  };

  const value = useMemo(
    () => ({
      ...chat,
      resetChat,
    }),
    [chat, resetChat]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
