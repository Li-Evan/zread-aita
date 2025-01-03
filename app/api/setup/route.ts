import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/db/data/supabase';


// Note: outdated
export async function GET() {
  try {
    // 1. 初始化用户账户
    const hashedPasswordTeacher = await bcrypt.hash('teacherPassword', 10);
    const hashedPasswordStudent = await bcrypt.hash('studentPassword', 10);

    // 插入 teacher 账户
    const { error: insertTeacherError } = await supabase
      .from('users')
      .insert({ username: 'teacher', password: hashedPasswordTeacher, role: 'teacher' })
      .select()
      .single();
    if (insertTeacherError) console.warn('Teacher already exists or insertion failed', insertTeacherError);

    // 插入 student 账户
    const { error: insertStudentError } = await supabase
      .from('users')
      .insert({ username: 'student', password: hashedPasswordStudent, role: 'student' })
      .select()
      .single();
    if (insertStudentError) console.warn('Student already exists or insertion failed', insertStudentError);

    // 2. 查询所有用户并打印日志
    const { data: users, error: queryError } = await supabase
      .from('users')
      .select('*');
    if (queryError) throw queryError;
    console.log('All users in the database:', users);

    // 3. 返回响应，包括创建表和插入账户的日志以及查询结果
    return NextResponse.json({
      message: 'Setup complete: users table created and initial accounts added',
      users
    });
  } catch (error) {
    console.error('Setup error:', error); // 打印详细的错误信息
    return NextResponse.json({ error: error.message }, { status: 500 }); // 返回错误信息
  }
}
