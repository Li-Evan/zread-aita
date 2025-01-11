import { supabase } from '@/db/data/supabase';
import { NextResponse } from 'next/server';

export async function PUT(req: Request) {
    try {
        const { id, name } = await req.json();
        console.log("reanme pdf to ", name)

        const { data, error } = await supabase
            .from('pdf')
            .update({ file_name: name })  // assuming column name is 'file_name'
            .eq('id', id)
            .select();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data });
    } catch (error) {
        console.error('Error updating PDF:', error);
        return NextResponse.json(
            { error: 'Failed to update PDF name' },
            { status: 500 }
        );
    }
} 