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
import { openDB } from '@/app/api/db';

export async function POST(req: Request) {
  const { username, password } = await req.json();
  const db = await openDB();

  // 获取用户信息
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  const user = stmt.get(username);

  // 检查密码
  if (user && await bcrypt.compare(password, user.password)) {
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
