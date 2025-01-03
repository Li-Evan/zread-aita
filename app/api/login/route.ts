import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/db/data/supabase';

export async function POST(req: Request) {
  const { username, password } = await req.json();

  // 查询用户信息
  const { data: users, error } = await supabase
    .from("users")
    .select("id, username, password, nickname")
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
    const course_id = 1;
    // 查询 user_course 表
    const { data: userCourses, error: userCoursesError } = await supabase
      .from("user_course")
      .select("user_id, course_id, role")
      .eq("user_id", user.id) // 确保 user.id 是整数
      .eq("course_id", course_id) // 确保 user.id 是整数

    if (userCoursesError) {
      console.error("User course query error:", userCoursesError);
      return NextResponse.json({ error: "Failed to fetch course info for user" }, { status: 500 });
    }

    if (!userCourses || userCourses.length == 0) {
      console.error("No course found for this user.");
      return NextResponse.json({ error: "No course found for this user" }, { status: 500 });
    }

    const userCourse = userCourses[0];

    console.log("Debug: user_id = ", String(user.id), ", userCourse =", userCourse);

    // 查询 course 表
    const { data: courses, error: coursesError } = await supabase
      .from("course")
      .select("course_id, course_info, course_name")
      .eq("course_id", userCourse.course_id);

    if (coursesError) {
      console.error("Course details query error:", coursesError);
      return NextResponse.json({ error: "Failed to fetch course details" }, { status: 500 });
    }
    if (!courses || courses.length == 0) {
      console.error("No course is found");
      return NextResponse.json({ error: "No course is found" }, { status: 500 });
    }

    const course = courses[0];

    console.log("Debug: courseDetails =", courses);

    let role = "guest"
    if (userCourse.role == 0) {
      role = "student"
    } else if (userCourse.role == 1) {
      role = "teacher"
    }

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: role,
        course: course, // 包含学生的课程信息
      },
    });
  } else {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
}
