import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const labId = searchParams.get("labId")
    const cameraId = searchParams.get("cameraId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const date = searchParams.get("date") // YYYY-MM-DD format

    const screenshots = await DatabaseService.getScreenshots({
      labId,
      cameraId,
      limit,
      date,
    })

    return NextResponse.json({
      success: true,
      data: screenshots,
    })
  } catch (error) {
    console.error("Error fetching screenshots:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
