'use client';

import { useEffect } from 'react';
import { useModels } from "@/providers/ModelsProvider";
import { usePdfs } from "@/providers/PdfsProvider";
import { ChatAIInput } from "./ChatAIInput";
import { ChatAIInvalidChatPlaceholder } from "./ChatAIInvalidChatPlaceholder";
import { ChatMessages } from "./ChatMessages";
import { PiShootingStarThin } from "react-icons/pi";
import { colors } from "@/lib/consts";
import { useChat } from "@/providers/ChatProvider";

export const chatAIWindowGraphic = {
  size: 40,
};

export const ChatAIWindow = () => {
  const { selectedPdf, setSelectedPdf } = usePdfs();
  const { selectedModel, setSelectedModel } = useModels();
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

  const isInvalidChat = !selectedPdf;

  // 获取存储键：基于 PDF 的 ID
  const getStorageKey = () => {
    return selectedPdf ? `chat_${selectedPdf.id}` : null;
  };

  // 恢复 selectedPdf 和 selectedModel
  useEffect(() => {
    const savedPdf = localStorage.getItem('selected_pdf');
    const savedModel = localStorage.getItem('selected_model');
    
    if (savedPdf) {
      setSelectedPdf(JSON.parse(savedPdf));
    }
    if (savedModel) {
      setSelectedModel(JSON.parse(savedModel));
    }
  }, [setSelectedPdf, setSelectedModel]);

  // 恢复本地存储的对话数据和模型
  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (parsedData.messages) {
          setMessages(parsedData.messages); // 恢复对话
        }
        if (parsedData.selectedModel) {
          setSelectedModel(parsedData.selectedModel); // 恢复模型
        }
      } else {
        setMessages([]); // 如果没有对话，重置
      }
    }
  }, [selectedPdf, setMessages, setSelectedModel]);

  // 保存对话、selectedPdf 和 selectedModel 到 localStorage
  useEffect(() => {
    const storageKey = getStorageKey();

    // 保存对话和模型到 localStorage
    if (storageKey) {
      const dataToSave = {
        messages: messages,
        selectedModel: selectedModel
      };
      localStorage.setItem(storageKey, JSON.stringify(dataToSave)); // 保存对话和模型
    }

    // 保存 selectedPdf 到 localStorage
    if (selectedPdf) {
      localStorage.setItem('selected_pdf', JSON.stringify(selectedPdf)); // 保存 PDF
    }
  }, [messages, selectedPdf, selectedModel]);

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
