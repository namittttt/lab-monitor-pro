import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const labs = await DatabaseService.getAllLabs()

    // Calculate utilization percentages
    const labsWithMetrics = labs.map((lab) => ({
      ...lab,
      utilization: Math.round((lab.current_students / lab.capacity) * 100),
      cameraStatus: `${lab.online_cameras}/${lab.total_cameras}`,
      status: lab.status || "active",
    }))

    return NextResponse.json({
      success: true,
      data: labsWithMetrics,
      total: labsWithMetrics.length,
    })
  } catch (error) {
    console.error("Error fetching labs:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch labs",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.name || !body.code || !body.capacity) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: name, code, capacity",
        },
        { status: 400 },
      )
    }

    const newLab = await DatabaseService.createLab({
      name: body.name,
      code: body.code,
      capacity: body.capacity,
      location: body.location || "",
      ipRange: body.ipRange || "",
    })

    return NextResponse.json(
      {
        success: true,
        data: newLab,
        message: "Laboratory created successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating lab:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create lab",
      },
      { status: 500 },
    )
  }
}
