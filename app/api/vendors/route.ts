import { NextResponse } from "next/server"
import { getAllVendors } from "@/lib/db"

export async function GET() {
  return NextResponse.json(await getAllVendors())
}
