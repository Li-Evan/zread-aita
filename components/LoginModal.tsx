"use client";

import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext"; // 导入 useAuth
import { Button } from "./ui/button";
import { triggerPdfRefresh } from "@/lib/utils"; // Import the utility function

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
  const { setUser } = useAuth(); // 使用全局的 setUser 函数来更新用户状态

  const handleLogin = async () => {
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
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ textAlign: 'center', display: 'block', marginBottom: '10px', height: '30px' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ textAlign: 'center', display: 'block', marginBottom: '10px', height: '30px' }}
          />
          <Button onClick={handleLogin}>Login</Button>
          {error && <p style={{ color: "red" }}>{error}</p>}
          {/* <Button onClick={onClose}>Close</Button> */}
        </div>
      </div>
    </div>
  );
}
