"use client";

import { useEffect, useState } from "react";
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

  const [references, setReferences] = useState<string[]>([]);

  // function addReference(reference: string) {
  //   setReferences((prevReferences: string[]) => [...prevReferences, reference]);
  // }
  function addReference(reference: string) {
    setReferences((prevReferences) => [...(prevReferences || []), reference]);
  }
  function clearReferences() {
    setReferences([]);
  }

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

  const handleQuestionClick = (question: string) => {
    setInput(question);

    setTimeout(function () {
      let sendBtn = document.querySelector(".send") as any;
      if (sendBtn) {
        sendBtn.click();
      }
    }, 500);
  };

  // // 检查是否有选中的文本并获取内容
  // function getSelectedText() {
  //   const selection = window.getSelection();
  //   if (selection && selection.rangeCount > 0) {
  //     const selectedText = selection.toString();
  //     if (selectedText) {
  //       console.log("选中的文本:", selectedText);
  //       return selectedText;
  //     } else {
  //       console.log("没有选中的文本");
  //       return null;
  //     }
  //   } else {
  //     console.log("没有选中的文本");
  //     return null;
  //   }
  // }

  function getSelectionInfo() {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = selection.toString();
  
      if (selectedText) {
        const rect = range.getBoundingClientRect();
        // const pageElement = (range.commonAncestorContainer as HTMLElement)?.closest(".page");
        let pageElement: any = range.commonAncestorContainer;
        let rt = {
          id: Math.random().toString(36).substring(2, 9), // 唯一标识
          text: selectedText,
          // page: pageElement?.dataset.pageNumber || null,
          page: pageElement.getAttribute("data-testid").split('-')[2],
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        };
        console.log('selectionInfo', rt);
        return rt;
      }
    }
    console.log("没有选中的文本");
    return null;
  }
  
  function highlightSelection(ref) {
    const pageElement = document.querySelector(`.page[data-page-number="${ref.page}"]`);
    if (pageElement) {
      const highlightDiv = document.createElement("div");
      highlightDiv.style.position = "absolute";
      highlightDiv.style.top = `${ref.top}px`;
      highlightDiv.style.left = `${ref.left}px`;
      highlightDiv.style.width = `${ref.width}px`;
      highlightDiv.style.height = `${ref.height}px`;
      highlightDiv.style.backgroundColor = "rgba(255, 255, 0, 0.5)"; // 半透明黄色
      highlightDiv.style.zIndex = "1000";
      highlightDiv.style.pointerEvents = "none"; // 防止影响用户操作
      highlightDiv.className = "highlight-layer";
  
      // 将高亮层添加到页面容器
      pageElement.appendChild(highlightDiv);
  
      // 自动移除高亮（可选）
      setTimeout(() => {
        pageElement.removeChild(highlightDiv);
      }, 3000); // 3 秒后移除
    }
  }
  
  function scrollToReference(ref) {
    const pageElement = document.querySelector(`.page[data-page-number="${ref.page}"]`);
    if (pageElement) {
      const parentElement = pageElement.closest(".pdf-container"); // PDF 容器
      const scrollTop = pageElement.offsetTop + ref.top - 50; // 偏移量
  
      if (parentElement) {
        parentElement.scrollTo({
          top: scrollTop,
          behavior: "smooth",
        });
  
        // 高亮选中部分
        highlightSelection(ref);
      }
    }
  }
  
  // 取消系统自带的选中搜索（屏蔽右键菜单）
  document.addEventListener("contextmenu", (event) => {
    event.preventDefault(); // 阻止默认右键菜单行为
  });

  // 限制选中文本功能只在 class="rpv-core__text-layer" 内生效
  document.addEventListener("mouseup", (event) => {
    // 检查是否点击在指定 class 的元素内
    const targetElement = (event?.target as any).closest(".rpv-core__text-layer");
    if (targetElement) {
      // 获取选中文本
      const selectedInfo = getSelectionInfo();
      // const selectedText = getSelectedText();
      const selectedText = selectedInfo?.text;
      if (selectedText) {
        // 在控制台输出选中的文本
        console.log(`你选中了: ${selectedText}`);

        // 取消选中文本
        const selection = window.getSelection();

        // 使用 setMessages 直接更新 messages，不触发 AI 生成响应
        // setMessages((prevMessages:any) => [
        //   ...prevMessages,
        //   {
        //     role: 'assistant',
        //     content: selectedText
        //   }
        // ]);


        addReference(selectedText);
        // addReference(selectedInfo);
        selection?.removeAllRanges();

        // setMessages((prevMessages) => [
        //   ...(Array.isArray(prevMessages) ? prevMessages : []),
        //   {
        //     role: 'assistant',
        //     content: selectedText,
        //   },
        // ]);
        

        // append({
        //   role: 'assistant',
        //   content: selectedText
        // })

        selection?.removeAllRanges(); // 取消选中的文本
      }
    }
  });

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
        references={references} // 确保这里传入的值不为 undefined
        clearReferences={clearReferences}
        setReferences={setReferences}
        addReference={addReference}
      />
    </div>
  );
};
