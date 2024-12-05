import { NextResponse } from 'next/server';
import { supabase } from '@/db/data/supabase';

export async function GET(req: Request) {
  try {
    // Extract the 'id' parameter from the query string
    const url = new URL(req.url);
    const documentId = url.searchParams.get('id');

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 });
    }

    // Log the document ID for debugging
    console.log("Document ID:", documentId);

    // Query the 'documents' table for the document where the metadata contains the specified 'id'
    const { data: document, error } = await supabase
      .from('documents')
      .select('id, question, metadata')  // Also select metadata to ensure the correct data is being fetched
      .eq('metadata->>id', documentId)   // Use the 'metadata->>id' to match the 'id' inside the JSONB metadata field
      .single();  // Get a single document based on the id

    // Log the raw response from Supabase for debugging
    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: 'Failed to retrieve document', details: error }, { status: 500 });
    }

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Return the questions associated with the document
    return NextResponse.json({
      message: 'Questions retrieved successfully',
      data: document.question || [],  // If no questions exist, return an empty array
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}
