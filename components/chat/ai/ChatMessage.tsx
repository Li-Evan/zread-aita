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
// const parseContentWithLinks = (content: string) => {
//   const pageLinkRegex = /\[(\d+)\]/g; // Match patterns like [1], [3]
//   return content.split(pageLinkRegex).map((part, index) => {
//     if (index % 2 === 1) {
//       // This is a page number match
//       const pageNum = part;
//       return (
//         <a
//           key={`page-link-${index}`}
//           href={`#page-${pageNum}`} // Update with your actual PDF navigation logic
//           className="text-blue-500 hover:underline"
//         >
//           [{pageNum}]
//         </a>
//       );
//     }
//     return part; // Regular text
//   });
// };
const parseContentWithLinks = (content: unknown) => {
  // Return early if content is not a string
  if (typeof content !== 'string') {
    console.error("content is not string type: ", content)
    return content;
  }

  const pageLinkRegex = /\[(\d+)\]/g; // Match patterns like [1], [3]

  const scrollToPage = (pageNum: number) => {
    console.log(`Attempting to scroll to page: ${pageNum}`);

    // Select all containers
    const pageContainers = document.querySelectorAll(
      ".rpv-core__inner-page-container"
    );

    if (pageNum > 0 && pageNum <= pageContainers.length) {
      // Get the parent container
      const parentContainer = pageContainers[pageNum - 1];

      console.log(
        `Found parent container for page ${pageNum}:`,
        parentContainer
      );

      if (parentContainer) {
        // Get the actual page content with dimensions
        const targetPage = parentContainer.querySelector(".rpv-core__inner-page");

        if (targetPage) {
          console.log(
            `Found target page with dimensions:`,
            {
              width: (targetPage as any).offsetWidth,
              height: (targetPage as any).offsetHeight,
              element: targetPage,
            }
          );

          // Scroll to the target page smoothly
          targetPage.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          console.warn(`Target page for page ${pageNum} not found inside container.`);
        }
      } else {
        console.warn(`Parent container for page ${pageNum} not found.`);
      }
    } else {
      console.warn(
        `Page number ${pageNum} is out of range. Total pages: ${pageContainers.length}`
      );
    }
  };

  const uniquePages = new Set<number>(); // To track unique page numbers

  return content.split(pageLinkRegex).map((part, index) => {
    if (index % 2 === 1) {
      // This is a page number match
      const pageNum = parseInt(part, 10);
      if (!uniquePages.has(pageNum)) {
        uniquePages.add(pageNum); // Add to the set of seen pages

        return (
          <a
            key={`page-link-${index}`}
            href="#"
            onClick={(e) => {
              e.preventDefault(); // Prevent default anchor behavior
              scrollToPage(pageNum); // Call the scroll function
            }}
            className="text-blue-500 hover:underline"
          >
            [{pageNum}]
          </a>
        );
      }
    }
    return part; // Regular text
  }).filter(Boolean); // Remove any `null` entries from the array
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
            {message.content.split("|||")[0]}
          </Markdown>
        </div>
      </div>
    </div>
  );
};
