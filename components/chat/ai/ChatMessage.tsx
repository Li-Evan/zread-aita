import { Markdown } from "@/components/common/Markdown";
import { cn } from "@/lib/utils";
import { Message } from "ai";
import { FC, useEffect, useState } from "react";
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

const prepareReferencesLinks = (references: { [key: number]: number[] } | undefined) => {
  console.log('References:', references);
  if (!references || typeof references !== 'object') {
    return '';
  }

  const scrollToPage = (pageNum: number) => {
    console.log(`Attempting to scroll to page: ${pageNum}`);
    const pdfContainer = document.querySelector(".rpv-core__inner-pages") as HTMLElement;
    
    if (pdfContainer) {
      const targetPage = document.querySelector(
        `.rpv-core__inner-page[aria-label="Page ${pageNum}"]`
      ) as HTMLElement;

      if (targetPage) {
        const transformY = parseFloat(
          targetPage.style.transform.match(/translateY\(([^)]+)px\)/)?.[1] || "0"
        );
        const scrollTop = targetPage.offsetTop + transformY;

        pdfContainer.scrollTo({
          top: scrollTop,
          behavior: "smooth"
        });
      } else {
        // Fallback: estimate position if page element not found
        const anyPage = document.querySelector(".rpv-core__inner-page") as HTMLElement;
        const pageHeight = anyPage ? anyPage.getBoundingClientRect().height : 842;
        const estimatedPosition = (pageNum - 1) * pageHeight;
        
        pdfContainer.scrollTo({
          top: estimatedPosition,
          behavior: "smooth"
        });
      }
    }
  };

  const pageNumbers = [...new Set(Object.values(references).flat())].sort((a, b) => a - b);
  console.log('Page numbers:', pageNumbers);

  return (
    <>
      {pageNumbers.length > 0 && (
        <div className="mt-1">
          <span className="text-sm text-gray-600">Refs: </span>
          {pageNumbers.map((pageNum, index) => (
            <>
              {index > 0 ? ', ' : ''}
              <a
                key={`page-link-${pageNum}`}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToPage(pageNum);
                }}
                className="text-blue-500 hover:underline text-sm"
              >
                [{pageNum}]
              </a>
            </>
          ))}
        </div>
      )}
    </>
  );
};

export const ChatMessage: FC<ChatMessageProps> = ({
  message,
  isLoading,
  isLast,
}) => {
  const isUser = message.role === "user";
  const [annotations, setAnnotations] = useState<typeof message.annotations>(undefined);

  useEffect(() => {
    if (message.annotations !== annotations) {
      setAnnotations(message.annotations);
    }
  }, [message.annotations]);

  return (
    <div
      key={JSON.stringify(annotations)}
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
              "prose prose-stone dark:prose-invert prose-sm sm:prose-base prose-pre:rounded-md prose-p:whitespace-pre-wrap prose-p:break-words w-full flex-1 leading-6 prose-p:leading-7 prose-pre:bg-[#282c34] max-w-full",
              "prose-blockquote:border-l-4 prose-blockquote:border-primary/50 prose-blockquote:pl-4 prose-blockquote:my-2 prose-blockquote:italic prose-blockquote:text-gray-600 dark:prose-blockquote:text-gray-400"
            )}
            components={{
              p({ children }) {
                return (
                  <p className="mb-2 last:mb-0">
                    {children}
                  </p>
                );
              },
            }}
          >
            {message.content}
          </Markdown>
          {(() => {
            const references = message.annotations?.find(annotation =>
              typeof annotation === 'object' &&
              annotation !== null &&
              'references' in annotation
            )?.references || {};
            return prepareReferencesLinks(references);
          })()}
        </div>
      </div>
    </div>
  );
};
