"use client";

import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext"; // 导入 useAuth
import { Button } from "./ui/button";
import { triggerPdfRefresh } from "@/lib/utils"; // Import the utility function
import { Input } from "./ui/input";
import { FaUser, FaLock, FaSignInAlt } from "react-icons/fa";

export default function LoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuth(); // 使用全局的 setUser 函数来更新用户状态

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post("/api/login", { username, password });

      if (response.data.message === "Login successful") {
        // 登录成功，缓存用户信息
        const user = response.data.user;

        if (user && user.id) { // 确保 user 包含 id 字段
          localStorage.setItem("user", JSON.stringify(user)); // 缓存到 localStorage

          setUser(user); // 更新全局用户状态
          
          // Trigger PDF refresh - this will handle loading PDFs without page reload
          triggerPdfRefresh();
          
          // Call the success callback
          onLoginSuccess(); // 调用父组件传递的登录成功回调
        }
      }
    } catch (err) {
      setError("Invalid username or password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sign in to your account</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 dark:text-gray-500">
                <FaUser />
              </div>
              <Input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-10 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 dark:text-gray-500">
                <FaLock />
              </div>
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-10 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600"
              />
            </div>

            {error && (
              <div className="text-sm text-red-500 dark:text-red-400 p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <Button 
              onClick={handleLogin} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <FaSignInAlt className="mr-2" />
                  Sign In
                </span>
              )}
            </Button>
          </div>
        </div>
        
        <div className="px-8 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            AI Tutor • Contact administrator for access
          </p>
        </div>
      </div>
    </div>
  );
}
