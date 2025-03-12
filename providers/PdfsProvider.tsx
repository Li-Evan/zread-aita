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
import { useRouter } from "next/navigation";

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
  const [courseId, setCourseId] = useState<string | null>(null);
  const router = useRouter();

  // Get the course ID from the user's selected course when component mounts
  // Also set up listener to refresh when user data changes
  useEffect(() => {
    const getUserCourseId = () => {
      try {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const userData = JSON.parse(userStr);
          if (userData?.course?.course_id) {
            const courseIdStr = String(userData.course.course_id);
            setCourseId(courseIdStr);
            return courseIdStr;
          }
        }
        // No course selected, need to redirect
        return null;
      } catch (error) {
        console.error("Error getting course ID:", error);
        return null;
      }
    };

    // Function to load PDFs
    const loadPdfs = () => {
      console.log("PdfsProvider: Checking for user and course data");
      // First, check if user is logged in at all
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        // If no user is logged in, don't try to redirect to course selection
        // Let the normal authentication flow handle this case
        console.log("No user logged in, skipping course selection");
        return;
      }
      
      const selectedCourseId = getUserCourseId();
      
      if (selectedCourseId) {
        // Course ID found, load PDFs
        console.log("PdfsProvider: Loading PDFs for course", selectedCourseId);
        listPdfs(selectedCourseId).then((pdfs) => {
          setPdfs(pdfs.sort((a, b) => a.name.localeCompare(b.name)));
        });
      } else {
        // Check if the user has any courses before redirecting
        try {
          const userData = JSON.parse(userStr);
          // Only redirect to course selection if user has courses to select from
          if (userData.courses && userData.courses.length > 0) {
            console.log("User logged in but no course selected, redirecting to course selection");
            // Clear PDFs
            setPdfs([]);
            
            // Set flag to trigger course selection
            if (typeof window !== 'undefined') {
              localStorage.setItem('needCourseSelection', 'true');
              // Navigate to the home page to trigger course selection
              window.location.href = '/';
            }
          } else {
            // User has no courses, don't redirect to course selection
            console.log("User has no courses, not redirecting to course selection");
            setPdfs([]);
          }
        } catch (error) {
          console.error("Error checking user courses:", error);
          setPdfs([]);
        }
      }
    };

    // Initial load
    loadPdfs();

    // Set up a storage event listener to detect when localStorage changes
    // This helps us react when the user logs in from another component
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "user" && event.newValue) {
        console.log("User data changed in localStorage, refreshing PDFs");
        loadPdfs();
      }
    };

    // Custom event handler for direct refresh triggering
    const handleCustomRefresh = () => {
      console.log("Received custom pdf-refresh event, refreshing PDFs");
      loadPdfs();
    };

    // Add event listeners
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("pdf-refresh", handleCustomRefresh);

    // Clean up
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("pdf-refresh", handleCustomRefresh);
    };
  }, []);

  const refreshPdfs = async () => {
    // First check if a user is logged in
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      // If no user is logged in, don't try to redirect
      console.log("No user logged in, skipping course selection in refreshPdfs");
      setPdfs([]);
      return;
    }
    
    // Always get the latest courseId from localStorage when refreshing
    try {
      const userData = JSON.parse(userStr);
      if (userData?.course?.course_id) {
        const newCourseId = String(userData.course.course_id);
        setCourseId(newCourseId);
        
        // Load PDFs with the course ID
        const pdfs = await listPdfs(newCourseId);
        setPdfs(pdfs.sort((a, b) => a.name.localeCompare(b.name)));
        return;
      }
      
      // Only redirect if we have a user but no course
      console.log("User logged in but no course selected in refreshPdfs");
      setPdfs([]);
      
      // Set flag to trigger course selection
      if (typeof window !== 'undefined') {
        localStorage.setItem('needCourseSelection', 'true');
        // Navigate to the home page to trigger course selection
        window.location.href = '/';
      }
    } catch (error) {
      console.error("Error refreshing PDFs:", error);
      setPdfs([]);
    }
  };

  useEffect(() => {
    const doesSelectedPdfExist = pdfs.find((pdf) => pdf.id === selectedPdf?.id);

    if (!doesSelectedPdfExist) {
      setSelectedPdf(undefined);
    }
  }, [pdfs, selectedPdf?.id]);

  const value = useMemo(
    () => ({
      pdfs,
      selectedPdf,
      setSelectedPdf,
      refreshPdfs,
    }),
    [pdfs, selectedPdf]
  );

  return <PdfsContext.Provider value={value}>{children}</PdfsContext.Provider>;
};
