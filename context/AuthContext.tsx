"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// 定义用户信息类型
export type User = {
  id: number;
  username: string;
  nickname: string;
  role: string;
  course: {
    course_id: number;
    course_name: string;
    course_info?: string;
    role: number;
  };
  courses?: Array<{
    course_id: number;
    course_name: string;
    course_info?: string;
    role: number;
  }>;
  last_selected_course_id?: number;
} | null;

const AuthContext = createContext<{
  user: User;
  isUserLoaded: boolean;
  setUser: React.Dispatch<React.SetStateAction<User>>;
}>({
  user: null,
  isUserLoaded: false,
  setUser: () => {}, // 默认空实现
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User>(null);
  const [isUserLoaded, setIsUserLoaded] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user) {
          setUser(user); // 如果 localStorage 中有用户信息，更新状态
        }
      } catch (e) {
        console.error("Failed to parse user from localStorage:", e);
      }
    }
    setIsUserLoaded(true); // 标记加载完成
  }, []);

  return (
    <AuthContext.Provider value={{ user, isUserLoaded, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
