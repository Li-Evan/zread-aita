import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/db/data/supabase';

export async function POST(req: Request) {
  const { username, password } = await req.json();

  // 查询用户信息
  const { data: users, error } = await supabase
    .from("users")
    .select("id, username, password, nickname, last_selected_course_id")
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
    // 查询用户所有课程
    const { data: userCourses, error: userCoursesError } = await supabase
      .from("user_course")
      .select("user_id, course_id, role")
      .eq("user_id", user.id);

    if (userCoursesError) {
      console.error("User course query error:", userCoursesError);
      return NextResponse.json({ error: "Failed to fetch course info for user" }, { status: 500 });
    }

    // Initialize variables
    let coursesWithRole: any[] = [];
    let selectedCourse = null;
    let role = "guest";

    // Only proceed with course fetching if the user has courses
    if (userCourses && userCourses.length > 0) {
      // 获取所有课程详情
      const courseIds = userCourses.map(uc => uc.course_id);
      const { data: allCourses, error: coursesError } = await supabase
        .from("course")
        .select("course_id, course_info, course_name")
        .in("course_id", courseIds);

      if (coursesError) {
        console.error("Course details query error:", coursesError);
        return NextResponse.json({ error: "Failed to fetch course details" }, { status: 500 });
      }

      if (allCourses && allCourses.length > 0) {
        // 将课程信息与用户课程角色合并
        coursesWithRole = allCourses.map(course => {
          const userCourse = userCourses.find(uc => uc.course_id === course.course_id);
          return {
            ...course,
            role: userCourse ? userCourse.role : null
          };
        });

        // 检查是否有上次选择的课程
        if (user.last_selected_course_id) {
          selectedCourse = coursesWithRole.find(course => 
            course.course_id === user.last_selected_course_id
          );
        }

        // 如果没有上次选择的课程或者该课程不存在，则选择第一个课程
        if (!selectedCourse && coursesWithRole.length > 0) {
          selectedCourse = coursesWithRole[0];
        }

        // 确定角色
        if (selectedCourse) {
          if (selectedCourse.role === 0) {
            role = "student";
          } else if (selectedCourse.role === 1) {
            role = "teacher";
          }
        }
      } else {
        console.warn("No course details found for user's courses");
      }
    } else {
      console.warn("No courses found for this user, but allowing login");
    }

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: role,
        course: selectedCourse, // 当前选择的课程
        courses: coursesWithRole, // 所有可用课程
        last_selected_course_id: user.last_selected_course_id
      },
    });
  } else {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
}
