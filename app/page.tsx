"use client";

import { useState, useEffect } from "react";
import { Settings } from "@/components/chat/settings/Settings";
import { ChatPanel } from "@/components/chat/ChatPanel";
import LoginModal from "@/components/LoginModal";
import { useAuth, User } from "@/context/AuthContext";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";

// Dynamically import the CourseSelectionPage component
const CourseSelectionPage = dynamic(() => import("./components/CourseSelectionPage"), {
  loading: () => <div>Loading course selection...</div>,
});

interface CourseType {
  course_id: number;
  course_name: string;
  course_info?: string;
  role: number;
}

export default function Home() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [needCourseSelection, setNeedCourseSelection] = useState(false);

  useEffect(() => {
    // Anti-loop safeguard: Check if we've redirected too many times
    try {
      const loopCount = parseInt(sessionStorage.getItem('redirectLoopCount') || '0');
      if (loopCount > 3) {
        console.error('Too many redirects detected. Stopping redirect loop.');
        sessionStorage.removeItem('redirectLoopCount');
        localStorage.removeItem('needCourseSelection');
        setLoading(false);
        return;
      }
      
      // Increment loop counter
      sessionStorage.setItem('redirectLoopCount', (loopCount + 1).toString());
    } catch (e) {
      // In case sessionStorage is not available
      console.error('Error accessing sessionStorage:', e);
    }
    
    const storedUser = localStorage.getItem("user");
    console.log("storedUser", storedUser);
    
    // Check if we need to force course selection (set by PdfsProvider or UserMenu)
    const needCourseSelectionFlag = localStorage.getItem("needCourseSelection");
    if (needCourseSelectionFlag === "true") {
      // Clear the flag
      localStorage.removeItem("needCourseSelection");
      // Force course selection regardless of existing course
      setNeedCourseSelection(true);
      setLoading(false);
      
      // Reset redirect counter as we've successfully handled this case
      sessionStorage.setItem('redirectLoopCount', '0');
      return;
    }
    
    try {
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        
        // Validate that userData has the required fields for a User
        if (
          userData && 
          typeof userData === 'object' && 
          'id' in userData && 
          'username' in userData && 
          'nickname' in userData
        ) {
          const typedUserData = userData as User;
          setUser(typedUserData);
          
          // Check if user has selected a course
          if (typedUserData.courses && typedUserData.courses.length > 0) {
            // If user has last_selected_course_id and that course exists
            if (typedUserData.last_selected_course_id) {
              const selectedCourse = typedUserData.courses.find(
                (course) => course.course_id === typedUserData.last_selected_course_id
              );
              
              if (selectedCourse) {
                // Course exists, update current course if needed
                if (!typedUserData.course || typedUserData.course.course_id !== selectedCourse.course_id) {
                  // Determine role based on the selected course
                  let role = "guest";
                  if (selectedCourse.role === 0) {
                    role = "student";
                  } else if (selectedCourse.role === 1) {
                    role = "teacher";
                  }
                  
                  const updatedUser: User = {
                    ...typedUserData,
                    role,
                    course: selectedCourse,
                  };
                  
                  localStorage.setItem("user", JSON.stringify(updatedUser));
                  setUser(updatedUser);
                }
                setNeedCourseSelection(false);
              } else {
                // Selected course doesn't exist anymore
                setNeedCourseSelection(true);
              }
            } else {
              // No last selected course, need to select one
              setNeedCourseSelection(true);
            }
          } else {
            // No courses available
            setNeedCourseSelection(true);
          }
        } else {
          setIsLoginOpen(true);
        }
      } else {
        setIsLoginOpen(true);
      }
    } catch (e) {
      console.error("Error parsing user data:", e);
      setIsLoginOpen(true);
    }
    
    setLoading(false);
  }, [setUser]);

  // 处理登录成功后的状态更新
  const handleLoginSuccess = () => {
    setIsLoginOpen(false);
    
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const userData = JSON.parse(userStr);
        
        if (
          userData && 
          typeof userData === 'object' && 
          'id' in userData && 
          'username' in userData && 
          'nickname' in userData
        ) {
          const typedUserData = userData as User;
          setUser(typedUserData);
          
          // Check if user needs to select a course
          if (typedUserData.courses && typedUserData.courses.length > 0) {
            if (typedUserData.last_selected_course_id) {
              const selectedCourse = typedUserData.courses.find(
                (course) => course.course_id === typedUserData.last_selected_course_id
              );
              setNeedCourseSelection(!selectedCourse);
            } else {
              setNeedCourseSelection(true);
            }
          } else {
            setNeedCourseSelection(true);
          }
        }
      }
    } catch (e) {
      console.error("Error parsing user data:", e);
    }
  };

  // If still loading
  if (loading) {
    return <div>Loading...</div>;
  }

  // If not logged in
  if (!user) {
    return (
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // If user needs to select a course
  if (needCourseSelection) {
    // Only show course selection if the user has courses
    if (user?.courses && user.courses.length > 0) {
      return <CourseSelectionPage />;
    } else {
      // Display a message for users without any courses
      return (
        <main className="flex h-[calc(100vh-57px)] overflow-hidden relative">
          <div className="flex flex-col items-center justify-center w-full">
            <div className="max-w-md p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
              <h1 className="text-2xl font-bold text-center mb-4 dark:text-white">No Courses Available</h1>
              <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
                You are not enrolled in any courses. Please contact your administrator to get access.
              </p>
              <Button 
                className="w-full" 
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </main>
      );
    }
  }

  // If logged in and course is selected
  return (
    <main className="flex h-[calc(100vh-57px)] overflow-hidden relative">
      <Settings />
      <ChatPanel />
    </main>
  );
}

// Add the logout handler function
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
  
  // Redirect to home page
  window.location.href = '/';
};
