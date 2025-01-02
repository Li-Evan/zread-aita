import { StreamingTextResponse, LangChainStream } from "ai";
import {
  RunnableSequence,
  RunnablePassthrough,
} from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { formatDocumentsAsString } from "langchain/util/document";
import {
  formatMessage,
  generatePdfRetriever,
  generatePrompt,
  getChatModel,
} from "@/lib/ai/helpers";
import { Model, Pdf, Settings } from "@/types";
import { Modal } from "@react-pdf-viewer/core";

export const runtime = "edge";

export async function POST(req: Request) {
  const { messages, pdf, model, settings } = await req.json();

  const { stream, handlers } = LangChainStream();

  let submittedModel = model as Model;

  if (!submittedModel?.key) {
    submittedModel = {
      key: "gpt-3.5-turbo",
      name: "gpt-3.5",
      provider: "OpenAI"
    }
  }

  const submittedSettings = settings as Settings;

  const llm = getChatModel(submittedModel, submittedSettings.model);

  if (!llm) {
    throw new Error(`No valid LLM detected for ${submittedModel.name}`);
  }

  const retriever = generatePdfRetriever(pdf as Pdf);

  const chatHistoryString = messages
    .slice(0, messages.length - 1)
    .map(formatMessage)
    .join("\n");

  const input = messages[messages.length - 1];

  const prompt = generatePrompt(chatHistoryString, pdf);

  const chain = RunnableSequence.from([
    {
      context: retriever.pipe(formatDocumentsAsString),
      question: new RunnablePassthrough(),
    },
    prompt,
    llm,
    new StringOutputParser(),
  ]);

  let contentList = input.content.split("|||");
  let content = contentList[0];
  let references = contentList[1];
  if (references) {
    // 如果存在引用，那么有引用文本
    references = JSON.parse(references);
  }

  chain.invoke(input.content, { callbacks: [handlers] });

  return new StreamingTextResponse(stream);
}
