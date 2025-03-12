import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { TokenTextSplitter } from "langchain/text_splitter";

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

export const tokenSplitter = new TokenTextSplitter({
  encodingName: "cl100k_base",
  chunkSize: 4000,
  chunkOverlap: 100,
});

// Add utility function to manually trigger PDF refresh
export function triggerPdfRefresh() {
  // Create a custom event that we can listen for in the PdfsProvider
  const event = new Event('pdf-refresh');
  window.dispatchEvent(event);
  
  // Also manually notify other tabs/windows of user state change
  // This is needed because localStorage only triggers events across tabs
  // when changed from a different tab, not the current one
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      // Temporarily remove and add back with same data to trigger storage event
      localStorage.removeItem('user');
      localStorage.setItem('user', userStr);
    }
  } catch (e) {
    console.error('Error triggering PDF refresh:', e);
  }
}
