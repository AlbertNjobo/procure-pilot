import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdmin as getAdmin } from "@/lib/supabase"

export async function GET(req: NextRequest) {
  const filePath = req.nextUrl.searchParams.get("path")
  if (!filePath) return NextResponse.json({ error: "Path required" }, { status: 400 })

  const supabase = getAdmin()
  const { data, error } = await supabase.storage.from("vendor-uploads").download(filePath)

  if (error || !data) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  const fileName = filePath.split("/").pop() || "file"
  return new NextResponse(data, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  })
}
