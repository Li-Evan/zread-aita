'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/db/data/supabase';

type Course = {
  course_id: number;
  course_name: string;
  course_info?: string;
  role: number;
};

export default function CourseSelector() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Get user and courses from local storage (not session storage)
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        if (userData.courses && userData.courses.length > 0) {
          setCourses(userData.courses);
          
          // Set the selected course based on last_selected_course_id or default to first course
          if (userData.last_selected_course_id) {
            const lastSelected = userData.courses.find(
              (course: Course) => course.course_id === userData.last_selected_course_id
            );
            if (lastSelected) {
              setSelectedCourse(lastSelected);
            } else {
              setSelectedCourse(userData.courses[0]);
            }
          } else {
            setSelectedCourse(userData.courses[0]);
          }
        }
      } catch (error) {
        console.error('Error parsing user data in CourseSelector:', error);
      }
    }
  }, []);

  const handleCourseChange = async (course: Course) => {
    setSelectedCourse(course);
    setIsOpen(false);
    
    // Update the current user in local storage (not session storage)
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        
        // Determine role based on the selected course
        let role = "guest";
        if (course.role === 0) {
          role = "student";
        } else if (course.role === 1) {
          role = "teacher";
        }
        
        // Update user data with current selection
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
          
          // Add a small delay to ensure database update is complete
          setTimeout(() => {
            console.log('Redirecting to home page...');
            // Force navigation to the home page
            window.location.href = '/';
          }, 500);
        } catch (error) {
          console.error('Error updating last selected course:', error);
        }
      } catch (error) {
        console.error('Error handling course change:', error);
      }
    }
  };

  if (!courses.length) {
    return null;
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 bg-gray-100 rounded hover:bg-gray-200"
      >
        <span>
          {selectedCourse?.course_name || 'Select a course'}
          <span className="ml-2 text-xs">
            ({selectedCourse?.role === 0 ? 'Student' : 'Teacher'})
          </span>
        </span>
        <svg 
          className="w-4 h-4" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 z-10 w-full mt-1 bg-white border rounded shadow-lg">
          {courses.map((course) => (
            <button
              key={course.course_id}
              className="block w-full p-2 text-left hover:bg-gray-100"
              onClick={() => handleCourseChange(course)}
            >
              {course.course_name} 
              <span className="ml-2 text-xs text-gray-500">
                ({course.role === 0 ? 'Student' : 'Teacher'})
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
} 