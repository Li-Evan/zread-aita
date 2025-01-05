import { Button } from "@/components/ui/button";
import { ChatRequestOptions, CreateMessage, Message } from "ai";
import React, { FC } from "react";
import { TbSend } from "react-icons/tb";
import { AiOutlineLoading } from "react-icons/ai";
import { FaRegStopCircle } from "react-icons/fa";
import { MdOutlineError } from "react-icons/md";
import { BiReset } from "react-icons/bi";
import { Reference } from "./ChatAIWindow";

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
  references: Reference[]; // 当前引用内容
  setReferences: (references: Reference[]) => void; // 更新引用内容
  clearReferences: () => void;
  addReference?: (reference: Reference) => void; // 添加单个引用
  removeReference?: (index: number) => void; // 移除单个引用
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
  references = [],
  setReferences,
  clearReferences,
  addReference,
  removeReference,
}) => {
  // 提供默认的 `addReference` 和 `removeReference` 实现
  const handleAddReference = (reference: Reference) => {
    setReferences([...references, reference]);
  };

  const handleRemoveReference = (index: number) => {
    setReferences(references.filter((_, i) => i !== index));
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

      const currentReferences = [...references]; // 备份当前 references
      setInput("");
      // debugger;
      try {
        // 提交消息，包括 references 数据
        await append({
          content: input + "|||" + JSON.stringify(currentReferences),
          role: "user",
        });

        // 清空 references
        clearReferences();
      } catch (error) {
        console.error("Error appending message:", error);
      }
    }
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (input.length > 0) {
      handleSubmit(event);
    }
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
          {/* References display */}
          {references.length > 0 && (
            <div className="mb-2 w-full">
              {(references || []).map((ref, index) => (
                <div
                  key={ref.id}
                  className="flex justify-between items-center bg-gray-100 p-2 mb-1 rounded-md shadow-md"
                >
                  <span
                    className="text-sm text-gray-700 cursor-pointer hover:underline"
                    onClick={() => (window as any).scrollToReference(ref)}
                  >
                    {ref.text}
                  </span>
                  <button
                    type="button"
                    className="text-red-500"
                    onClick={() =>
                      removeReference
                        ? removeReference(index)
                        : handleRemoveReference(index)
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
            placeholder="Talk to your AI teaching assistant!"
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
