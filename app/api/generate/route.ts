import { NextRequest } from "next/server";
import { generateComments } from "@/lib/generateComments";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { videoUrl = "", topic = "", creatorName = "", tone = "curious", count = 8 } = body ?? {};

    if (!topic || !creatorName) {
      return new Response(JSON.stringify({ error: "Missing topic or creatorName" }), { status: 400 });
    }

    const comments = generateComments({ videoUrl, topic, creatorName, tone, count: Math.max(3, Math.min(20, Number(count) || 8)) });

    return new Response(JSON.stringify({ comments }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message ?? "Server error" }), { status: 500 });
  }
}
