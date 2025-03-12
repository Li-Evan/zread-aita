import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
// import { openDB } from '@/app/api/db';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  return NextResponse.json({ message: 'Please use POST to register a user.' });
}

export async function POST(req: Request) {
  const { username, password, nickname, email, secretCode } = await req.json();
  
  // Check secret code first
  if (secretCode !== 'greedisgood') {
    return NextResponse.json(
      { error: 'Invalid secret code' },
      { status: 403 }
    );
  }

  try {
    // Check if username already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("username")
      .eq("username", username)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase.from("users").insert({
      username: username,
      password: hashedPassword,
      nickname: nickname,
      email: email,
    });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: 'Failed to register user' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'User registered successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
