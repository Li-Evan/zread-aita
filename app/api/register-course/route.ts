import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  return NextResponse.json({ message: 'Please use POST to register a course.' });
}

export async function POST(req: Request) {
  const { username, course_id, role, secretCode } = await req.json();
  
  // Check secret code first
  if (secretCode !== 'greedisgood') {
    return NextResponse.json(
      { error: 'Invalid secret code' },
      { status: 403 }
    );
  }

  try {
    // Get user_id by username
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id")
      .eq("username", username)
      .single();

    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if course exists
    const { data: course, error: courseError } = await supabase
      .from("course")
      .select("course_id")
      .eq("course_id", course_id)
      .single();

    if (courseError || !course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Check if user is already registered for this course
    const { data: existingRegistration, error: registrationCheckError } = await supabase
      .from("user_course")
      .select("*")
      .eq("user_id", user.id)
      .eq("course_id", course_id)
      .single();

    if (existingRegistration) {
      return NextResponse.json(
        { error: 'User is already registered for this course' },
        { status: 400 }
      );
    }

    // Validate role value
    if (role !== 0 && role !== 1) {
      return NextResponse.json(
        { error: 'Invalid role. Role must be 0 (student) or 1 (teacher)' },
        { status: 400 }
      );
    }

    // Register user for the course
    const { data, error } = await supabase.from("user_course").insert({
      user_id: user.id,
      course_id: course_id,
      role: role
    });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: 'Failed to register user for course' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      message: 'User registered for course successfully',
      username: username,
      user_id: user.id,
      course_id: course_id,
      role: role === 0 ? 'student' : 'teacher'
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
} 