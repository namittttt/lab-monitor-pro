import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const labId = searchParams.get("labId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    if (!labId) {
      return NextResponse.json(
        {
          success: false,
          error: "labId parameter is required",
        },
        { status: 400 },
      )
    }

    const detections = await DatabaseService.getRecentDetections(labId, limit)

    return NextResponse.json({
      success: true,
      data: detections,
      total: detections.length,
    })
  } catch (error) {
    console.error("Error fetching detections:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch detections",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.labId || !body.cameraId || !body.type || !body.confidence) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: labId, cameraId, type, confidence",
        },
        { status: 400 },
      )
    }

    // Create detection record
    const detection = await DatabaseService.createDetection({
      labId: body.labId,
      cameraId: body.cameraId,
      type: body.type,
      confidence: body.confidence,
      boundingBox: body.boundingBox || {},
      timestamp: new Date().toISOString(),
    })

    // Create alert if detection confidence is high enough
    if (body.confidence > 0.7 && ["mobile_phone", "eating", "sleeping"].includes(body.type)) {
      const alertMessage =
        {
          mobile_phone: "Mobile phone usage detected",
          eating: "Eating in lab detected",
          sleeping: "Student sleeping detected",
        }[body.type] || "Violation detected"

      await DatabaseService.createAlert({
        labId: body.labId,
        detectionId: detection.id,
        alertType: body.type === "mobile_phone" ? "mobile_usage" : `${body.type}_detected`,
        severity: body.confidence > 0.9 ? "high" : "medium",
        message: `${alertMessage} - Confidence: ${Math.round(body.confidence * 100)}%`,
      })
    }

    return NextResponse.json(
      {
        success: true,
        data: detection,
        message: "Detection recorded successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating detection:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create detection",
      },
      { status: 500 },
    )
  }
}
