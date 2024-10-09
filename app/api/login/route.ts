// import { NextResponse } from 'next/server';
// import bcrypt from 'bcryptjs';
// import { openDB } from '@/app/api/db';

// export async function POST(req: Request) {
//   const { username, password } = await req.json();
//   const db = await openDB();
  
//   const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
//   const user = stmt.get(username);

//   if (user && await bcrypt.compare(password, user.password)) {
//     return NextResponse.json({ message: 'Login successful' });
//   } else {
//     return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
//   }
// }
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
// import { openDB } from '@/app/api/db';
import { supabase } from '@/db/data/supabase';

export async function POST(req: Request) {
  const { username, password } = await req.json();

  const { data: users, error } = await supabase.from("users").select("username, password, role").eq("username", username);
  if (error) {
    console.error(error);
  } else {
    console.log(users);
  }

  // const db = await openDB();

  // // 获取用户信息
  // const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  // const user = stmt.get(username);

  // 检查密码
  if (users && await bcrypt.compare(password, users[0].password)) {
    const user = users[0];
    // 登录成功，返回用户信息
    return NextResponse.json({
      message: 'Login successful',
      user: {
        username: user.username,
        role: user.role,
      }
    });
  } else {
    // 登录失败，返回错误
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
}
