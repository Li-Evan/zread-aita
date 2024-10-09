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
} from "react";
import { useModels } from "./ModelsProvider";
import { usePdfs } from "./PdfsProvider";
import { useSettings } from "./SettingsProvider";

interface ChatContextProps extends UseChatHelpers {
  refreshChatId: () => void;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error("useChat must be used within a ChatsProvider");
  }

  return context;
};

interface ChatProviderProps extends PropsWithChildren {}

export const ChatProvider: FC<ChatProviderProps> = ({ children }) => {
  const { selectedPdf } = usePdfs();
  const { selectedModel } = useModels();
  const { settings } = useSettings();
  const [id, setId] = useState(nanoid());

  const chat = useVercelChat({
    id,
    body: {
      pdf: selectedPdf,
      model: selectedModel,
      settings,
    },
  });
  // 获取存储键：基于 PDF 的 ID
  const getStorageKey = () => {
    return selectedPdf ? `chat_${selectedPdf.id}` : null;
  };

  // 刷新 chatId 并清空当前对话记录
  const refreshChatId = () => {
    const storageKey = getStorageKey();

    if (storageKey) {
      // 清空与当前 PDF 关联的对话记录
      localStorage.removeItem(storageKey);
    }

    // 更新 chatId
    setId((prevId) => {
      let newId = nanoid();

      while (newId === prevId) {
        newId = nanoid(); // 确保新 ID 和之前不同
      }

      return newId;
    });
  };

  // const refreshChatId = () => {
  //   setId((prevId) => {
  //     const savedPdf = localStorage.getItem("selected_pdf");
  //     const savedModel = localStorage.getItem("selected_model");

  //     if (savedPdf && savedModel) {
  //       const selectedPdf = JSON.parse(savedPdf);
  //       const selectedModel = JSON.parse(savedModel);

  //       if (selectedPdf?.id && selectedModel?.key) {
  //         // 获取存储键：基于 PDF 和 Model 的组合
  //         const getStorageKey = () => {
  //           return selectedPdf && selectedModel
  //             ? `chat_${selectedPdf.id}_${selectedModel.key}`
  //             : null;
  //         };

  //         // 清空当前对话记录
  //         const storageKey = getStorageKey();

  //         if (storageKey) {
  //           // 清空对话记录
  //           localStorage.removeItem(storageKey);
  //         }
  //       }
  //     }

  //     let newId = nanoid();

  //     while (newId === prevId) {
  //       newId = nanoid();
  //     }

  //     return newId;
  //   });
  // };

  const value = useMemo(
    () => ({
      ...chat,
      refreshChatId,
    }),
    [chat, refreshChatId]
  );

  return <ChatContext.Provider value={value}> {children}</ChatContext.Provider>;
};
