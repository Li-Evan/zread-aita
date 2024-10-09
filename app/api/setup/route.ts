// import { NextResponse } from 'next/server';
// import { openDB } from '../db';

// export async function GET() {
//   try {
//     const db = await openDB();

//     // 创建 users 表
//     await db.exec(`
//       CREATE TABLE IF NOT EXISTS users (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         username TEXT UNIQUE,
//         password TEXT
//       );
//     `);

//     return NextResponse.json({ message: 'Setup complete: users table created' });
//   } catch (error) {
//     return NextResponse.json({ error: 'Setup failed' }, { status: 500 });
//   }
// }

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { openDB } from '@/app/api/db';

export async function GET() {
  try {
    const db = await openDB();

    // 创建表时确保表存在
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT CHECK(role IN ('teacher', 'student')) NOT NULL DEFAULT 'student'
      );
    `);

    // 初始化用户账户
    const hashedPasswordTeacher = await bcrypt.hash('teacherPassword', 10);
    const hashedPasswordStudent = await bcrypt.hash('studentPassword', 10);

    // 插入 teacher 账户
    db.prepare(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`)
      .run('teacher', hashedPasswordTeacher, 'teacher');

    // 插入 student 账户
    db.prepare(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`)
      .run('student', hashedPasswordStudent, 'student');

    return NextResponse.json({ message: 'Setup complete: users table created and initial accounts added' });
  } catch (error) {
    console.error(error); // 打印详细的错误信息
    return NextResponse.json({ error: error.message }, { status: 500 }); // 返回错误信息
  }
}
