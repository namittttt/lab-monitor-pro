import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    // Check database connection
    const dbHealth = await DatabaseService.healthCheck()

    // Check system status
    const systemHealth = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
    }

    return NextResponse.json({
      status: "healthy",
      database: dbHealth,
      system: systemHealth,
      services: {
        api: "online",
        database: "connected",
        websocket: "available",
      },
    })
  } catch (error) {
    console.error("Health check failed:", error)

    return NextResponse.json(
      {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    )
  }
}
