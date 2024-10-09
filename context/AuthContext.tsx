"use client"; // 添加这一行

import React, { createContext, useContext, useState, useEffect } from "react";

// 定义用户信息类型
type User = {
  username: string;
  role: string;
} | null;

const AuthContext = createContext<{
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
}>({
  user: null,
  setUser: () => {}, // 默认空实现
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user) {
          setUser(user); // 如果 localStorage 中有用户信息，更新状态
        }
      } catch (e) {}
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
