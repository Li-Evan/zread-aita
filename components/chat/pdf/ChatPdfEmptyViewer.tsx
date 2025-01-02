import { colors } from "@/lib/consts";
import { VscEmptyWindow } from "react-icons/vsc";
import { useAuth } from '@/context/AuthContext'; // 导入 useAuth

export const chatPdfEmptyViewerGraphic = {
  size: 60,
};

export const ChatPdfEmptyViewer = () => {
  const { user } = useAuth(); // 获取当前用户信息

  return (
    <div className="h-full w-full items-center justify-center flex">
      <div className="flex flex-col items-center">
        <VscEmptyWindow
          color={colors.primary}
          size={chatPdfEmptyViewerGraphic.size}
        />
        {/* <span className="mt-6 text-xl">Wow, so empty</span> */}


        <span className="mt-6 text-xl">{(user?.role == 'teacher')?'Pick or upload a PDF to get started!':'Pick a PDF to get started!'}</span>
        {/* <span className="mt-3 text-sm bg-primary px-2 py-1 rounded-md">
          Pick or upload a PDF to get started!
        </span> */}
      </div>
    </div>
  );
};
