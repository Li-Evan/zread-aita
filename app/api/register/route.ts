import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { openDB } from '@/app/api/db';

export async function POST(req: Request) {
  const { username, password } = await req.json();
  const db = await openDB();
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
    stmt.run(username, hashedPassword);
    return NextResponse.json({ message: 'User registered' });
  } catch (error) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
  }
}
