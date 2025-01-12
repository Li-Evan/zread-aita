import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePdfs } from "@/providers/PdfsProvider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PdfOption } from "./PdfOption";
import { MdRefresh } from "react-icons/md";

export const PdfSettings = () => {
  const { pdfs, refreshPdfs } = usePdfs();

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex flex-col space-y-1 pt-6">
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
      </div>
      <div className="mt-3 flex-1 min-h-0">
        <ScrollArea className="h-full rounded-md border border-border/40">
          <div className="p-4 h-full">
            <div className="flex flex-col h-full">
              <h4 className="mb-4 text-sm font-semibold leading-none">PDFs</h4>
              {pdfs.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-[0.7rem]">No PDFs detected</span>
                </div>
              ) : (
                <div className="flex-1">
                  {pdfs.map((pdf) => (
                    <PdfOption key={pdf.id} pdf={pdf} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
