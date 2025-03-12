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
    // Specifically remove user-related data instead of clearing everything
    localStorage.removeItem('user');
    localStorage.removeItem('needCourseSelection');
    
    // Any other user-specific items that should be cleared on logout
    // For example: localStorage.removeItem('userPreferences');
    
    // Redirect to the sign-in page rather than home page
    window.location.href = '/sign-in';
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