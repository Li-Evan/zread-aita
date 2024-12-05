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

  // 初始化会话数据，从 localStorage 恢复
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

  // 当 messages、selectedPdf 或 selectedModel 更新时保存会话到 localStorage 和服务器
  useEffect(() => {
    const storageKey = getStorageKey();

    if (storageKey) {
      const dataToSave = {
        messages,
        selectedModel,
      };

      localStorage.setItem(storageKey, JSON.stringify(dataToSave));

      if (user && selectedPdf) {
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

  // Function to handle question click and send the selected question to the chat
  // const handleQuestionClick = (question: string) => {
  //   setInput(question);
  //   handleSubmit();
  // };

  const handleQuestionClick = (question: string) => {
    setInput(question);

    setTimeout(function () {
      // Create a synthetic form submission event if handleSubmit expects one
      // const syntheticEvent = {
      //   preventDefault: () => {}, // Stub preventDefault to avoid errors
      // } as React.FormEvent<HTMLFormElement>;
      // handleSubmit(syntheticEvent);
      let sendBtn = document.querySelector(".send") as any;
      if (sendBtn) {
        sendBtn.click();
      }
    }, 500);
  };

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
          {selectedPdf &&
          selectedPdf.question &&
          selectedPdf.question.length > 0 ? (
            <div className="text-center space-y-2">
              <span className="text-sm text-gray-600">
                Choose a question to ask:
              </span>
              <div className="space-y-1">
                {selectedPdf.question.map((question, index) => (
                  <button
                    key={index}
                    className="text-blue-500 hover:underline"
                    onClick={() => handleQuestionClick(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <span className="text-sm">Send a message and start chatting!</span>
          )}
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
