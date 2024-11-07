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
    return NextResponse.json({ error: 'Database query failed' }, { status: 500 });
  }

  // 检查用户是否存在
  if (!users || users.length === 0) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // 获取用户信息
  const user = users[0];

  // 检查密码
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (isPasswordValid) {
    // 登录成功，返回用户信息
    return NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      }
    });
  } else {
    // 密码不匹配，返回错误
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
}
