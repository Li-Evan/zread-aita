import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/db/data/supabase';

export async function POST(req: Request) {
  const { username, password } = await req.json();

  // 查询用户信息
  const { data: users, error } = await supabase
    .from("users")
    .select("id, username, password, role")
    .eq("username", username);

  if (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "Database query failed" }, { status: 500 });
  }

  if (!users || users.length === 0) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const user = users[0];
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (isPasswordValid) {
    let courses: any[] = [];

    if (user.role === "student") {
      // 查询 student_course 表
      const { data: studentCourses, error: studentCourseError } = await supabase
        .from("student_course")
        .select("course_id, student_id")
        // .eq("student_id", parseInt(user.id, 10)) // 确保 user.id 是整数
        .eq("course_id", 1) // 确保 user.id 是整数

      if (studentCourseError) {
        console.error("Student course query error:", studentCourseError);
        return NextResponse.json({ error: "Failed to fetch student courses" }, { status: 500 });
      }

      console.log("Debug: student_id = ", String(user.id), ", studentCourses =", studentCourses);

      if (studentCourses && studentCourses.length > 0) {
        const courseIds = studentCourses.map((sc) => sc.course_id);

        // courses = courseIds;
        // 查询 course 表
        const { data: courseDetails, error: courseDetailsError } = await supabase
          .from("course")
          .select("course_id, course_info, course_name")
          .in("course_id", courseIds);

        if (courseDetailsError) {
          console.error("Course details query error:", courseDetailsError);
          return NextResponse.json({ error: "Failed to fetch course details" }, { status: 500 });
        }

        console.log("Debug: courseDetails =", courseDetails);
        courses = courseDetails;
      }
    }

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        courses, // 包含学生的课程信息
      },
    });
  } else {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
}
