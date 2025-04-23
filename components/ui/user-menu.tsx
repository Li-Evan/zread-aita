'use client';

import * as React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FaChevronDown, FaBook, FaSignOutAlt, FaUser, FaListUl, FaLock } from 'react-icons/fa';
import Link from 'next/link';

export function UserMenu() {
  const { user } = useAuth();
  const [open, setOpen] = React.useState(false);

  // Handle course selection
  const handleCourseSelect = () => {
    if (typeof window !== 'undefined') {
      // Get current user data
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          
          // Clear the selected course indicators to force course selection
          userData.last_selected_course_id = null;
          
          // Update the user data in localStorage
          localStorage.setItem('user', JSON.stringify(userData));
        }
      } catch (error) {
        console.error('Error modifying user data:', error);
      }
      
      // Set flag to trigger course selection
      localStorage.setItem('needCourseSelection', 'true');
      
      // Navigate to the home page to trigger course selection
      window.location.href = '/';
    }
  };

  // Handle logout
  const handleLogout = () => {
    // Remove specific user-related items instead of clearing everything
    localStorage.removeItem('user');
    localStorage.removeItem('needCourseSelection');
    
    // Reset the redirect loop counter to prevent any infinite loops
    try {
      sessionStorage.removeItem('redirectLoopCount');
    } catch (e) {
      console.error('Error accessing sessionStorage:', e);
    }
    
    // Redirect to home page instead of sign-in
    window.location.href = '/';
  };

  if (!user) return null;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 h-8 px-2">
          <FaUser className="h-4 w-4" />
          <span className="hidden sm:inline">{user.nickname}</span>
          <span className="text-xs text-muted-foreground">({user.role})</span>
          <FaChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Course information */}
        {user.course && (
          <>
            <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
              CURRENT COURSE
            </DropdownMenuLabel>
            <DropdownMenuItem disabled className="py-2 px-3 flex items-center cursor-default opacity-100">
              <FaBook className="mr-2 h-4 w-4 text-primary" />
              <span className="text-sm font-medium">
                {user.course.course_name}
              </span>
            </DropdownMenuItem>
          </>
        )}
        
        {/* Course selection option */}
        <DropdownMenuItem onClick={handleCourseSelect} className="cursor-pointer mt-1">
          <FaBook className="mr-2 h-4 w-4" />
          <span>Change Course</span>
        </DropdownMenuItem>
        
        {/* View All Courses Link */}
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/courses">
            <FaListUl className="mr-2 h-4 w-4" />
            <span>View All Courses</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Change Password Link */}
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/change-password">
            <FaLock className="mr-2 h-4 w-4" />
            <span>Change Password</span>
          </Link>
        </DropdownMenuItem>
        
        {/* Logout option */}
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-500 hover:text-red-500">
          <FaSignOutAlt className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 