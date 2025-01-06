import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const pdfID = url.searchParams.get('id');
  console.log("get delete request for pdf: ", pdfID);

  const { data, error } = await supabase
    .from("pdf")
    .update({ status: -1 })
    .eq('id', pdfID)
    .select();

  if (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: 'Failed to update PDF status' }, { status: 500 });
  }

  return NextResponse.json({
    message: 'PDFs deleted successfully',
    data: data
  });
}
