import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  try {
    // Extract the 'id' parameter from the query string
    const url = new URL(req.url);
    const pdfId = url.searchParams.get('id');

    if (!pdfId) {
      return NextResponse.json({ error: 'PDF ID is required' }, { status: 400 });
    }

    // Log the document ID for debugging
    console.log("PDF ID:", pdfId);

    // Query the 'documents' table for the document where the metadata contains the specified 'id'
    const { data: pdf, error } = await supabase
      .from('pdf')
      .select('id, preset_questions')
      .eq('id', pdfId)
      .single();  // Get a single document based on the id

    // Log the raw response from Supabase for debugging
    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: 'Failed to retrieve PDF', details: error }, { status: 500 });
    }

    if (!pdf) {
      return NextResponse.json({ error: 'PDF not found' }, { status: 404 });
    }

    console.info("Preset questions: ", pdf.preset_questions)

    // Return the questions associated with the pdf
    return NextResponse.json({
      message: 'Preset questions retrieved successfully',
      data: pdf.preset_questions || [],  // If no questions exist, return an empty array
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}
