import { User } from "@/context/AuthContext";

export const getStorageKey = (user: User | null, pdfId: string | null) => {
  return user?.id && pdfId ? `chat_session_${user.id}_${pdfId}` : null;
}; 