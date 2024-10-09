import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
// import { openDB } from '@/app/api/db';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  return NextResponse.json({ message: 'Please use POST to register a user.' });
}

export async function POST(req: Request) {
  const { username, password, role } = await req.json();
  // const db = await openDB();
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    // const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
    // stmt.run(username, hashedPassword);
    const { data, error } = await supabase.from("users").insert({
      username: username,
      password: hashedPassword,
      role: role
    });
    if (error) {
      console.error(error);
    } else {
      console.log(data);
    }
    return NextResponse.json({ message: 'User registered' });
  } catch (error) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
  }
}
