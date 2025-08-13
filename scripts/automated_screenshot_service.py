#!/usr/bin/env python3
"""
Automated Screenshot Service for Lab Monitor Pro
Runs as a background service to capture screenshots from IP cameras
"""

import time
import schedule
import logging
from camera_manager import CameraManager
import signal
import sys
from datetime import datetime

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('camera_service.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class ScreenshotService:
    def __init__(self):
        self.camera_manager = CameraManager()
        self.running = False
        
    def start_service(self):
        """Start the automated screenshot service"""
        logger.info("Starting automated screenshot service...")
        self.running = True
        
        # Schedule screenshot capture every 30 minutes
        schedule.every(30).minutes.do(self.capture_all_screenshots)
        
        # Schedule camera health check every 5 minutes
        schedule.every(5).minutes.do(self.check_camera_health)
        
        # Initial camera test
        self.check_camera_health()
        
        # Main service loop
        while self.running:
            try:
                schedule.run_pending()
                time.sleep(60)  # Check every minute
            except KeyboardInterrupt:
                logger.info("Service interrupted by user")
                break
            except Exception as e:
                logger.error(f"Error in service loop: {e}")
                time.sleep(60)
        
        logger.info("Screenshot service stopped")
    
    def capture_all_screenshots(self):
        """Capture screenshots from all active cameras"""
        logger.info("Starting scheduled screenshot capture...")
        try:
            self.camera_manager.capture_all_screenshots()
            logger.info("Scheduled screenshot capture completed")
        except Exception as e:
            logger.error(f"Error during screenshot capture: {e}")
    
    def check_camera_health(self):
        """Check health of all cameras"""
        logger.info("Checking camera health...")
        try:
            self.camera_manager.test_all_cameras()
            logger.info("Camera health check completed")
        except Exception as e:
            logger.error(f"Error during camera health check: {e}")
    
    def stop_service(self):
        """Stop the service gracefully"""
        logger.info("Stopping screenshot service...")
        self.running = False

# Global service instance
service = ScreenshotService()

def signal_handler(signum, frame):
    """Handle shutdown signals"""
    logger.info(f"Received signal {signum}, shutting down...")
    service.stop_service()
    sys.exit(0)

if __name__ == "__main__":
    # Set up signal handlers for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    
    try:
        service.start_service()
    except Exception as e:
        logger.error(f"Fatal error in screenshot service: {e}")
        sys.exit(1)
