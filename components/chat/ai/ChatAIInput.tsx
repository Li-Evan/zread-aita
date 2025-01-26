import { Button } from "@/components/ui/button";
import { ChatRequestOptions, CreateMessage, Message } from "ai";
import React, { FC } from "react";
import { TbSend } from "react-icons/tb";
import { AiOutlineLoading } from "react-icons/ai";
import { FaRegStopCircle } from "react-icons/fa";
import { MdOutlineError } from "react-icons/md";
import { BiReset } from "react-icons/bi";
import { Quote } from "./ChatAIWindow";

interface ChatAIInputProps {
  handleSubmit: (
    e: React.FormEvent<HTMLFormElement>,
    chatRequestOptions?: ChatRequestOptions
  ) => void;
  input: string;
  handleInputChange: (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => void;
  append: (
    message: Message | CreateMessage,
    chatRequestOptions?: ChatRequestOptions
  ) => Promise<string | null | undefined>;
  setInput: (input: string) => void;
  isLoading: boolean;
  stop: () => void;
  error?: Error;
  resetChat: () => void;
  // 新增的引用相关属性
  quotes: Quote[]; // 当前引用内容
  setQuotes: (quotes: Quote[]) => void; // 更新引用内容
  clearQuotes: () => void;
  addQuote?: (quote: Quote) => void; // 添加单个引用
  removeQuote?: (index: number) => void; // 移除单个引用
}

const chatAIInputGraphic = {
  size: 15,
};

export const ChatAIInput: FC<ChatAIInputProps> = ({
  handleSubmit,
  input,
  handleInputChange,
  append,
  setInput,
  isLoading,
  error,
  resetChat,
  quotes = [],
  setQuotes,
  clearQuotes,
  addQuote,
  removeQuote,
}) => {
  const handleAddQuote = (quote: Quote) => {
    setQuotes([...quotes, quote]);
  };

  const handleRemoveQuote = (index: number) => {
    setQuotes(quotes.filter((_, i) => i !== index));
  };

  const handleMessageSubmit = async (event: any) => {
    const currentQuotes = [...quotes];
    // Only include quotes section if there are quotes
    const fullContent = currentQuotes.length > 0
      ? `\n\n${currentQuotes.map(quote => `> ${quote.text.split('\n').join('\n> ')}`).join('\n\n')}\n\n${input}`
      : input;

    setInput("");
    try {
      clearQuotes();
      await append({
        content: fullContent,
        role: "user",
        annotations: [
          { "input": input },
          { "quotes": currentQuotes },
        ]
      });
    } catch (error) {
      console.error("Error appending message:", error);
    }
  };

  const onKeyPress = async (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && input.length === 0) {
      event.preventDefault();
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      await handleMessageSubmit(event);
    }
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await handleMessageSubmit(event);
  };

  const onClickStop = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    stop();
  };

  const onClickReset = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    stop();
    resetChat();
  };

  const isDisabled = isLoading || input.length === 0;

  return (
    <div className="sticky bottom-0 left-0 flex-shrink-0 min-w-0 min-h-0 w-full">
      <div className="p-3 pr-2.5">
        <form
          className="relative flex items-center max-w-2xl mx-auto flex-col"
          onSubmit={onSubmit}
        >
          {/* Quotes display */}
          {quotes.length > 0 && (
            <div className="mb-2 w-full">
              {(quotes || []).map((quote, index) => (
                <div
                  key={quote.id}
                  className="flex justify-between items-center bg-gray-50 dark:bg-gray-900 border-2 border-primary/30 dark:border-primary/20 p-2 mb-1 rounded-md shadow-sm"
                >
                  <span
                    className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer hover:underline"
                    onClick={() => (window as any).scrollToQuote(quote)}
                  >
                    {quote.text}
                  </span>
                  <button
                    type="button"
                    className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                    onClick={() =>
                      removeQuote
                        ? removeQuote(index)
                        : handleRemoveQuote(index)
                    }
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="flex bg-primary space-x-2 text-xs px-3 py-2 rounded-md text-white">
              <span>Generating</span>
              <AiOutlineLoading
                className="animate-spin"
                size={chatAIInputGraphic.size}
              />
            </div>
          )}
          {error && error.message !== "network error" && (
            <div className="flex bg-red-500 space-x-2 text-xs px-3 py-2 rounded-md text-white">
              <MdOutlineError
                className="animate-pulse"
                size={chatAIInputGraphic.size}
              />
              <span>
                Error: {error?.message}, {error.name}
              </span>
            </div>
          )}
          <textarea
            className="rounded-lg w-full bg-slate-100 dark:bg-background border-2 border-border/40 flex-1 sm:text-sm text-base resize-none scroll-m-2 min-h-[100px] focus:ring-0 focus:outline-none p-4 mt-3.5 transition-shadow shadow-none hover:shadow-md focus:shadow-md"
            value={input}
            onChange={handleInputChange}
            placeholder="Talk to your AI tutor!"
            onKeyDown={onKeyPress}
            required
          />
          <div className="absolute right-2 bottom-2 inline-flex gap-1 sm:gap-2 items-center justify-end">
            <Button
              variant="outline"
              className="rounded-lg text-xs py-0 max-h-8 flex space-x-2"
              onClick={onClickReset}
            >
              <span>Reset</span>
              <BiReset size={chatAIInputGraphic.size} />
            </Button>
            {isLoading && (
              <Button
                onClick={onClickStop}
                variant="outline"
                className="reset rounded-lg text-xs py-0 max-h-8 flex space-x-2"
              >
                <span>Stop</span>
                <FaRegStopCircle size={chatAIInputGraphic.size} />
              </Button>
            )}
            <Button
              disabled={isDisabled}
              className="send rounded-lg text-xs py-0 max-h-8 flex space-x-2"
            >
              <span>Send</span>
              {isLoading ? (
                <AiOutlineLoading
                  className="animate-spin"
                  size={chatAIInputGraphic.size}
                />
              ) : (
                <TbSend size={chatAIInputGraphic.size} />
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
