"use client";

import { listPdfs } from "@/lib/api/pdf";

import { Pdf } from "@/types";
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface PdfsContextProps {
  pdfs: Pdf[];
  selectedPdf?: Pdf;
  setSelectedPdf: (pdf: Pdf) => void;
  refreshPdfs: () => Promise<void>;
}

const PdfsContext = createContext<PdfsContextProps | undefined>(undefined);

export const usePdfs = () => {
  const context = useContext(PdfsContext);

  if (!context) {
    throw new Error("usePdfs must be used within a PdfsProvider");
  }

  return context;
};

interface PdfsProviderProps extends PropsWithChildren {
  initialPdfs?: Pdf[];
}

export const PdfsProvider: FC<PdfsProviderProps> = ({
  children,
  initialPdfs,
}) => {
  const [pdfs, setPdfs] = useState<Pdf[]>(initialPdfs || []);
  const [selectedPdf, setSelectedPdf] = useState<Pdf | undefined>(undefined);

  useEffect(() => {
    listPdfs("1").then((pdfs) => {
      setPdfs(pdfs.sort((a, b) => a.name.localeCompare(b.name)) );
    });
  }, []);

  const refreshPdfs = async () => {
    const pdfs = await listPdfs("1");
    setPdfs(pdfs.sort((a, b) => a.name.localeCompare(b.name)));
  };

  useEffect(() => {
    const doesSelectedPdfExist = pdfs.find((pdf) => pdf.id === selectedPdf?.id);

    if (!doesSelectedPdfExist) {
      setSelectedPdf(undefined);
    }
  }, [pdfs]);

  const value = useMemo(
    () => ({
      pdfs,
      selectedPdf,
      setSelectedPdf,
      refreshPdfs,
    }),
    [pdfs, setPdfs, selectedPdf, setSelectedPdf, refreshPdfs]
  );

  return <PdfsContext.Provider value={value}>{children}</PdfsContext.Provider>;
};
