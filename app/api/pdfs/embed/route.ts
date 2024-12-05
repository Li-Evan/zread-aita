import { vectoreStore } from "@/db/vectorstore/store";
import { tokenSplitter } from "@/lib/utils";
import { Pdf } from "@/types";
import { NextRequest, NextResponse } from "next/server";
import * as pdfjsLib from "pdfjs-dist";
import { Document } from "langchain/document";
import { sanitizeText } from "@/lib/pdf/helpers";
import { ChatOpenAI } from "@langchain/openai";
// import { HumanChatMessage } from "langchain/schema";

pdfjsLib.GlobalWorkerOptions.workerSrc = `${process.cwd()}/app/api/pdfs/embed/pdf.worker.min.js`;

export const maxDuration = 60;

/**
 * Helper function: Initialize ChatOpenAI model
 */
function initializeModel(modelKey: string, modelSettings?: Record<string, any>) {
  const modelParams = {
    modelName: modelKey,
    streaming: false, // Disable streaming for batch processing
    ...(modelSettings && { ...modelSettings }),
  };

  return new ChatOpenAI(modelParams);
}

// Initialize the model with settings
const chatModel = initializeModel("gpt-3.5-turbo", {
  temperature: 0.7,
});

/**
 * Helper function: Split text into chunks
 */
function splitTextIntoChunks(text: string, chunkSize = 2000): string[] {
  const words = text.split(" ");
  const chunks: string[] = [];
  let chunk: string[] = [];

  for (const word of words) {
    if ((chunk.join(" ").length + word.length) < chunkSize) {
      chunk.push(word);
    } else {
      chunks.push(chunk.join(" "));
      break; // Only extract the first chunk
    }
  }
  return chunks;
}

/**
 * Helper function: Generate questions using ChatOpenAI with invoke
 */
async function generateQuestions(chatModel: ChatOpenAI, pdfChunk: string): Promise<string[]> {
  // const prompt = `Based on the following text, generate three thought-provoking questions:\n\n"${pdfChunk}"`;
  const prompt = `
Based on the following text, generate exactly **three** thought-provoking questions in the format of a JSON array.
The output should be strictly a JSON array containing 3 strings as questions:
\`\`\`
[
"Question 1",
"Question 2",
"Question 3"
]
\`\`\`
Text:
${pdfChunk}
`;

  // // Create a HumanChatMessage for the input
  // const inputMessage = new HumanChatMessage(prompt);

  // Invoke the chat model
  const response = await chatModel.invoke(prompt);

  let arrayContent = String(response.content);
  let arrayReturn: string[] = [];
  if (arrayContent) {
    let idx = arrayContent.indexOf('[');
    let idx2 = arrayContent.lastIndexOf(']');

    if (idx >= 0 && idx2 > 0) {
      arrayContent = arrayContent.slice(idx, idx2 - idx);
      try {
        arrayReturn = JSON.parse(arrayContent);
      }
      catch (e) {

      }
    }
  }

  return arrayReturn;
}

/**
 * Main function
 */
export const POST = async (request: NextRequest) => {
  console.log("get embedding request", request);

  const body = await request.json();

  const pdfs: Pdf[] = body.pdfs;

  console.log("pdfs are", pdfs);

  const pdfTextRequests = pdfs.map(async (pdf) => {
    let document: any;
    try {
      document = await pdfjsLib.getDocument(pdf.url).promise;
    } catch (error) {
      console.error(`Error loading PDF ${pdf.name}:`, error);
      throw new Error(`Failed to load PDF ${pdf.name}: ${error.message}`);
    }

    const totalPages = document.numPages;

    const pages = Array.from(Array(totalPages).keys());

    const textExtractions = pages.map(async (pageIndex) => {
      const pageNumber = pageIndex + 1;

      const page = await document.getPage(pageNumber);

      const textContext = await page.getTextContent();

      const text = textContext.items.map((item: any) => item.str).join(" ");

      return text;
    });

    const texts = await Promise.all(textExtractions);

    const pdfText = texts.join(" ");

    // Extract the first chunk from the PDF text
    const [firstChunk] = splitTextIntoChunks(pdfText);

    // Generate three questions for the first chunk
    const questions = await generateQuestions(chatModel, firstChunk);

    const textDocuments = await tokenSplitter.createDocuments([pdfText]);

    const documents: Document[] = textDocuments.map((document) => ({
      pageContent: sanitizeText(document.pageContent),
      // metadata: { ...pdf, questions }, // Embed questions in metadata
      metadata: pdf,
      question: questions
    }));

    return documents;
  });

  const documents = (await Promise.all(pdfTextRequests)).flat();

  const embeddingStatus = await vectoreStore.addDocuments(documents);
  console.log("Embedding status:", embeddingStatus);
  console.log("Documents saved:", documents);

  return NextResponse.json({ message: embeddingStatus });
};
