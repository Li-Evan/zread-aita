'use client'

import * as React from 'react'
import { Button, type ButtonProps } from '@/components/ui/button'

interface LoginButtonProps extends ButtonProps {
  showGithubIcon?: boolean
  text?: string
}

export function LogoutButton({
  text = 'Logout',
  showGithubIcon = true,
  className,
  ...props
}: LoginButtonProps) {
  const [isLoading, setIsLoading] = React.useState(false)

  const handleLogout = async () => {
    // Clear local storage
    localStorage.clear(); // or specific items: localStorage.removeItem('yourItemKey');

    // Redirect to home page
    window.location.href = '/';
  };

  // 登录成功后展示页面内容
  return (
    <>
      <Button onClick={handleLogout}>
        Logout
      </Button>
    </>
  );
}