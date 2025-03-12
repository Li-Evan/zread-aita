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
import { MdDownloading, MdOutlineDelete, MdOutlineEdit } from "react-icons/md";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { deletePdf, listPresetQuestions, updatePdfName } from "@/lib/api/pdf";
import { Input } from "@/components/ui/input";

export interface PdfOptionInterface {
  pdf: Pdf;
}

export const pdfOptionGraphic = {
  size: 18,
};

export const PdfOption: FC<PdfOptionInterface> = ({ pdf }) => {
  const { refreshPdfs, selectedPdf, setSelectedPdf } = usePdfs();
  const { resetChat } = useChat();
  const { user } = useAuth();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(pdf.name);

  // TODO: support to delete in the both pdf table and storage.
  const onClickDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // debugger;
    event.stopPropagation();

    if (selectedPdf?.id === pdf.id) {
      resetChat();
    }
    setIsDeleting(true);

    try {
      await deletePdf(pdf.id);
      toast(`Deleted file`, {
        description: `Deleted ${pdf.name}`,
      });
      await refreshPdfs();
    } catch (error) {
      toast(`Error deleting file`, {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      setIsDeleting(false);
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
  };

  const onClickOption = async (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!pdf.preset_questions) {
      try {
        const preset_questions = await listPresetQuestions(pdf.id);
        pdf.preset_questions = preset_questions;
      } catch (err) {
        console.error("List preset questions error: ", err)
      }
    }
    setSelectedPdf(pdf);
    console.log("selected", pdf);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent onClick
    setIsEditing(true);
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePdfName(pdf.id, newName);
      // Refresh the PDF list 
      // await refreshPdfs(); 
      // Update the pdf name locally
      pdf.name = newName;
      setIsEditing(false);
    } catch (error) {
      toast('Failed to update name', {
        description: 'Please try again later'
      });
    }
  };

  return (
    <>
      <div
        className="text-[0.7rem] grid grid-cols-[1fr,auto] gap-2 items-start hover:cursor-pointer hover:bg-accent p-1 rounded-md"
        onClick={onClickOption}
      >
        {user?.role === "teacher" && isEditing ? (
          <form onSubmit={handleNameSubmit} className="w-full" onClick={e => e.stopPropagation()}>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="h-6 text-[0.7rem]"
              autoFocus
              onBlur={() => setIsEditing(false)}
            />
          </form>
        ) : (
          <div className="break-words hyphens-auto pr-1 leading-tight">
            {pdf.name}
          </div>
        )}
        
        {user?.role === "teacher" && (
          <div className="flex items-start space-x-1 flex-shrink-0 flex-nowrap min-w-[56px] justify-end pt-0.5">
            <Button
              className="text-primary w-5 h-5 p-0 hover:text-blue-500 hover:cursor-pointer transition-all z-10"
              onClick={handleEditClick}
              variant="ghost"
              size="icon"
            >
              <MdOutlineEdit size={pdfOptionGraphic.size} />
            </Button>
            <Button
              className={cn(
                "text-primary w-5 h-5 p-0 hover:text-red-500 hover:cursor-pointer transition-all z-10",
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
          </div>
        )}
      </div>
      <Separator className="my-2" />
    </>
  );
};
