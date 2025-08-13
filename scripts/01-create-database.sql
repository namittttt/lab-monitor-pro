-- Lab Monitor Pro Database Schema
-- PostgreSQL Database Creation Script

-- Drop existing tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS camera_screenshots CASCADE;
DROP TABLE IF EXISTS camera_status_log CASCADE;
DROP TABLE IF EXISTS camera_configurations CASCADE;
DROP TABLE IF EXISTS detections CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS lab_sessions CASCADE;
DROP TABLE IF EXISTS lab_statistics CASCADE;
DROP TABLE IF EXISTS laboratories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'supervisor', 'user')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Laboratories table
CREATE TABLE laboratories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 30,
    location VARCHAR(200),
    ip_range VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Camera Configurations table
CREATE TABLE camera_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    ip_address INET NOT NULL,
    port INTEGER DEFAULT 80,
    username VARCHAR(50),
    password VARCHAR(100),
    rtsp_url VARCHAR(500),
    http_url VARCHAR(500),
    screenshot_frequency INTEGER DEFAULT 30, -- minutes
    status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'error')),
    last_screenshot TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Camera Status Log table
CREATE TABLE camera_status_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    camera_id UUID REFERENCES camera_configurations(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    response_time INTEGER, -- milliseconds
    error_message TEXT,
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Camera Screenshots table
CREATE TABLE camera_screenshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    camera_id UUID REFERENCES camera_configurations(id) ON DELETE CASCADE,
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT DEFAULT 0,
    width INTEGER DEFAULT 1920,
    height INTEGER DEFAULT 1080,
    captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Detections table
CREATE TABLE detections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    camera_id UUID REFERENCES camera_configurations(id) ON DELETE CASCADE,
    detection_type VARCHAR(50) NOT NULL, -- 'person', 'mobile_phone', 'eating', 'sleeping'
    confidence DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    bounding_box JSONB, -- {x, y, width, height}
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Alerts table
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    detection_id UUID REFERENCES detections(id) ON DELETE SET NULL,
    alert_type VARCHAR(50) NOT NULL, -- 'mobile_usage', 'eating_detected', 'unauthorized_access'
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    message TEXT NOT NULL,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Lab Sessions table
CREATE TABLE lab_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    student_id VARCHAR(50), -- Can be student ID or anonymous identifier
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    duration_minutes INTEGER,
    seat_number INTEGER,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'interrupted')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Lab Statistics table
CREATE TABLE lab_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_students INTEGER DEFAULT 0,
    peak_occupancy INTEGER DEFAULT 0,
    avg_session_duration DECIMAL(5,2) DEFAULT 0, -- hours
    total_violations INTEGER DEFAULT 0,
    utilization_rate DECIMAL(5,2) DEFAULT 0, -- percentage
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(lab_id, date)
);

-- Create indexes for better performance
CREATE INDEX idx_cameras_lab_id ON camera_configurations(lab_id);
CREATE INDEX idx_cameras_status ON camera_configurations(status);
CREATE INDEX idx_camera_status_log_camera_id ON camera_status_log(camera_id);
CREATE INDEX idx_camera_status_log_checked_at ON camera_status_log(checked_at DESC);
CREATE INDEX idx_screenshots_camera_id ON camera_screenshots(camera_id);
CREATE INDEX idx_screenshots_captured_at ON camera_screenshots(captured_at DESC);
CREATE INDEX idx_detections_lab_id ON detections(lab_id);
CREATE INDEX idx_detections_camera_id ON detections(camera_id);
CREATE INDEX idx_detections_timestamp ON detections(timestamp DESC);
CREATE INDEX idx_detections_type ON detections(detection_type);
CREATE INDEX idx_alerts_lab_id ON alerts(lab_id);
CREATE INDEX idx_alerts_resolved ON alerts(resolved);
CREATE INDEX idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX idx_sessions_lab_id ON lab_sessions(lab_id);
CREATE INDEX idx_sessions_status ON lab_sessions(status);
CREATE INDEX idx_sessions_start_time ON lab_sessions(start_time DESC);
CREATE INDEX idx_statistics_lab_date ON lab_statistics(lab_id, date);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_laboratories_updated_at BEFORE UPDATE ON laboratories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_camera_configurations_updated_at BEFORE UPDATE ON camera_configurations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create views for common queries
CREATE VIEW lab_overview AS
SELECT 
    l.id,
    l.name,
    l.code,
    l.capacity,
    l.location,
    l.status,
    COUNT(DISTINCT cc.id) as total_cameras,
    COUNT(DISTINCT CASE WHEN cc.status = 'online' THEN cc.id END) as online_cameras,
    COUNT(DISTINCT CASE WHEN ls.status = 'active' THEN ls.id END) as current_students,
    COUNT(DISTINCT CASE WHEN a.resolved = false THEN a.id END) as active_alerts
FROM laboratories l
LEFT JOIN camera_configurations cc ON l.id = cc.lab_id
LEFT JOIN lab_sessions ls ON l.id = ls.lab_id
LEFT JOIN alerts a ON l.id = a.lab_id
GROUP BY l.id, l.name, l.code, l.capacity, l.location, l.status;

CREATE VIEW recent_detections AS
SELECT 
    d.id,
    d.detection_type,
    d.confidence,
    d.timestamp,
    l.name as lab_name,
    cc.name as camera_name,
    cc.ip_address
FROM detections d
JOIN laboratories l ON d.lab_id = l.id
JOIN camera_configurations cc ON d.camera_id = cc.id
ORDER BY d.timestamp DESC;

COMMENT ON DATABASE lab_monitor IS 'AI-Powered Lab Monitoring System Database';
COMMENT ON TABLE users IS 'System users with role-based access';
COMMENT ON TABLE laboratories IS 'Laboratory configurations and details';
COMMENT ON TABLE camera_configurations IS 'IP camera settings and configurations';
COMMENT ON TABLE camera_status_log IS 'Historical camera status and health monitoring';
COMMENT ON TABLE camera_screenshots IS 'Captured screenshots from cameras';
COMMENT ON TABLE detections IS 'AI detection results from camera feeds';
COMMENT ON TABLE alerts IS 'System alerts and violations';
COMMENT ON TABLE lab_sessions IS 'Student lab usage sessions';
COMMENT ON TABLE lab_statistics IS 'Daily lab usage statistics and analytics';

PRINT 'Database schema created successfully!';
