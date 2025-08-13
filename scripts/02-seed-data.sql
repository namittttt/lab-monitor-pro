-- Lab Monitor Pro Sample Data
-- PostgreSQL Data Seeding Script

-- Insert sample users
INSERT INTO users (username, password_hash, email, role) VALUES
('admin', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ', 'admin@college.edu', 'admin'),
('supervisor1', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ', 'supervisor1@college.edu', 'supervisor'),
('supervisor2', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ', 'supervisor2@college.edu', 'supervisor'),
('user1', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ', 'user1@college.edu', 'user');

-- Insert sample laboratories
INSERT INTO laboratories (name, code, capacity, location, ip_range, status) VALUES
('Computer Lab 1', 'COMP_LAB_1', 30, 'Building A, Floor 2, Room 201', '192.168.1.101-102', 'active'),
('Computer Lab 2', 'COMP_LAB_2', 25, 'Building A, Floor 2, Room 202', '192.168.1.103-104', 'active'),
('Computer Lab 3', 'COMP_LAB_3', 28, 'Building A, Floor 3, Room 301', '192.168.1.105-106', 'active'),
('Electronics Lab 1', 'ELEC_LAB_1', 20, 'Building B, Floor 1, Room 101', '192.168.2.101-102', 'active'),
('Electronics Lab 2', 'ELEC_LAB_2', 22, 'Building B, Floor 1, Room 102', '192.168.2.103-104', 'active'),
('Physics Lab 1', 'PHYS_LAB_1', 35, 'Building C, Floor 1, Room 101', '192.168.3.101-106', 'active');

-- Get lab IDs for foreign key references
DO $$
DECLARE
    comp_lab_1_id UUID;
    comp_lab_2_id UUID;
    comp_lab_3_id UUID;
    elec_lab_1_id UUID;
    elec_lab_2_id UUID;
    phys_lab_1_id UUID;
BEGIN
    SELECT id INTO comp_lab_1_id FROM laboratories WHERE code = 'COMP_LAB_1';
    SELECT id INTO comp_lab_2_id FROM laboratories WHERE code = 'COMP_LAB_2';
    SELECT id INTO comp_lab_3_id FROM laboratories WHERE code = 'COMP_LAB_3';
    SELECT id INTO elec_lab_1_id FROM laboratories WHERE code = 'ELEC_LAB_1';
    SELECT id INTO elec_lab_2_id FROM laboratories WHERE code = 'ELEC_LAB_2';
    SELECT id INTO phys_lab_1_id FROM laboratories WHERE code = 'PHYS_LAB_1';

    -- Insert sample camera configurations
    INSERT INTO camera_configurations (lab_id, name, ip_address, port, username, password, rtsp_url, http_url, screenshot_frequency, status) VALUES
    -- Computer Lab 1 cameras
    (comp_lab_1_id, 'COMP_LAB_1_CAM_01', '192.168.1.101', 80, 'admin', 'camera123', 'rtsp://192.168.1.101:554/stream1', 'http://192.168.1.101/snapshot.jpg', 30, 'online'),
    (comp_lab_1_id, 'COMP_LAB_1_CAM_02', '192.168.1.102', 80, 'admin', 'camera123', 'rtsp://192.168.1.102:554/stream1', 'http://192.168.1.102/snapshot.jpg', 30, 'online'),
    
    -- Computer Lab 2 cameras
    (comp_lab_2_id, 'COMP_LAB_2_CAM_01', '192.168.1.103', 80, 'admin', 'camera123', 'rtsp://192.168.1.103:554/stream1', 'http://192.168.1.103/snapshot.jpg', 30, 'offline'),
    (comp_lab_2_id, 'COMP_LAB_2_CAM_02', '192.168.1.104', 80, 'admin', 'camera123', 'rtsp://192.168.1.104:554/stream1', 'http://192.168.1.104/snapshot.jpg', 30, 'online'),
    
    -- Computer Lab 3 cameras
    (comp_lab_3_id, 'COMP_LAB_3_CAM_01', '192.168.1.105', 80, 'admin', 'camera123', 'rtsp://192.168.1.105:554/stream1', 'http://192.168.1.105/snapshot.jpg', 30, 'online'),
    (comp_lab_3_id, 'COMP_LAB_3_CAM_02', '192.168.1.106', 80, 'admin', 'camera123', 'rtsp://192.168.1.106:554/stream1', 'http://192.168.1.106/snapshot.jpg', 30, 'online'),
    
    -- Electronics Lab 1 cameras
    (elec_lab_1_id, 'ELEC_LAB_1_CAM_01', '192.168.2.101', 80, 'admin', 'camera123', 'rtsp://192.168.2.101:554/stream1', 'http://192.168.2.101/snapshot.jpg', 30, 'online'),
    (elec_lab_1_id, 'ELEC_LAB_1_CAM_02', '192.168.2.102', 80, 'admin', 'camera123', 'rtsp://192.168.2.102:554/stream1', 'http://192.168.2.102/snapshot.jpg', 30, 'error'),
    
    -- Electronics Lab 2 cameras
    (elec_lab_2_id, 'ELEC_LAB_2_CAM_01', '192.168.2.103', 80, 'admin', 'camera123', 'rtsp://192.168.2.103:554/stream1', 'http://192.168.2.103/snapshot.jpg', 30, 'online'),
    (elec_lab_2_id, 'ELEC_LAB_2_CAM_02', '192.168.2.104', 80, 'admin', 'camera123', 'rtsp://192.168.2.104:554/stream1', 'http://192.168.2.104/snapshot.jpg', 30, 'online'),
    
    -- Physics Lab 1 cameras
    (phys_lab_1_id, 'PHYS_LAB_1_CAM_01', '192.168.3.101', 80, 'admin', 'camera123', 'rtsp://192.168.3.101:554/stream1', 'http://192.168.3.101/snapshot.jpg', 30, 'online'),
    (phys_lab_1_id, 'PHYS_LAB_1_CAM_02', '192.168.3.102', 80, 'admin', 'camera123', 'rtsp://192.168.3.102:554/stream1', 'http://192.168.3.102/snapshot.jpg', 30, 'online'),
    (phys_lab_1_id, 'PHYS_LAB_1_CAM_03', '192.168.3.103', 80, 'admin', 'camera123', 'rtsp://192.168.3.103:554/stream1', 'http://192.168.3.103/snapshot.jpg', 30, 'online'),
    (phys_lab_1_id, 'PHYS_LAB_1_CAM_04', '192.168.3.104', 80, 'admin', 'camera123', 'rtsp://192.168.3.104:554/stream1', 'http://192.168.3.104/snapshot.jpg', 30, 'offline'),
    
    -- Demo webcam for testing
    (comp_lab_1_id, 'DEMO_WEBCAM', '127.0.0.1', 8080, 'demo', 'demo', 'webcam://0', 'http://127.0.0.1:8080/webcam', 30, 'online');

    -- Insert sample lab sessions (current active sessions)
    INSERT INTO lab_sessions (lab_id, student_id, start_time, seat_number, status) VALUES
    (comp_lab_1_id, 'STU001', CURRENT_TIMESTAMP - INTERVAL '2 hours', 1, 'active'),
    (comp_lab_1_id, 'STU002', CURRENT_TIMESTAMP - INTERVAL '1.5 hours', 5, 'active'),
    (comp_lab_1_id, 'STU003', CURRENT_TIMESTAMP - INTERVAL '1 hour', 12, 'active'),
    (comp_lab_2_id, 'STU004', CURRENT_TIMESTAMP - INTERVAL '3 hours', 3, 'active'),
    (comp_lab_2_id, 'STU005', CURRENT_TIMESTAMP - INTERVAL '2.5 hours', 8, 'active'),
    (comp_lab_3_id, 'STU006', CURRENT_TIMESTAMP - INTERVAL '1 hour', 15, 'active'),
    (elec_lab_1_id, 'STU007', CURRENT_TIMESTAMP - INTERVAL '45 minutes', 2, 'active'),
    (phys_lab_1_id, 'STU008', CURRENT_TIMESTAMP - INTERVAL '30 minutes', 10, 'active');

    -- Insert sample detections
    INSERT INTO detections (lab_id, camera_id, detection_type, confidence, bounding_box, timestamp) VALUES
    (comp_lab_1_id, (SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_1_CAM_01' LIMIT 1), 'mobile_phone', 0.8542, '{"x": 150, "y": 200, "width": 80, "height": 120}', CURRENT_TIMESTAMP - INTERVAL '2 minutes'),
    (comp_lab_1_id, (SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_1_CAM_02' LIMIT 1), 'eating', 0.7234, '{"x": 300, "y": 150, "width": 100, "height": 150}', CURRENT_TIMESTAMP - INTERVAL '5 minutes'),
    (comp_lab_2_id, (SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_2_CAM_02' LIMIT 1), 'mobile_phone', 0.9123, '{"x": 200, "y": 180, "width": 75, "height": 110}', CURRENT_TIMESTAMP - INTERVAL '8 minutes'),
    (elec_lab_1_id, (SELECT id FROM camera_configurations WHERE name = 'ELEC_LAB_1_CAM_01' LIMIT 1), 'person', 0.9876, '{"x": 100, "y": 100, "width": 200, "height": 400}', CURRENT_TIMESTAMP - INTERVAL '1 minute');

    -- Insert sample alerts
    INSERT INTO alerts (lab_id, detection_id, alert_type, severity, message, resolved) VALUES
    (comp_lab_1_id, (SELECT id FROM detections WHERE detection_type = 'mobile_phone' AND lab_id = comp_lab_1_id LIMIT 1), 'mobile_usage', 'medium', 'Mobile phone usage detected in Seat 12 - 2 minutes ago', false),
    (comp_lab_1_id, (SELECT id FROM detections WHERE detection_type = 'eating' AND lab_id = comp_lab_1_id LIMIT 1), 'eating_detected', 'low', 'Eating in lab detected in Seat 8 - 5 minutes ago', false),
    (comp_lab_2_id, (SELECT id FROM detections WHERE detection_type = 'mobile_phone' AND lab_id = comp_lab_2_id LIMIT 1), 'mobile_usage', 'medium', 'Mobile phone usage detected in Seat 15 - 8 minutes ago', false);

    -- Insert sample lab statistics for today
    INSERT INTO lab_statistics (lab_id, date, total_students, peak_occupancy, avg_session_duration, total_violations, utilization_rate) VALUES
    (comp_lab_1_id, CURRENT_DATE, 156, 28, 2.4, 12, 78.0),
    (comp_lab_2_id, CURRENT_DATE, 142, 22, 2.1, 8, 72.0),
    (comp_lab_3_id, CURRENT_DATE, 168, 26, 2.6, 15, 79.0),
    (elec_lab_1_id, CURRENT_DATE, 89, 18, 3.2, 5, 65.0),
    (elec_lab_2_id, CURRENT_DATE, 95, 20, 2.8, 7, 68.0),
    (phys_lab_1_id, CURRENT_DATE, 124, 32, 2.9, 9, 75.0);

    -- Insert sample camera status logs
    INSERT INTO camera_status_log (camera_id, status, response_time, error_message) VALUES
    ((SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_1_CAM_01' LIMIT 1), 'online', 45, NULL),
    ((SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_1_CAM_02' LIMIT 1), 'online', 52, NULL),
    ((SELECT id FROM camera_configurations WHERE name = 'COMP_LAB_2_CAM_01' LIMIT 1), 'offline', NULL, 'Connection timeout'),
    ((SELECT id FROM camera_configurations WHERE name = 'ELEC_LAB_1_CAM_02' LIMIT 1), 'error', 1200, 'Authentication failed');

END $$;

-- Update sequences and perform final checks
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));

-- Display summary
SELECT 'Database seeded successfully!' as status;
SELECT 'Users created: ' || COUNT(*) as user_count FROM users;
SELECT 'Laboratories created: ' || COUNT(*) as lab_count FROM laboratories;
SELECT 'Cameras configured: ' || COUNT(*) as camera_count FROM camera_configurations;
SELECT 'Active sessions: ' || COUNT(*) as session_count FROM lab_sessions WHERE status = 'active';
SELECT 'Active alerts: ' || COUNT(*) as alert_count FROM alerts WHERE resolved = false;

PRINT 'Sample data inserted successfully!';
PRINT 'Default login: admin / password';
