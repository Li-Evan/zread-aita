import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { colors } from "@/lib/consts";
import { CiSettings } from "react-icons/ci";
import { ModelSettings } from "./ModelSettings";
import { PdfSettings } from "./PdfSettings";
import { settingsGraphic } from "./SettingsToggle";
import { useAuth } from '@/context/AuthContext'; // 导入 useAuth

export const SettingsMobile = () => {
  const { user } = useAuth(); // 获取当前用户信息

  return (
    <Sheet>
      {/* <SheetTrigger>
        <CiSettings size={settingsGraphic.size} color={colors.primary} />
      </SheetTrigger> */}
      <SheetContent>
        <SheetHeader className="text-left">
          <SheetTitle>Settings</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col px-3 pt-3 h-full overflow-y-scroll">
          {user?.role == 'teacher' && <ModelSettings />}
          <PdfSettings />
        </div>
      </SheetContent>
    </Sheet>
  );
};
