import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/db/data/supabase"; // 确保已配置 Supabase 客户端

export const runtime = "edge";

// 新增聊天会话
export async function POST(req: NextRequest) {
  try {
    const { pdfId, messages, model, userId } = await req.json();

    const { data, error } = await supabase
      .from("chat_sessions")
      .insert([{ pdf_id: pdfId, messages, model, user_id: userId }]) // user_id 为 int4
      .select("*");

    if (error) {
      console.error("Error creating chat session:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Error in POST /chatSessions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 获取聊天会话
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pdfId = searchParams.get("pdfId");
    const userId = searchParams.get("userId") ? parseInt(searchParams.get("userId") as string, 10) : null;

    if (!pdfId && !userId) {
      return NextResponse.json(
        { error: "Missing pdfId or userId parameter" },
        { status: 400 }
      );
    }

    const query = supabase
      .from("chat_sessions")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1);

    if (pdfId) {
      query.eq("pdf_id", pdfId);
    }

    if (userId !== null) {
      query.eq("user_id", userId); // 根据 int4 user_id 筛选聊天记录
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching chat session:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Error in GET /chatSessions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 更新聊天会话
export async function PUT(req: NextRequest) {
  try {
    const { id, messages, model } = await req.json();

    const { data, error } = await supabase
      .from("chat_sessions")
      .update({ messages, model, updated_at: new Date() })
      .eq("id", id)
      .select("*");

    if (error) {
      console.error("Error updating chat session:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Error in PUT /chatSessions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 清除聊天记录
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pdfId = searchParams.get("pdfId");
    const userId = searchParams.get("userId") ? parseInt(searchParams.get("userId") as string, 10) : null;

    if (!pdfId && !userId) {
      return NextResponse.json(
        { error: "Missing pdfId or userId parameter" },
        { status: 400 }
      );
    }

    const query = supabase.from("chat_sessions").delete();

    if (pdfId) {
      query.eq("pdf_id", pdfId);
    }

    if (userId !== null) {
      query.eq("user_id", userId); // 根据 int4 user_id 清除聊天记录
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error deleting chat sessions:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Chat sessions deleted successfully", data });
  } catch (error) {
    console.error("Error in DELETE /chatSessions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
