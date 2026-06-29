import { NextRequest, NextResponse } from "next/server"
import { getVendorByToken } from "@/lib/db"

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")
  if (!token) return NextResponse.json({ error: "Token required" }, { status: 400 })

  const vendor = await getVendorByToken(token)
  if (!vendor) return NextResponse.json({ error: "Invalid or expired token" }, { status: 404 })
  if (vendor.used) return NextResponse.json({ error: "This quote link has already been used" }, { status: 400 })

  return NextResponse.json({ request_id: vendor.request_id, vendor_id: vendor.vendor_id, vendor_name: vendor.vendor_name })
}
