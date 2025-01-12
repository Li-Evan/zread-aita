import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePdfs } from "@/providers/PdfsProvider";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { PdfOption } from "./PdfOption";
import { MdRefresh } from "react-icons/md";

export const PdfSettings = () => {
  const { pdfs, refreshPdfs } = usePdfs();

  return (
    <div className="pt-6">
      <div className="flex-col flex space-y-3">
        <div className="flex flex-col space-y-1">
          <div className="flex justify-between items-center w-full">
            <span className="text-sm">Available Resources</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={refreshPdfs}
              className="w-6 h-6 rounded-full hover:bg-accent"
            >
              <MdRefresh className="h-4 w-4" />
            </Button>
          </div>
          {/* <span className="text-[0.7rem] text-foreground opacity-80">
            The PDFs used in the class:
          </span> */}
        </div>
        <ScrollArea className="h-60 rounded-md border border-border/40 overflow-y-auto">
          <div className="p-4">
            <h4 className="mb-4 text-sm font-semibold leading-none">PDFs</h4>
            {pdfs.length === 0 && (
              <div className="h-full text-[0.7rem] flex items-center justify-center">
                No PDFs detected
              </div>
            )}
            {pdfs.map((pdf) => (
              <PdfOption key={pdf.id} pdf={pdf} />
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
