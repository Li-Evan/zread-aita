"use client";

import { usePdfs } from "@/providers/PdfsProvider";
import { Viewer, Worker, SpecialZoomLevel } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { ChatPdfEmptyViewer } from "./ChatPdfEmptyViewer";
import { Button } from "@/components/ui/button";
import { Expand, ZoomIn, ZoomOut } from "lucide-react";
import { useRef } from "react";
import type { PluginFunctions } from "@react-pdf-viewer/core";

export const ChatPdfViewer = () => {
  const { selectedPdf } = usePdfs();
  const pluginFunctionsRef = useRef<PluginFunctions | null>(null);

  const handleZoomOut = () => {
    if (pluginFunctionsRef.current) {
      const currentScale = pluginFunctionsRef.current.getViewerState().scale;
      pluginFunctionsRef.current.zoom(currentScale - 0.2);
    }
  };

  const handleZoomIn = () => {
    if (pluginFunctionsRef.current) {
      const currentScale = pluginFunctionsRef.current.getViewerState().scale;
      pluginFunctionsRef.current.zoom(currentScale + 0.2);
    }
  };

  const handleFitToWidth = () => {
    if (pluginFunctionsRef.current) {
      pluginFunctionsRef.current.zoom(SpecialZoomLevel.PageWidth);
    }
  };

  return (
    <>
      {selectedPdf ? (
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
          <div className="w-full h-[calc(100%-15px)] relative">
            <div className="absolute top-2 right-2 z-50 flex gap-2">
              <Button
                onClick={handleZoomOut}
                variant="outline"
                size="icon"
                className="bg-white/80 hover:bg-white dark:bg-gray-800/80 dark:hover:bg-gray-800"
                title="Zoom out"
              >
                <ZoomOut className="h-4 w-4 dark:text-white" />
              </Button>
              <Button
                onClick={handleZoomIn}
                variant="outline"
                size="icon"
                className="bg-white/80 hover:bg-white dark:bg-gray-800/80 dark:hover:bg-gray-800"
                title="Zoom in"
              >
                <ZoomIn className="h-4 w-4 dark:text-white" />
              </Button>
              <Button
                onClick={handleFitToWidth}
                variant="outline"
                size="icon"
                className="bg-white/80 hover:bg-white dark:bg-gray-800/80 dark:hover:bg-gray-800"
                title="Fit to width"
              >
                <Expand className="h-4 w-4 dark:text-white" />
              </Button>
            </div>
            <Viewer 
              fileUrl={selectedPdf.url}
              defaultScale={SpecialZoomLevel.PageWidth}
              plugins={[
                {
                  install: (pluginFunctions) => {
                    pluginFunctionsRef.current = pluginFunctions;
                  },
                  uninstall: () => {
                    pluginFunctionsRef.current = null;
                  },
                },
              ]}
            />
          </div>
        </Worker>
      ) : (
        <ChatPdfEmptyViewer />
      )}
    </>
  );
};
