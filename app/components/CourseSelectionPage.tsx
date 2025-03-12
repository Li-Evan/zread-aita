'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/db/data/supabase';
import { triggerPdfRefresh } from '@/lib/utils';

type Course = {
  course_id: number;
  course_name: string;
  course_info?: string;
  role: number;
};

export default function CourseSelectionPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const router = useRouter();

  useEffect(() => {
    // Get user and courses from local storage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const userData = JSON.parse(userStr);
      if (userData.courses && userData.courses.length > 0) {
        setCourses(userData.courses);
      }
    }
  }, []);

  const handleCourseSelect = async (course: Course) => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const userData = JSON.parse(userStr);
      
      // Determine role based on the selected course
      let role = "guest";
      if (course.role === 0) {
        role = "student";
      } else if (course.role === 1) {
        role = "teacher";
      }
      
      // Update user data with selected course
      const updatedUser = {
        ...userData,
        role,
        course,
        last_selected_course_id: course.course_id
      };
      
      // Save to local storage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Update the last_selected_course_id in the database
      try {
        const userId = Number(userData.id);
        const { error } = await supabase
          .from('users')
          .update({ last_selected_course_id: course.course_id })
          .eq('id', userId);
        
        if (error) {
          console.error('Failed to update last selected course:', error);
        } else {
          console.log('Database updated successfully');
        }
        
        // Refresh PDFs for the selected course
        triggerPdfRefresh();
        
        // Add a small delay to ensure database update is complete
        setTimeout(() => {
          console.log('Redirecting to home page...');
          // Force navigation to the home page
          window.location.href = '/';
        }, 100);
      } catch (error) {
        console.error('Error updating last selected course:', error);
      }
    }
  };
  
  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="w-full max-w-md p-8 space-y-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h1 className="text-2xl font-bold text-center dark:text-white">No Courses Available</h1>
          <p className="text-center text-gray-600 dark:text-gray-300">
            You are not enrolled in any courses. Please contact your administrator.
          </p>
          <div className="mt-6 flex justify-center">
            <button
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center dark:text-white">Select a Course</h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-4">
          Please select a course to continue
        </p>
        
        <div className="space-y-2">
          {courses.map((course) => (
            <button
              key={course.course_id}
              onClick={() => handleCourseSelect(course)}
              className="w-full p-4 text-left transition-colors duration-150 bg-white dark:bg-gray-700 
              border dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 
              focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            >
              <div className="font-medium">{course.course_name}</div>
              {course.course_info && (
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-300">{course.course_info}</div>
              )}
              <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 italic">
                {course.role === 0 ? 'Student' : 'Teacher'}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
} 