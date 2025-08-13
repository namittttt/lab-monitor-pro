import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"
import fs from "fs"
import path from "path"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cameraId = params.id
    const camera = await DatabaseService.getCameraById(cameraId)

    if (!camera) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 })
    }

    // Create screenshots directory if it doesn't exist
    const screenshotsDir = path.join(process.cwd(), "public", "screenshots", cameraId)
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true })
    }

    // Generate filename with timestamp
    const timestamp = Date.now()
    const filename = `${timestamp}.jpg`
    const filePath = path.join(screenshotsDir, filename)
    const publicPath = `/screenshots/${cameraId}/${filename}`

    try {
      // Fetch image from camera
      const response = await fetch(camera.http_url, {
        method: "GET",
        timeout: 10000,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      // Save image to file system
      const buffer = await response.arrayBuffer()
      fs.writeFileSync(filePath, Buffer.from(buffer))

      // Get image dimensions (simplified - you might want to use a proper image library)
      const stats = fs.statSync(filePath)

      // Save screenshot record to database
      const screenshot = await DatabaseService.createScreenshot({
        cameraId,
        labId: camera.lab_id,
        filePath: publicPath,
        fileSize: stats.size,
        width: 1920, // Default values - you'd get actual dimensions from image processing
        height: 1080,
        capturedAt: new Date().toISOString(),
      })

      // Update camera's last screenshot time
      await DatabaseService.updateCameraLastScreenshot(cameraId)

      return NextResponse.json({
        success: true,
        data: screenshot,
      })
    } catch (error) {
      console.error("Error capturing screenshot:", error)
      return NextResponse.json(
        { error: `Failed to capture screenshot: ${error instanceof Error ? error.message : "Unknown error"}` },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Error in screenshot route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
