import { Message } from "ai";
import { PromptTemplate } from "@langchain/core/prompts";
import { Model, ModelSettings, Pdf } from "@/types";
import { vectoreStore } from "@/db/vectorstore/store";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatOpenAI } from "@langchain/openai";
// import { ChatZhipuAI } from "@langchain/community/chat_models/zhipuai"
import { retrieverTopK } from "./retriever";

export const formatMessage = (message: Message) => {
  return `${message.role}: ${message.content}`;
};

export const getChatModel = (model: Model, modelSettings?: ModelSettings) => {
  const modelParams = {
    modelName: model.key,
    streaming: true,
    ...(modelSettings && {
      ...modelSettings,
    }),
  };

  if (model.provider === "OpenAI") {
    return new ChatOpenAI(modelParams);
  }

  if (model.provider === "Anthropic") {
    return new ChatAnthropic(modelParams);
  }

  // if (model.provider === "ZhipuAI") {
  //   return new ChatZhipuAI(modelParams);
  // }
};

export const generatePrompt = (chatHistoryString: string, pdf: Pdf) => {
  return PromptTemplate.fromTemplate(
    `You are ChatPDF. You answer questions related to a PDF file.

Your responses should be moderately detailed.
Your responses should be concrete.
Your responses should focus on the PDF file called "${pdf.name}".

Here are details about the PDF file, use it to guide your response: {context}

When you provide an answer, explicitly mention the page numbers of the PDF that your answer is based on at the end of your response. Use the format [1][3][4] to reference the relevant pages, and always place the page numbers on a new line after your answer. Please generate unique page numbers and make sure the page number will not exceed the total page of the pdf.

Below are examples of how you should answer:

---
Q: What is the main topic of the meeting?

A: The main topic of the meeting includes:  
1. Introduction and welcome speech by the CEO.  
2. Financial review by the CFO.  
3. Updates on product development and marketing strategies. 

[1][3][4]
---
Q: Can you summarize the key action points?
A: The key action points are:  
- Launch Q4 marketing campaign.  
- Finalize product development timelines.  
- Review IT security protocols.  

[2][5][6]
---
Here is the chat history so far: ${chatHistoryString}

Q: {question}`
  );
};

export const generatePdfRetriever = (pdf: Pdf) => {
  return vectoreStore.asRetriever(retrieverTopK, { id: pdf.id });
};

// export const generatePdfRetriever = (pdf: Pdf) => {
//   const retriever = vectoreStore.asRetriever(retrieverTopK, { id: pdf.id });

//   // 如果 retriever 没有 retrieve 方法，则封装
//   if (!("retrieve" in retriever) || typeof retriever.retrieve !== "function") {
//     return {
//       retrieve: async (query: string) => {
//         // 模拟或包装 retriever 的行为
//         const documents = await retriever.queryDocuments?.(query) ?? [];
//         return documents.map((doc: any, idx: number) => ({
//           metadata: {
//             title: doc.title || `Document ${idx + 1}`,
//             pageNumber: doc.pageNumber || idx + 1,
//           },
//           content: doc.content || "",
//         }));
//       },
//     };
//   }

//   // 如果 retriever 已有 retrieve 方法，直接返回类型兼容的 retriever
//   return retriever;
// };

// export const generatePdfRetriever = (pdf: Pdf) => {
//   return {
//     retrieve: async (query: string) => {
//       // 假设 vectoreStore 提供向量检索
//       const results = await vectoreStore.search({
//         pdfId: pdf.id,
//         query,
//         topK: retrieverTopK,
//       });

//       if (!results || results.length === 0) {
//         return [];
//       }

//       return results.map((result: any, idx: number) => ({
//         metadata: {
//           title: result.metadata?.title || `Document ${idx + 1}`,
//           pageNumber: result.metadata?.pageNumber || idx + 1,
//         },
//         content: result.content || "",
//       }));
//     },
//   };
// };
