import { Pool } from "pg"

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "lab_monitor",
  password: process.env.DB_PASSWORD || "password",
  port: Number.parseInt(process.env.DB_PORT || "5432"),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})

export class DatabaseService {
  // User operations
  static async getUserByUsername(username: string) {
    const query = "SELECT * FROM users WHERE username = $1"
    const result = await pool.query(query, [username])
    return result.rows[0]
  }

  static async createUser(userData: any) {
    const query = `
      INSERT INTO users (username, password_hash, email, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, username, email, role, created_at
    `
    const values = [userData.username, userData.passwordHash, userData.email, userData.role]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  // Laboratory operations
  static async getAllLabs() {
    const query = `
      SELECT l.*, 
             COUNT(DISTINCT ls.id) as current_students,
             COUNT(DISTINCT c.id) as total_cameras,
             COUNT(DISTINCT CASE WHEN c.status = 'online' THEN c.id END) as online_cameras,
             COUNT(DISTINCT CASE WHEN a.resolved = false THEN a.id END) as active_alerts
      FROM laboratories l
      LEFT JOIN lab_sessions ls ON l.id = ls.lab_id AND ls.status = 'active'
      LEFT JOIN camera_configurations c ON l.id = c.lab_id
      LEFT JOIN alerts a ON l.id = a.lab_id AND a.resolved = false
      GROUP BY l.id
      ORDER BY l.name
    `
    const result = await pool.query(query)
    return result.rows
  }

  static async getLabById(labId: string) {
    const query = `
      SELECT l.*, 
             COUNT(DISTINCT ls.id) as current_students,
             COUNT(DISTINCT c.id) as total_cameras,
             COUNT(DISTINCT CASE WHEN c.status = 'online' THEN c.id END) as online_cameras,
             COUNT(DISTINCT CASE WHEN a.resolved = false THEN a.id END) as active_alerts
      FROM laboratories l
      LEFT JOIN lab_sessions ls ON l.id = ls.lab_id AND ls.status = 'active'
      LEFT JOIN camera_configurations c ON l.id = c.lab_id
      LEFT JOIN alerts a ON l.id = a.lab_id AND a.resolved = false
      WHERE l.id = $1
      GROUP BY l.id
    `
    const result = await pool.query(query, [labId])
    return result.rows[0]
  }

  static async createLab(labData: any) {
    const query = `
      INSERT INTO laboratories (name, code, capacity, location, ip_range)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `
    const values = [labData.name, labData.code, labData.capacity, labData.location, labData.ipRange]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  // Detection operations
  static async createDetection(detection: any) {
    const query = `
      INSERT INTO detections (lab_id, camera_id, detection_type, confidence, bounding_box, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `
    const values = [
      detection.labId,
      detection.cameraId,
      detection.type,
      detection.confidence,
      JSON.stringify(detection.boundingBox),
      detection.timestamp,
    ]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async getRecentDetections(labId: string, limit = 50) {
    const query = `
      SELECT d.*, c.name as camera_name
      FROM detections d
      JOIN camera_configurations c ON d.camera_id = c.id
      WHERE d.lab_id = $1 
      ORDER BY d.timestamp DESC 
      LIMIT $2
    `
    const result = await pool.query(query, [labId, limit])
    return result.rows
  }

  // Alert operations
  static async createAlert(alert: any) {
    const query = `
      INSERT INTO alerts (lab_id, detection_id, alert_type, severity, message)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `
    const values = [alert.labId, alert.detectionId, alert.alertType, alert.severity, alert.message]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async getActiveAlerts(labId?: string) {
    let query = `
      SELECT a.*, l.name as lab_name, d.detection_type
      FROM alerts a
      JOIN laboratories l ON a.lab_id = l.id
      LEFT JOIN detections d ON a.detection_id = d.id
      WHERE a.resolved = false
    `
    const values: any[] = []

    if (labId) {
      query += " AND a.lab_id = $1"
      values.push(labId)
    }

    query += " ORDER BY a.created_at DESC"

    const result = await pool.query(query, values)
    return result.rows
  }

  static async resolveAlert(alertId: string) {
    const query = `
      UPDATE alerts 
      SET resolved = true, resolved_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `
    const result = await pool.query(query, [alertId])
    return result.rows[0]
  }

  // Statistics operations
  static async updateLabStatistics(labId: string, date: string, stats: any) {
    const query = `
      INSERT INTO lab_statistics (lab_id, date, total_students, peak_occupancy, avg_session_duration, total_violations, utilization_rate)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (lab_id, date) 
      DO UPDATE SET
        total_students = EXCLUDED.total_students,
        peak_occupancy = EXCLUDED.peak_occupancy,
        avg_session_duration = EXCLUDED.avg_session_duration,
        total_violations = EXCLUDED.total_violations,
        utilization_rate = EXCLUDED.utilization_rate
      RETURNING *
    `
    const values = [
      labId,
      date,
      stats.totalStudents,
      stats.peakOccupancy,
      stats.avgSessionDuration,
      stats.totalViolations,
      stats.utilizationRate,
    ]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async getLabStatistics(labId: string, date: string) {
    const query = "SELECT * FROM lab_statistics WHERE lab_id = $1 AND date = $2"
    const result = await pool.query(query, [labId, date])
    return result.rows[0]
  }

  // Session operations
  static async createLabSession(session: any) {
    const query = `
      INSERT INTO lab_sessions (lab_id, student_id, start_time, seat_number, status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `
    const values = [session.labId, session.studentId, session.startTime, session.seatNumber, "active"]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async endLabSession(sessionId: string) {
    const query = `
      UPDATE lab_sessions 
      SET end_time = CURRENT_TIMESTAMP, 
          duration_minutes = EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - start_time))/60,
          status = 'completed'
      WHERE id = $1
      RETURNING *
    `
    const result = await pool.query(query, [sessionId])
    return result.rows[0]
  }

  static async getActiveSessions(labId: string) {
    const query = `
      SELECT * FROM lab_sessions 
      WHERE lab_id = $1 AND status = 'active'
      ORDER BY start_time DESC
    `
    const result = await pool.query(query, [labId])
    return result.rows
  }

  // Camera operations
  static async getAllCameras() {
    const query = `
      SELECT cc.*, l.name as lab_name,
             cs.status as current_status,
             cs.response_time,
             cs.error_message,
             cs.checked_at as last_checked
      FROM camera_configurations cc
      JOIN laboratories l ON cc.lab_id = l.id
      LEFT JOIN LATERAL (
        SELECT status, response_time, error_message, checked_at
        FROM camera_status_log csl
        WHERE csl.camera_id = cc.id
        ORDER BY checked_at DESC
        LIMIT 1
      ) cs ON true
      ORDER BY cc.name
    `
    const result = await pool.query(query)
    return result.rows
  }

  static async getCameraById(cameraId: string) {
    const query = `
      SELECT cc.*, l.name as lab_name
      FROM camera_configurations cc
      JOIN laboratories l ON cc.lab_id = l.id
      WHERE cc.id = $1
    `
    const result = await pool.query(query, [cameraId])
    return result.rows[0]
  }

  static async createCamera(cameraData: any) {
    const query = `
      INSERT INTO camera_configurations (
        lab_id, name, ip_address, port, username, password, 
        rtsp_url, http_url, screenshot_frequency
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `
    const values = [
      cameraData.labId,
      cameraData.name,
      cameraData.ipAddress,
      cameraData.port,
      cameraData.username,
      cameraData.password,
      cameraData.rtspUrl,
      cameraData.httpUrl,
      cameraData.screenshotFrequency,
    ]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async updateCamera(cameraId: string, cameraData: any) {
    const query = `
      UPDATE camera_configurations 
      SET name = $2, ip_address = $3, port = $4, username = $5, 
          password = $6, rtsp_url = $7, http_url = $8, 
          screenshot_frequency = $9, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `
    const values = [
      cameraId,
      cameraData.name,
      cameraData.ipAddress,
      cameraData.port,
      cameraData.username,
      cameraData.password,
      cameraData.rtspUrl,
      cameraData.httpUrl,
      cameraData.screenshotFrequency,
    ]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async deleteCamera(cameraId: string) {
    const query = "DELETE FROM camera_configurations WHERE id = $1 RETURNING *"
    const result = await pool.query(query, [cameraId])
    return result.rows[0]
  }

  static async updateCameraStatus(cameraId: string, status: string, errorMessage?: string, responseTime?: number) {
    // Insert status log
    const logQuery = `
      INSERT INTO camera_status_log (camera_id, status, error_message, response_time)
      VALUES ($1, $2, $3, $4)
    `
    await pool.query(logQuery, [cameraId, status, errorMessage, responseTime])

    // Update camera configuration
    const updateQuery = `
      UPDATE camera_configurations 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `
    await pool.query(updateQuery, [status, cameraId])
  }

  static async updateCameraLastScreenshot(cameraId: string) {
    const query = `
      UPDATE camera_configurations 
      SET last_screenshot = CURRENT_TIMESTAMP
      WHERE id = $1
    `
    await pool.query(query, [cameraId])
  }

  // Screenshot operations
  static async createScreenshot(screenshotData: any) {
    const query = `
      INSERT INTO camera_screenshots (
        camera_id, lab_id, file_path, file_size, width, height, captured_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `
    const values = [
      screenshotData.cameraId,
      screenshotData.labId,
      screenshotData.filePath,
      screenshotData.fileSize || 0,
      screenshotData.width || 1920,
      screenshotData.height || 1080,
      screenshotData.capturedAt,
    ]
    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async getScreenshots(filters: any) {
    let query = `
      SELECT cs.*, cc.name as camera_name, l.name as lab_name
      FROM camera_screenshots cs
      JOIN camera_configurations cc ON cs.camera_id = cc.id
      JOIN laboratories l ON cs.lab_id = l.id
      WHERE 1=1
    `
    const values: any[] = []
    let paramCount = 0

    if (filters.labId) {
      paramCount++
      query += ` AND cs.lab_id = $${paramCount}`
      values.push(filters.labId)
    }

    if (filters.cameraId) {
      paramCount++
      query += ` AND cs.camera_id = $${paramCount}`
      values.push(filters.cameraId)
    }

    if (filters.date) {
      paramCount++
      query += ` AND DATE(cs.captured_at) = $${paramCount}`
      values.push(filters.date)
    }

    query += ` ORDER BY cs.captured_at DESC`

    if (filters.limit) {
      paramCount++
      query += ` LIMIT $${paramCount}`
      values.push(filters.limit)
    }

    const result = await pool.query(query, values)
    return result.rows
  }

  static async deleteScreenshot(screenshotId: string) {
    const query = "DELETE FROM camera_screenshots WHERE id = $1 RETURNING *"
    const result = await pool.query(query, [screenshotId])
    return result.rows[0]
  }

  // Health check
  static async healthCheck() {
    try {
      const result = await pool.query("SELECT NOW() as current_time")
      return { status: "healthy", timestamp: result.rows[0].current_time }
    } catch (error) {
      throw new Error(`Database health check failed: ${error}`)
    }
  }
}

export default pool
