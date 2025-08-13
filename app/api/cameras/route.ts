import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const cameras = await DatabaseService.getAllCameras()

    return NextResponse.json({
      success: true,
      data: cameras,
    })
  } catch (error) {
    console.error("Error fetching cameras:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const cameraData = await request.json()

    // Generate RTSP and HTTP URLs based on IP and port
    const rtspUrl = `rtsp://${cameraData.ipAddress}:${cameraData.port}/stream1`
    const httpUrl = `http://${cameraData.ipAddress}/snapshot.jpg`

    const camera = await DatabaseService.createCamera({
      ...cameraData,
      rtspUrl,
      httpUrl,
    })

    return NextResponse.json({
      success: true,
      data: camera,
    })
  } catch (error) {
    console.error("Error creating camera:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
