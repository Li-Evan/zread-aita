'use client'; // 标记这个组件为客户端组件

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { IconSeparator } from '@/components/ui/icon';
import { FaArrowRightToBracket } from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext'; // 导入 useAuth
import { LogoutButton } from '@/components/ui/logout-button';

function UserOrLogin() {
  const { user } = useAuth(); // 从全局状态获取用户信息

  return (
    <>
      <div className="flex items-center gap-4">
        <IconSeparator className="w-6 h-6 text-muted-foreground/50" />
        {user ? (
          // 如果用户已经登录，显示用户信息
          <div className="flex items-center gap-2">
            <span>Welcome, {user.nickname} ({user.role})</span>
            <LogoutButton />
          </div>
        ) : (
          // 如果没有登录，显示登录按钮
          <Button variant="outline" asChild className="-ml-2">
            Login
          </Button>
        )}
      </div>
    </>
  );
}

export function Header() {
  return (
    <div className="flex items-center">
      <React.Suspense fallback={<div className="flex-1 overflow-auto" />}>
        <UserOrLogin />
      </React.Suspense>
    </div>
  );
}
