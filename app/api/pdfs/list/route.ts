import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  // Query the 'documents' table to get the list of PDFs
  const { data: documents, error } = await supabase
    .from("documents")
    .select("id, content, metadata")
    .eq("metadata->>type", "pdf");  // Adjust filter based on your metadata

  if (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: 'Failed to retrieve PDFs' }, { status: 500 });
  }

  if (!documents || documents.length === 0) {
    return NextResponse.json({ message: 'No PDFs found' }, { status: 404 });
  }

  // Return the list of PDFs
  return NextResponse.json({
    message: 'PDFs retrieved successfully',
    data: documents,
  });
}
