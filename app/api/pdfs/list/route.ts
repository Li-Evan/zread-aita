import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  console.log("get list request", req);
  const url = new URL(req.url);
  const courseId = url.searchParams.get('id');
  // Query the 'pdf' table to get the list of PDFs
  const { data: pdfs, error } = await supabase
    .from("pdf")
    .select("id, course_id, file_name, pdf_url, status")
    .eq("course_id", courseId).eq("status", 0);

  if (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: 'Failed to retrieve PDFs' }, { status: 500 });
  }

  if (!pdfs || pdfs.length === 0) {
    return NextResponse.json({ message: 'No PDFs found' }, { status: 404 });
  }

  // Return the list of PDFs
  return NextResponse.json({
    message: 'PDFs retrieved successfully',
    data: pdfs,
  });
}
