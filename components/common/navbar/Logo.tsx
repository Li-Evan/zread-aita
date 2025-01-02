"use client";

import { FaFilePdf } from "react-icons/fa";
import { IoSparklesSharp } from "react-icons/io5";
import { colors } from "@/lib/consts";
import { FaPlus } from "react-icons/fa6";
import Link from "next/link";
import { useWindowWidth } from "@react-hook/window-size";
import { SettingsMobile } from "@/components/chat/settings/SettingsMobile";
import { useAuth } from "@/context/AuthContext"; // 导入 useAuth

export const logoGraphicSize = 22;

export const logoGraphic = {
  size: 22,
  color: colors.primary,
};

export const Logo = () => {
  const width = useWindowWidth();
  const { user } = useAuth(); // 获取当前用户信息

  let course_name = user?.courses?.[0]?.course_name;
  let product_name = "HKBU AI TA";
  if (course_name) {
    product_name = `${product_name}(${course_name})`;
  }
  const isMobile = width < 750;

  return (
    <Link href="/">
      <div className="mr-6 flex items-center space-x-2">
        <div className="flex space-x-1.5 text-primary items-center">
          <IoSparklesSharp
            color={logoGraphic.color}
            size={logoGraphic.size - 4}
          />
        </div>
        <div className="flex space-x-2 text-sm md:text-md items-center">
          <span className="inline-block text-gray-600">/</span>
          <span className="font-bold inline-block">{product_name}</span>
          {isMobile && <SettingsMobile />}
        </div>
      </div>
    </Link>
  );
};
