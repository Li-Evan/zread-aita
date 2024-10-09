"use client";

import { useState, useEffect } from "react";
import { Settings } from "@/components/chat/settings/Settings";
import { ChatPanel } from "@/components/chat/ChatPanel";
import LoginModal from "@/components/LoginModal";
import { useAuth } from "@/context/AuthContext"; // 导入 useAuth

export default function Home() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { user, setUser } = useAuth(); // 获取全局的用户状态
  const [loading, setLoading] = useState(true); // 加载状态

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    console.log("storedUser", storedUser);
    let user;
    try {
      if (storedUser) {
        user = JSON.parse(storedUser);
      }
    } catch (e) {}
    if (!user) {
      setIsLoginOpen(true); // 如果没有用户信息，弹出登录弹窗
    } else {
      setUser(user); // 如果有用户信息，更新全局状态
    }
    setLoading(false); // 加载完成
  }, [setUser]);

  // 处理登录成功后的状态更新
  const handleLoginSuccess = () => {
    setIsLoginOpen(false);
    let user;
    try {
      user = localStorage.getItem("user");

      if (user) {
        user = JSON.parse(user);
        setUser(user); // 更新全局状态
      }
    } catch (e) {}
  };

  // 如果加载还没完成，显示加载状态
  if (loading) {
    return <div>Loading...</div>;
  }

  // 如果没有登录，不渲染其他内容
  if (!user) {
    return (
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // 登录成功后展示页面内容
  return (
    <main className="flex h-[calc(100vh-57px)] overflow-hidden relative">
      <Settings />
      <ChatPanel />
    </main>
  );
}
