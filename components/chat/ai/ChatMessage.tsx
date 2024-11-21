import { Markdown } from "@/components/common/Markdown";
import { cn } from "@/lib/utils";
import { Message } from "ai";
import { FC } from "react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { FaRegUserCircle } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu";
import { colors } from "@/lib/consts";

interface ChatMessageProps {
  message: Message;
  isLoading: boolean;
  isLast: boolean;
}

export const chatMessageGraphic = {
  size: 20,
};

// Helper function to parse content and replace page references with links
const parseContentWithLinks = (content: string) => {
  const pageLinkRegex = /\[(\d+)\]/g; // Match patterns like [1], [3]
  return content.split(pageLinkRegex).map((part, index) => {
    if (index % 2 === 1) {
      // This is a page number match
      const pageNum = part;
      return (
        <a
          key={`page-link-${index}`}
          href={`#page-${pageNum}`} // Update with your actual PDF navigation logic
          className="text-blue-500 hover:underline"
        >
          [{pageNum}]
        </a>
      );
    }
    return part; // Regular text
  });
};

export const ChatMessage: FC<ChatMessageProps> = ({
  message,
  isLoading,
  isLast,
}) => {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "px-3 md:py-4 py-2.5 group transition-opacity message",
        isUser && "bg-primary/5"
      )}
    >
      <div className="flex items-start max-w-2xl mx-auto space-x-3">
        {isUser ? (
          <FaRegUserCircle
            color={colors.primary}
            size={chatMessageGraphic.size}
          />
        ) : (
          <LuSparkles
            size={chatMessageGraphic.size}
            color={colors.primary}
            className={isLoading && isLast ? "animate-spin" : undefined}
          />
        )}
        <div className="w-full min-w-0 text-sm sm:text-base">
          <Markdown
            remarkPlugins={[remarkGfm, remarkMath]}
            className={cn(
              "prose prose-stone prose-sm sm:prose-base prose-pre:rounded-md prose-p:whitespace-pre-wrap prose-p:break-words w-full flex-1 leading-6 prose-p:leading-7 prose-pre:bg-[#282c34] max-w-full"
            )}
            components={{
              p({ children }) {
                // Parse content and replace page references with links
                return (
                  <p className="mb-2 last:mb-0">
                    {parseContentWithLinks(children as string)}
                  </p>
                );
              },
            }}
          >
            {message.content}
          </Markdown>
        </div>
      </div>
    </div>
  );
};
