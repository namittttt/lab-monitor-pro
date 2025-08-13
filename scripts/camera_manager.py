import cv2
import requests
import threading
import time
import os
from datetime import datetime, timedelta
import json
import logging
from urllib.parse import urlparse

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from opencv_processing import OpenCVProcessor  # Make sure this import is present

class CameraManager:
    def __init__(self, api_base_url="http://localhost:3000/api"):
        self.api_base_url = api_base_url
        self.cameras = {}
        self.screenshot_threads = {}
        self.monitoring_active = False
        
    def load_cameras_from_api(self):
        """Load camera configurations from the API"""
        try:
            response = requests.get(f"{self.api_base_url}/cameras")
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.cameras = {cam['id']: cam for cam in data['data']}
                    logger.info(f"Loaded {len(self.cameras)} cameras from API")
                    return True
            return False
        except Exception as e:
            logger.error(f"Error loading cameras from API: {e}")
            return False
    
    def test_camera_connection(self, camera_config):
        """Test if a camera is accessible"""
        try:
            # Try HTTP snapshot first
            if camera_config.get('http_url'):
                response = requests.get(
                    camera_config['http_url'], 
                    timeout=5,
                    auth=(camera_config.get('username'), camera_config.get('password')) if camera_config.get('username') else None
                )
                if response.status_code == 200:
                    return True, "HTTP connection successful"
            
            # Try RTSP connection
            if camera_config.get('rtsp_url'):
                cap = cv2.VideoCapture(camera_config['rtsp_url'])
                if cap.isOpened():
                    ret, frame = cap.read()
                    cap.release()
                    if ret:
                        return True, "RTSP connection successful"
                    else:
                        return False, "RTSP connected but no frame received"
                else:
                    return False, "RTSP connection failed"
            
            return False, "No valid connection method available"
            
        except Exception as e:
            return False, f"Connection test failed: {str(e)}"
    
    def capture_screenshot_http(self, camera_config):
        """Capture screenshot using HTTP endpoint"""
        try:
            auth = None
            if camera_config.get('username') and camera_config.get('password'):
                auth = (camera_config['username'], camera_config['password'])
            
            response = requests.get(
                camera_config['http_url'],
                timeout=10,
                auth=auth
            )
            
            if response.status_code == 200:
                return response.content
            else:
                logger.error(f"HTTP screenshot failed for {camera_config['name']}: {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"Error capturing HTTP screenshot for {camera_config['name']}: {e}")
            return None
    
    def capture_screenshot_rtsp(self, camera_config):
        """Capture screenshot using RTSP stream"""
        try:
            cap = cv2.VideoCapture(camera_config['rtsp_url'])
            if not cap.isOpened():
                logger.error(f"Could not open RTSP stream for {camera_config['name']}")
                return None
            
            # Read a few frames to get a stable image
            for _ in range(5):
                ret, frame = cap.read()
                if not ret:
                    break
            
            cap.release()
            
            if ret and frame is not None:
                # Encode frame as JPEG
                success, buffer = cv2.imencode('.jpg', frame)
                if success:
                    return buffer.tobytes()
            
            return None
            
        except Exception as e:
            logger.error(f"Error capturing RTSP screenshot for {camera_config['name']}: {e}")
            return None
    
    def capture_screenshot_webcam(self, camera_index=0):
        """Capture screenshot from laptop webcam"""
        try:
            cap = cv2.VideoCapture(camera_index)
            if not cap.isOpened():
                logger.error(f"Could not open webcam {camera_index}")
                return None
        
            # Set camera properties for better quality
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
        
            # Read a few frames to let camera adjust
            for _ in range(5):
                ret, frame = cap.read()
                if not ret:
                    break
        
            cap.release()
        
            if ret and frame is not None:
                # Encode frame as JPEG
                success, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 90])
                if success:
                    return buffer.tobytes()
        
            return None
        
        except Exception as e:
            logger.error(f"Error capturing webcam screenshot: {e}")
            return None

    def start_webcam_demo(self):
        """Start a demo using laptop webcam with detection features"""
        logger.info("Starting webcam demo...")

        processor = OpenCVProcessor()  # Initialize once

        try:
            while True:
                logger.info("Capturing webcam frame...")
                cap = cv2.VideoCapture(0)
                ret, frame = cap.read()
                cap.release()

                if ret and frame is not None:
                    # Run detection
                    detections, _ = processor.process_frame(frame, lab_id="demo_lab", camera_id="webcam_demo")
                    print("Detections:", detections)  # Print detection results

                    # Save screenshot
                    screenshots_dir = os.path.join("public", "screenshots", "webcam_demo")
                    os.makedirs(screenshots_dir, exist_ok=True)

                    timestamp = int(time.time())
                    filename = f"webcam_{timestamp}.jpg"
                    file_path = os.path.join(screenshots_dir, filename)

                    cv2.imwrite(file_path, frame)
                    logger.info(f"Webcam screenshot saved: {filename}")
                else:
                    logger.error("Failed to capture webcam frame")

                time.sleep(60)
        except KeyboardInterrupt:
            logger.info("Webcam demo stopped by user")
        except Exception as e:
            logger.error(f"Error in webcam demo: {e}")

    def save_screenshot(self, camera_id, image_data):
        """Save screenshot to file system and update database"""
        try:
            # Create directory structure
            screenshots_dir = os.path.join("public", "screenshots", camera_id)
            os.makedirs(screenshots_dir, exist_ok=True)
            
            # Generate filename
            timestamp = int(time.time())
            filename = f"{timestamp}.jpg"
            file_path = os.path.join(screenshots_dir, filename)
            
            # Save image
            with open(file_path, 'wb') as f:
                f.write(image_data)
            
            # Update database via API
            screenshot_data = {
                'cameraId': camera_id,
                'filePath': f"/screenshots/{camera_id}/{filename}",
                'capturedAt': datetime.now().isoformat()
            }
            
            response = requests.post(
                f"{self.api_base_url}/cameras/{camera_id}/screenshot",
                json=screenshot_data
            )
            
            if response.status_code == 200:
                logger.info(f"Screenshot saved for camera {camera_id}: {filename}")
                return True
            else:
                logger.error(f"Failed to update database for camera {camera_id}")
                return False
                
        except Exception as e:
            logger.error(f"Error saving screenshot for camera {camera_id}: {e}")
            return False
    
    def capture_and_save_screenshot(self, camera_id):
        """Capture and save screenshot for a specific camera"""
        if camera_id not in self.cameras:
            logger.error(f"Camera {camera_id} not found in configuration")
            return False
        
        camera_config = self.cameras[camera_id]
        logger.info(f"Capturing screenshot for {camera_config['name']}")
        
        # Try HTTP first, then RTSP
        image_data = None
        
        if camera_config.get('http_url'):
            image_data = self.capture_screenshot_http(camera_config)
        
        if not image_data and camera_config.get('rtsp_url'):
            image_data = self.capture_screenshot_rtsp(camera_config)
        
        if image_data:
            return self.save_screenshot(camera_id, image_data)
        else:
            logger.error(f"Failed to capture screenshot for {camera_config['name']}")
            return False
    
    def screenshot_worker(self, camera_id):
        """Worker thread for periodic screenshot capture"""
        while self.monitoring_active and camera_id in self.cameras:
            try:
                camera_config = self.cameras[camera_id]
                frequency_minutes = camera_config.get('screenshot_frequency', 30)
                
                # Capture screenshot
                self.capture_and_save_screenshot(camera_id)
                
                # Wait for next capture
                time.sleep(frequency_minutes * 60)
                
            except Exception as e:
                logger.error(f"Error in screenshot worker for camera {camera_id}: {e}")
                time.sleep(60)  # Wait 1 minute before retrying
    
    def start_monitoring(self):
        """Start monitoring all cameras"""
        if not self.load_cameras_from_api():
            logger.error("Failed to load camera configurations")
            return False
        
        self.monitoring_active = True
        logger.info("Starting camera monitoring...")
        
        # Start screenshot threads for each camera
        for camera_id, camera_config in self.cameras.items():
            if camera_config.get('status') == 'active':
                thread = threading.Thread(
                    target=self.screenshot_worker,
                    args=(camera_id,),
                    daemon=True
                )
                thread.start()
                self.screenshot_threads[camera_id] = thread
                logger.info(f"Started monitoring for {camera_config['name']}")
        
        return True
    
    def stop_monitoring(self):
        """Stop monitoring all cameras"""
        logger.info("Stopping camera monitoring...")
        self.monitoring_active = False
        
        # Wait for threads to finish
        for thread in self.screenshot_threads.values():
            thread.join(timeout=5)
        
        self.screenshot_threads.clear()
        logger.info("Camera monitoring stopped")
    
    def test_all_cameras(self):
        """Test connectivity for all cameras"""
        if not self.load_cameras_from_api():
            return
        
        logger.info("Testing all camera connections...")
        
        for camera_id, camera_config in self.cameras.items():
            success, message = self.test_camera_connection(camera_config)
            status = "online" if success else "offline"
            
            # Update status via API
            try:
                requests.post(
                    f"{self.api_base_url}/cameras/{camera_id}/test",
                    json={'status': status, 'message': message}
                )
                logger.info(f"{camera_config['name']}: {status} - {message}")
            except Exception as e:
                logger.error(f"Failed to update status for {camera_config['name']}: {e}")
    
    def capture_all_screenshots(self):
        """Capture screenshots from all active cameras immediately"""
        if not self.load_cameras_from_api():
            return
        
        logger.info("Capturing screenshots from all cameras...")
        
        threads = []
        for camera_id, camera_config in self.cameras.items():
            if camera_config.get('status') == 'active':
                thread = threading.Thread(
                    target=self.capture_and_save_screenshot,
                    args=(camera_id,)
                )
                thread.start()
                threads.append(thread)
        
        # Wait for all captures to complete
        for thread in threads:
            thread.join()
        
        logger.info("Screenshot capture completed")

# Example usage and CLI interface
if __name__ == "__main__":
    import sys
    
    manager = CameraManager()
    
    if len(sys.argv) < 2:
        print("Usage: python camera_manager.py [command]")
        print("Commands:")
        print("  start     - Start continuous monitoring")
        print("  test      - Test all camera connections")
        print("  capture   - Capture screenshots from all cameras")
        print("  stop      - Stop monitoring")
        print("  webcam    - Start webcam demo")
        sys.exit(1)
    
    command = sys.argv[1].lower()
    
    if command == "start":
        try:
            if manager.start_monitoring():
                print("Camera monitoring started. Press Ctrl+C to stop.")
                while True:
                    time.sleep(1)
            else:
                print("Failed to start monitoring")
        except KeyboardInterrupt:
            manager.stop_monitoring()
            print("\nMonitoring stopped")
    
    elif command == "test":
        manager.test_all_cameras()
    
    elif command == "capture":
        manager.capture_all_screenshots()
    
    elif command == "webcam":
        try:
            print("Starting webcam demo. Press Ctrl+C to stop.")
            manager.start_webcam_demo()
        except KeyboardInterrupt:
            print("\nWebcam demo stopped")
    
    else:
        print(f"Unknown command: {command}")