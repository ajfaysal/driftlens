import { NextResponse } from "next/server";
// @ts-ignore — MCP server is plain dependency-free JS
import { handleRequest } from "../../../../mcp-server/server.mjs";

/** Real MCP JSON-RPC endpoint (same handler as the stdio server). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (body === null) {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  }
  const out = Array.isArray(body) ? body.map(handleRequest).filter(Boolean) : handleRequest(body);
  return NextResponse.json(out ?? {});
}
