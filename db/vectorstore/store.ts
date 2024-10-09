import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { OpenAIEmbeddings } from "@langchain/openai";
import { supabase } from "../data/supabase";

export const embeddings = new OpenAIEmbeddings();

export const vectoreStore = new SupabaseVectorStore(embeddings, {
  client: supabase,
  tableName: "documents",
});

export const retriever = vectoreStore.asRetriever();
