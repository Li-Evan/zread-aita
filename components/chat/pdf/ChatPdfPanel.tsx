import { ChatPdfControlPanel } from "./ChatPdfControlPanel";
import { ChatPdfViewer } from "./ChatPdfViewer";
import { useAuth } from '@/context/AuthContext'; // 导入 useAuth

export const ChatPdfPanel = () => {
  const { user } = useAuth(); // 获取当前用户信息

  return (
    <div className="h-full w-full overflow-y-scroll">
      <div className="flex flex-col flex-no-wrap h-full overflow-y-auto">
        {/* 只有当角色不是 student 时才显示 ChatPdfControlPanel */}
        {user?.role !== 'student' && <ChatPdfControlPanel />}
        <ChatPdfViewer />
      </div>
    </div>
  );
};
