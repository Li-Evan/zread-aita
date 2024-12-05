import { Pdf } from "@/types";
import axios from "axios";
import { clientApiRoutes } from "./routes";

export const embedPdfs = async (pdfs: Pdf[]) => {
  const embeddingStatus = await axios.post(clientApiRoutes.embedPdfs(), {
    pdfs,
  });

  return embeddingStatus;
};


export const listPdfs = async () => {
  const list = await axios.post(clientApiRoutes.listPdfs(), {
  });

  return list;
};


export const listPdfsQuestions = async (id:string) => {
  const questions = await axios.post(clientApiRoutes.listPdfsQuestions(), {
    id
  });

  return questions;
};
