import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { deleteFileFromBucket } from "@/db/storage/helpers";
import { cn } from "@/lib/utils";
import { useChat } from "@/providers/ChatProvider";
import { useModels } from "@/providers/ModelsProvider";
import { usePdfs } from "@/providers/PdfsProvider";
import { useChatSessions } from "@/providers/ChatSessionsProvider";
import { useSettings } from "@/providers/SettingsProvider";
import { Pdf } from "@/types";
import React, { FC, useState } from "react";
import { MdDownloading, MdOutlineDelete } from "react-icons/md";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { deletePdf, listPresetQuestions } from "@/lib/api/pdf";

export interface PdfOptionInterface {
  pdf: Pdf;
}

export const pdfOptionGraphic = {
  size: 18,
};

export const PdfOption: FC<PdfOptionInterface> = ({ pdf }) => {
  const { refreshPdfs, selectedPdf, setSelectedPdf } = usePdfs();
  const { selectedModel, setSelectedModel } = useModels();
  const { refreshSession } = useChatSessions();
  const { refreshChatId } = useChat();
  const { user } = useAuth();

  const [isDeleting, setIsDeleting] = useState(false);

  // TODO: support to delete in the both pdf table and storage.
  const onClickDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // debugger;
    event.stopPropagation();

    if (selectedPdf?.id === pdf.id) {
      // 删除当前对话的文档
      // refreshChatId();
      refreshSession(user, pdf.id, selectedModel);
    }
    setIsDeleting(true);

    const response = await deletePdf(pdf.id);
    if (response.error) {
      toast(`Error deleting file`, {
        description: response.error,
      });
      setIsDeleting(false);
      return;
    }

    // We don't really delete the pdf, only mark as deleted. This is safer.
    // const response = await deleteFileFromBucket([pdf.name]);
    // if (response.error) {
    //   toast(`Error deleting file`, {
    //     description: response.error,
    //   });
    //   setIsDeleting(false);
    //   return;
    // }
    toast(`Deleted file`, {
      description: `Deleted ${pdf.name}`,
    });
    await refreshPdfs();
  };

  const onClickOption = async (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!pdf.preset_questions) {
      //

      // const response = await axios.get("/api/pdfs/listQuestions?id=" + pdf.id );


      // const response = await listPdfsQuestions(pdf.id);
      // console.log("embdding response", response)
      // if (response.status !== 200) {
      //   toast("Failed to embed PDFs", {
      //     description: response.data.error,
      //   });
      // }
      try {
        const preset_questions = await listPresetQuestions(pdf.id);
        pdf.preset_questions = preset_questions;
        console.debug("Preset questions", preset_questions);
      } catch (err) {
        console.error("List preset questions error: ", err)
      }

    }
    setSelectedPdf(pdf);
    console.log("selected", pdf);
  };

  return (
    <>
      <div
        className="text-[0.7rem] flex justify-between space-x-1 items-center hover:cursor-pointer hover:bg-accent p-1 rounded-md"
        onClick={onClickOption}
      >
        <span>{pdf.name}</span>
        {user?.role === "teacher" && (
          <Button
            className={cn(
              "text-primary w-5 hover:text-red-500 hover:cursor-pointer transition-all z-10",
              isDeleting && "opacity-80 pointer-events-none text-red-500"
            )}
            onClick={onClickDelete}
            variant="ghost"
            size="icon"
          >
            {isDeleting ? (
              <MdDownloading
                size={pdfOptionGraphic.size}
                className="animate-spin"
              />
            ) : (
              <MdOutlineDelete size={pdfOptionGraphic.size} />
            )}
          </Button>
        )}
      </div>
      <Separator className="my-2" />
    </>
  );
};
