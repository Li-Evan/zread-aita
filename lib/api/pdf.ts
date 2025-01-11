import { Pdf } from "@/types";
import axios from "axios";
import { clientApiRoutes } from "./routes";

// id is course_id
export const listPdfs = async (id: string) => {
    const response = await axios.get(clientApiRoutes.listPdfs(id));

    return response.data?.data?.map((pdf: any) => {
        return {
            name: pdf.file_name,
            url: pdf.pdf_url,
            id: pdf.id,
        }
    }) as Pdf[];
};

// id is pdf id
export const deletePdf = async (id: string) => {
    const response = await axios.delete(clientApiRoutes.deletePdf(id));

    console.info("DeletePdf response: ", response)

    return response;
}

export const listPresetQuestions = async (id: string) => {
    const response = await axios.get(clientApiRoutes.listPresetQuestions(id));

    return response.data?.data;
};

export const updatePdfName = async (id: string, newName: string) => {
  try {
    const response = await axios.put('/api/pdfs/update', {
      id,
      name: newName
    });
    return response.data;
  } catch (error) {
    console.error('Error updating PDF name:', error);
    throw error;
  }
};
