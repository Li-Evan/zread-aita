"use client";

import { useEffect } from "react";
import { useModels } from "@/providers/ModelsProvider";
import { usePdfs } from "@/providers/PdfsProvider";
import { useChatSessions } from "@/providers/ChatSessionsProvider";
import { ChatAIInput } from "./ChatAIInput";
import { ChatAIInvalidChatPlaceholder } from "./ChatAIInvalidChatPlaceholder";
import { ChatMessages } from "./ChatMessages";
import { PiShootingStarThin } from "react-icons/pi";
import { colors } from "@/lib/consts";
import { useChat } from "@/providers/ChatProvider";
import { useAuth } from "@/context/AuthContext";

export const chatAIWindowGraphic = {
  size: 40,
};

export const ChatAIWindow = () => {
  const { selectedPdf, setSelectedPdf } = usePdfs();
  const { selectedModel, setSelectedModel } = useModels();
  const { initializeSessions, saveSession } = useChatSessions();
  const {
    messages,
    setMessages,
    input,
    handleInputChange,
    handleSubmit,
    append,
    setInput,
    isLoading,
    stop,
    error,
    refreshChatId,
  } = useChat();
  const { user, isUserLoaded } = useAuth();

  const isInvalidChat = !selectedPdf;

  // 等待 user 加载完成
  if (!isUserLoaded) return <p>Loading...</p>;

  const getStorageKey = () =>
    selectedPdf && user ? `chat_session_${user.id}_${selectedPdf.id}` : null;

  // 从服务器恢复会话数据并存入 localStorage
  useEffect(() => {
    if (user) {
      initializeSessions(user); // 调用 initializeSessions 来恢复会话数据
    }
  }, [user, initializeSessions]);

  // 恢复 selectedPdf 和 selectedModel 从 localStorage
  useEffect(() => {
    const savedPdf = localStorage.getItem("selected_pdf");
    const savedModel = localStorage.getItem("selected_model");

    if (savedPdf) setSelectedPdf(JSON.parse(savedPdf));
    if (savedModel) setSelectedModel(JSON.parse(savedModel));
  }, [setSelectedPdf, setSelectedModel]);

  // 初始化会话数据，从服务器和 localStorage 恢复
  useEffect(() => {
    const storageKey = getStorageKey();

    if (storageKey) {
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (parsedData.messages) setMessages(parsedData.messages);
        if (parsedData.selectedModel)
          setSelectedModel(parsedData.selectedModel);
      }
    }
  }, [selectedPdf, setMessages, setSelectedModel]);

  // 保存会话数据到服务器和 localStorage
  useEffect(() => {
    const storageKey = getStorageKey();

    if (storageKey) {
      const dataToSave = {
        messages,
        selectedModel,
      };
      // 更新 localStorage
      localStorage.setItem(storageKey, JSON.stringify(dataToSave));

      // 延迟保存到服务器
      if (user && selectedPdf && selectedModel) {
        saveSession(user, selectedPdf.id, selectedModel, messages);
      }
    }
  }, [messages, selectedPdf, selectedModel, user, saveSession]);

  if (isInvalidChat) {
    return (
      <ChatAIInvalidChatPlaceholder
        isMissingModel={!selectedModel}
        isMissingPdf={!selectedPdf}
      />
    );
  }

  return (
    <div className="w-full h-[calc(100%-65px)] relative flex flex-col overflow-auto">
      {messages.length > 0 ? (
        <ChatMessages isLoading={isLoading} messages={messages} />
      ) : (
        <div className="flex-1 w-full h-full items-center justify-center flex flex-col space-y-4">
          <PiShootingStarThin
            color={colors.primary}
            size={chatAIWindowGraphic.size}
          />
          <span className="text-sm">Send a message and start chatting!</span>
        </div>
      )}
      <ChatAIInput
        handleSubmit={handleSubmit}
        handleInputChange={handleInputChange}
        input={input}
        append={append}
        setInput={setInput}
        isLoading={isLoading}
        stop={stop}
        error={error}
        resetChat={refreshChatId}
      />
    </div>
  );
};
