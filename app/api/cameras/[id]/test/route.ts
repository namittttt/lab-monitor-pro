import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cameraId = params.id
    const camera = await DatabaseService.getCameraById(cameraId)

    if (!camera) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 })
    }

    // Test camera connectivity
    const startTime = Date.now()
    let status = "online"
    let errorMessage = ""

    try {
      // Try to fetch a snapshot from the camera
      const response = await fetch(camera.http_url, {
        method: "GET",
        timeout: 5000,
      })

      if (!response.ok) {
        status = "error"
        errorMessage = `HTTP ${response.status}: ${response.statusText}`
      }
    } catch (error) {
      status = "offline"
      errorMessage = error instanceof Error ? error.message : "Connection failed"
    }

    const responseTime = Date.now() - startTime

    // Update camera status
    await DatabaseService.updateCameraStatus(cameraId, status, errorMessage, responseTime)

    return NextResponse.json({
      success: true,
      data: {
        status,
        responseTime,
        errorMessage,
      },
    })
  } catch (error) {
    console.error("Error testing camera:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
