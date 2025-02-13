"use client";

import { useEffect, useState, useRef } from "react";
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
import { Quote } from "lucide-react";
import { getStorageKey } from "@/lib/utils/storage";

export const chatAIWindowGraphic = {
  size: 40,
};

export interface Quote {
  id: string;
  text: string;
  page: number;
  top: number;
  left: number;
  width: number;
  height: number;
}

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
    resetChat,
  } = useChat();
  const { user, isUserLoaded } = useAuth();

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const highlightRefs = useRef<{ [key: string]: HTMLDivElement }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentSelection, setCurrentSelection] = useState<Quote | null>(null);
  const [selectionPosition, setSelectionPosition] = useState<{ x: number, y: number } | null>(null);
  const [randomizedQuestions, setRandomizedQuestions] = useState<string[]>([]);

  function addQuote(quote: Quote) {
    setQuotes((prevQuotes) => [...(prevQuotes || []), quote]);
  }
  function clearQuotes() {
    setQuotes([]);
  }

  const isInvalidChat = !selectedPdf;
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
    const storageKey = getStorageKey(user, selectedPdf?.id || null);

    if (storageKey) {
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        console.log("[ChatAIWindow] Restoring session from localStorage:", savedData);        
        const parsedData = JSON.parse(savedData);
        if (parsedData.messages) setMessages(parsedData.messages);
        if (parsedData.selectedModel)
          setSelectedModel(parsedData.selectedModel);
      }
    }
  }, [selectedPdf, setMessages, setSelectedModel]);

  // 当 messages、selectedPdf 或 selectedModel 更新时保存会话到 localStorage 和服务器
  useEffect(() => {
    const storageKey = getStorageKey(user, selectedPdf?.id || null);

    if (storageKey) {
      console.log("[ChatAIWindow] Saving session to localStorage:", {
        user_id: user?.id,
        pdf_id: selectedPdf?.id,
        model: selectedModel,
        messages: messages
      });
      if (user && selectedPdf) {
        saveSession(user, selectedPdf.id, selectedModel, messages);
      }
    }
  }, [messages, selectedModel, user, saveSession]);

  // Add this useEffect to clear quotes when PDF changes
  useEffect(() => {
    clearQuotes();
  }, [selectedPdf?.id]); // Only trigger when PDF ID changes

  // Add this useEffect to set randomized questions when selectedPdf changes
  useEffect(() => {
    if (selectedPdf?.preset_questions) {
      const shuffled = [...selectedPdf.preset_questions]
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      setRandomizedQuestions(shuffled);
    }
  }, [selectedPdf]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  };

  // Add this useEffect to scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Add this function to handle the quote button click
  const handleQuoteClick = () => {
    if (currentSelection) {
      addQuote(currentSelection);
      setCurrentSelection(null);
      setSelectionPosition(null);
      window.getSelection()?.removeAllRanges();
    }
  };

  // Replace the existing mouseup event listener
  useEffect(() => {
    const handleMouseUp = (event: MouseEvent) => {
      // Small delay to ensure selection is complete
      setTimeout(() => {
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim();
        
        // Check if there's any text selected
        if (selectedText) {
          const selectedInfo = getSelectionInfo();
          if (selectedInfo) {
            setCurrentSelection(selectedInfo);
            setSelectionPosition({
              x: event.clientX,
              y: event.clientY - 10
            });
          }
        } else {
          setCurrentSelection(null);
          setSelectionPosition(null);
        }
      }, 10);
    };

    // Add click handler to close the quote button when clicking elsewhere
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.quote-button')) {
        setCurrentSelection(null);
        setSelectionPosition(null);
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  if (isInvalidChat) {
    return (
      <ChatAIInvalidChatPlaceholder
        isMissingModel={!selectedModel}
        isMissingPdf={!selectedPdf}
        role={user?.role || "guest"}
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

  // Modify getSelectionInfo to be more reliable
  function getSelectionInfo(): Quote | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    const selectedText = selection.toString().trim();

    if (!selectedText) return null;

    const rect = range.getBoundingClientRect();
    const pages = Array.from(document.querySelectorAll(".rpv-core__inner-page"));
    
    for (const pageElement of pages) {
      const pageRect = pageElement.getBoundingClientRect();

      // Check if selection intersects with this page
      if (
        rect.bottom >= pageRect.top &&
        rect.top <= pageRect.bottom &&
        rect.right >= pageRect.left &&
        rect.left <= pageRect.right
      ) {
        const top = Math.max(0, rect.top - pageRect.top);
        const left = Math.max(0, rect.left - pageRect.left);
        const bottom = Math.min(pageRect.height, rect.bottom - pageRect.top);
        const right = Math.min(pageRect.width, rect.right - pageRect.left);

        const width = right - left;
        const height = bottom - top;

        // Extract page number from aria-label (e.g., "Page 1" -> 1)
        const pageLabel = pageElement.getAttribute("aria-label") || "";
        const pageNumber = parseInt(pageLabel.replace("Page ", "")) || 1;

        return {
          id: Math.random().toString(36).substring(2, 9),
          text: selectedText,
          page: pageNumber,
          top,
          left,
          width,
          height,
        };
      }
    }
    return null;
  }

  function highlightSelection(quote: Quote) {
    const pageElement = document.querySelector(
      `.rpv-core__inner-page[aria-label="Page ${quote.page}"]`
    ) as HTMLElement;

    if (pageElement) {
      // Remove any existing highlight for this quote
      const existingHighlight = highlightRefs.current[quote.id];
      if (existingHighlight && existingHighlight.parentNode) {
        existingHighlight.parentNode.removeChild(existingHighlight);
        delete highlightRefs.current[quote.id];
      }

      const highlightDiv = document.createElement("div");
      const textLayer = pageElement.querySelector(".rpv-core__text-layer");
      if (textLayer) {
        const textLayerRect = textLayer.getBoundingClientRect();
        const pageRect = pageElement.getBoundingClientRect();
        const offsetX = textLayerRect.left - pageRect.left;

        highlightDiv.style.position = "absolute";
        highlightDiv.style.top = `${quote.top}px`;
        highlightDiv.style.left = `${quote.left - offsetX}px`;
        highlightDiv.style.width = `${quote.width}px`;
        highlightDiv.style.height = `${quote.height}px`;
        highlightDiv.style.backgroundColor = "rgba(255, 255, 0, 1)"; // Increased opacity for more highlight
        highlightDiv.style.zIndex = "1000";
        highlightDiv.style.pointerEvents = "none";
        highlightDiv.className = "pdf-highlight-layer";

        textLayer.appendChild(highlightDiv);
        highlightRefs.current[quote.id] = highlightDiv;

        setTimeout(() => {
          if (highlightDiv.parentNode === textLayer) {
            textLayer.removeChild(highlightDiv);
            delete highlightRefs.current[quote.id];
          }
        }, 3000);
      }
    }
  }

  function scrollToElement(element: HTMLElement, container: HTMLElement) {
    const transformY = parseFloat(
      element.style.transform.match(/translateY\(([^)]+)px\)/)?.[1] || "0"
    );
    const scrollTop = element.offsetTop + transformY;

    container.scrollTo({
      top: scrollTop,
      behavior: "smooth",
    });
  }

  function scrollToQuote(quote: Quote) {
    const pdfContainer = document.querySelector(".rpv-core__inner-pages") as HTMLElement;
    if (pdfContainer) {
      const targetPage = document.querySelector(
        `.rpv-core__inner-page[aria-label="Page ${quote.page}"]`
      ) as HTMLElement;

      if (targetPage) {
        scrollToElement(targetPage, pdfContainer);
        highlightSelection(quote);
      } else {
        const anyPage = document.querySelector(".rpv-core__inner-page") as HTMLElement;
        const pageHeight = anyPage ? anyPage.getBoundingClientRect().height : 842;
        
        const estimatedPosition = (quote.page - 1) * pageHeight;
        
        pdfContainer.scrollTo({
          top: estimatedPosition,
          behavior: "auto"
        });

        let retryCount = 0;
        const maxRetries = 5;

        const tryHighlightAfterScroll = () => {
          const pageElement = document.querySelector(
            `.rpv-core__inner-page[aria-label="Page ${quote.page}"]`
          ) as HTMLElement;
          
          const textLayer = pageElement?.querySelector(".rpv-core__text-layer");

          if (pageElement && textLayer) {
            scrollToElement(pageElement, pdfContainer);
            // Add a small delay after the scroll to ensure everything is stable
            setTimeout(() => {
              highlightSelection(quote);
            }, 100);
          } else if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(tryHighlightAfterScroll, 200); // Longer delay between retries
          } else {
            console.warn("Page element or text layer not found after maximum retries.");
          }
        };

        // Initial delay before starting retry attempts
        setTimeout(tryHighlightAfterScroll, 200);
      }
    }
  }

  (window as any).highlightSelection = highlightSelection;
  (window as any).scrollToQuote = scrollToQuote;

  // 取消系统自带的选中搜索（屏蔽右键菜单）
  document.addEventListener("contextmenu", (event) => {
    event.preventDefault(); // 阻止默认右键菜单行为
  });

  return (
    <div className="w-full h-[calc(100%-15px)] relative flex flex-col overflow-auto">
      {/* Add the floating quote button */}
      {currentSelection && selectionPosition && (
        <div
          className="quote-button fixed z-[1001] bg-white dark:bg-gray-800 shadow-lg rounded-md"
          style={{
            left: `${selectionPosition.x}px`,
            top: `${selectionPosition.y}px`,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <button
            onClick={handleQuoteClick}
            className="px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md flex items-center gap-2"
          >
            <Quote className="h-4 w-4" />
            Quote
          </button>
        </div>
      )}

      {messages.length > 0 ? (
        <>
          <ChatMessages isLoading={isLoading} messages={messages} />
          <div ref={messagesEndRef} />
        </>
      ) : (
        <div className="flex-1 w-full h-full items-center justify-center flex flex-col space-y-4">
          <PiShootingStarThin
            color={colors.primary}
            size={chatAIWindowGraphic.size}
          />
          {selectedPdf &&
          selectedPdf.preset_questions &&
          selectedPdf.preset_questions.length > 0 ? (
            <div className="text-center space-y-2">
              <span className="text-sm text-gray-600">
                Choose a question to ask:
              </span>
              <div className="space-y-1">
                {randomizedQuestions.map((question, index) => (
                  <button
                    key={index}
                    className="text-blue hover:underline block w-full px-4 py-2 mb-2 text-left"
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
        resetChat={resetChat}
        quotes={quotes} // 确保这里传入的值不为 undefined
        clearQuotes={clearQuotes}
        setQuotes={setQuotes}
        addQuote={addQuote}
      />
    </div>
  );
};
