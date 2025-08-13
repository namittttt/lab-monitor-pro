import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const labId = params.id

    // Get lab details
    const lab = await DatabaseService.getLabById(labId)

    if (!lab) {
      return NextResponse.json(
        {
          success: false,
          error: "Laboratory not found",
        },
        { status: 404 },
      )
    }

    // Get additional data
    const [recentDetections, activeAlerts, activeSessions, todayStats] = await Promise.all([
      DatabaseService.getRecentDetections(labId, 10),
      DatabaseService.getActiveAlerts(labId),
      DatabaseService.getActiveSessions(labId),
      DatabaseService.getLabStatistics(labId, new Date().toISOString().split("T")[0]),
    ])

    // Calculate metrics
    const utilization = Math.round((lab.current_students / lab.capacity) * 100)
    const avgSessionDuration = todayStats?.avg_session_duration || 2.4

    return NextResponse.json({
      success: true,
      data: {
        ...lab,
        utilization,
        avgSessionDuration,
        cameraStatus: `${lab.online_cameras}/${lab.total_cameras}`,
        recentDetections,
        activeAlerts,
        activeSessions,
        todayStats: todayStats || {
          total_students: lab.current_students,
          peak_occupancy: Math.max(lab.current_students, 0),
          avg_session_duration: avgSessionDuration,
          total_violations: activeAlerts.length,
          utilization_rate: utilization,
        },
      },
    })
  } catch (error) {
    console.error("Error fetching lab details:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch lab details",
      },
      { status: 500 },
    )
  }
}
