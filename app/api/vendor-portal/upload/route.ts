import { NextRequest, NextResponse } from "next/server"
import { insertVendorUpload, getSupabaseAdmin } from "@/lib/db"
import { getSupabaseAdmin as getAdmin } from "@/lib/supabase"
import { parseDocument } from "@/lib/parse-document"

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const requestId = formData.get("request_id") as string
    const vendorId = formData.get("vendor_id") as string
    const notes = formData.get("notes") as string

    if (!file || !requestId || !vendorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to Supabase Storage
    const fileName = `${requestId}/${vendorId}/${Date.now()}-${file.name}`
    const supabase = getAdmin()

    const { error: uploadError } = await supabase.storage
      .from("vendor-uploads")
      .upload(fileName, buffer, { contentType: file.type })

    if (uploadError) {
      console.error("Storage upload failed:", uploadError)
    }

    // Parse document
    let parsedData = null
    try {
      parsedData = await parseDocument(buffer, file.name, file.type)
    } catch (e) {
      console.error("Parse failed:", e)
    }

    // Save metadata
    await insertVendorUpload({
      request_id: requestId,
      vendor_id: vendorId,
      file_name: file.name,
      file_type: file.type,
      file_size: file.size,
      file_path: fileName,
      notes: notes || undefined,
    })

    return NextResponse.json({ success: true, file_name: file.name, file_size: file.size, parsed: parsedData })
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
