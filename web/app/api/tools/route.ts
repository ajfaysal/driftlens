import { NextResponse } from "next/server";
// @ts-ignore — core is plain dependency-free JS
import { runTool, sampleSnapshot, TOOL_NAMES } from "../../../../core/index.mjs";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const tool = body.tool as string;
    if (!TOOL_NAMES.includes(tool)) {
      return NextResponse.json({ error: `unknown tool: ${tool}`, tools: TOOL_NAMES }, { status: 400 });
    }
    const result = runTool(tool, sampleSnapshot, body.options ?? {});
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err) }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({ tools: TOOL_NAMES, data: "Falcon Sprint 24 sample", asOf: "2026-12-10" });
}
