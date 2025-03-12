"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/db/data/supabase";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// Define the course type based on the Supabase schema
type Course = {
  course_id: number;
  course_name: string;
  course_info: any; // Using 'any' since course_info is stored as JSONB
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    // Fetch courses from Supabase
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("course")
          .select("*");

        if (error) {
          throw error;
        }

        setCourses(data || []);
      } catch (error: any) {
        console.error("Error fetching courses:", error);
        setError(error.message || "Failed to fetch courses");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Check if user is logged in
  useEffect(() => {
    if (!user) {
      // Redirect to home if not logged in
      router.push("/");
    }
  }, [user, router]);

  // Function to display course info in a readable format
  const displayCourseInfo = (courseInfo: any) => {
    if (!courseInfo) return "No additional information";
    
    // If courseInfo is a string, return it directly
    if (typeof courseInfo === "string") return courseInfo;
    
    // If courseInfo is an object, format it nicely
    try {
      if (typeof courseInfo === "object") {
        return Object.entries(courseInfo)
          .map(([key, value]) => `${key}: ${value}`)
          .join(", ");
      }
      return JSON.stringify(courseInfo);
    } catch (e) {
      return "Unable to display course information";
    }
  };

  if (!user) {
    return null; // Don't render anything if not logged in (will redirect)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">All Courses</h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-lg">Loading courses...</p>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg text-center">
          <p className="text-lg">No courses available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.course_id}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">{course.course_name}</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {displayCourseInfo(course.course_info)}
              </p>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Course ID: {course.course_id}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 