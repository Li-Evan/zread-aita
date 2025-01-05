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
import { listPdfsQuestions } from "@/lib/api/embed";
import axios from "axios";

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

  const onClickDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // debugger;
    event.stopPropagation();

    if (selectedPdf?.id === pdf.id) {
      // 删除当前对话的文档
      // refreshChatId();
      refreshSession(user, pdf.id, selectedModel);
    }
    setIsDeleting(true);
    const response = await deleteFileFromBucket([pdf.name]);
    if (response.error) {
      toast(`Error deleting file`, {
        description: response.error,
      });
      setIsDeleting(false);
      return;
    }
    toast(`Deleted file`, {
      description: `Deleted ${pdf.name}`,
    });
    await refreshPdfs();
  };

  const onClickOption = async (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!pdf.question) {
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
        const response = await axios.get("/api/pdfs/listQuestions?id=" + pdf.id);
        console.log("questions", response.data?.data);
        pdf.question = response.data?.data;
      } catch (err) {
        // setError("Invalid username or password");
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
