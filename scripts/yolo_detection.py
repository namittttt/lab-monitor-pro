import cv2
import numpy as np
from ultralytics import YOLO
import requests
import json
from datetime import datetime
import threading
import time

class LabMonitoringSystem:
    def __init__(self, api_endpoint="http://localhost:3000/api/detections"):
        # Load YOLOv8 model
        self.model = YOLO('yolov8n.pt')  # You can use yolov8s.pt, yolov8m.pt, yolov8l.pt, yolov8x.pt for better accuracy
        self.api_endpoint = api_endpoint
        
        # Define classes we're interested in
        self.target_classes = {
            0: 'person',
            67: 'cell phone',  # mobile phone
            # Add more classes as needed
        }
        
        # Custom detection for lab-specific items
        self.food_classes = [47, 48, 49, 50, 51, 52, 53, 54, 55, 56]  # Various food items
        
    def detect_objects(self, frame, lab_id, camera_id):
        """
        Detect objects in the frame using YOLOv8
        """
        results = self.model(frame)
        detections = []
        
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Get bounding box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    confidence = box.conf[0].cpu().numpy()
                    class_id = int(box.cls[0].cpu().numpy())
                    
                    # Filter detections based on confidence threshold
                    if confidence > 0.5:
                        detection_type = self.classify_detection(class_id)
                        if detection_type:
                            detection = {
                                'labId': lab_id,
                                'cameraId': camera_id,
                                'type': detection_type,
                                'confidence': float(confidence),
                                'boundingBox': {
                                    'x': int(x1),
                                    'y': int(y1),
                                    'width': int(x2 - x1),
                                    'height': int(y2 - y1)
                                },
                                'timestamp': datetime.now().isoformat()
                            }
                            detections.append(detection)
        
        return detections
    
    def classify_detection(self, class_id):
        """
        Classify detection type based on YOLO class ID
        """
        if class_id == 0:
            return 'person'
        elif class_id == 67:
            return 'mobile_phone'
        elif class_id in self.food_classes:
            return 'eating'
        return None
    
    def detect_sleeping(self, frame, person_boxes):
        """
        Custom detection for sleeping using pose estimation or other methods
        This is a simplified version - in practice, you'd use pose estimation
        """
        # Placeholder for sleeping detection logic
        # You could use pose estimation models or analyze person orientation
        return []
    
    def send_detection_to_api(self, detection):
        """
        Send detection data to the API endpoint
        """
        try:
            response = requests.post(
                self.api_endpoint,
                json=detection,
                headers={'Content-Type': 'application/json'},
                timeout=5
            )
            if response.status_code == 200:
                print(f"Detection sent successfully: {detection['type']}")
            else:
                print(f"Failed to send detection: {response.status_code}")
        except Exception as e:
            print(f"Error sending detection: {e}")
    
    def process_camera_feed(self, camera_url, lab_id, camera_id):
        """
        Process live camera feed
        """
        cap = cv2.VideoCapture(camera_url)
        
        if not cap.isOpened():
            print(f"Error: Could not open camera {camera_url}")
            return
        
        print(f"Processing camera feed for Lab {lab_id}, Camera {camera_id}")
        
        frame_count = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Error: Could not read frame")
                break
            
            # Process every 30th frame to reduce computational load
            if frame_count % 30 == 0:
                detections = self.detect_objects(frame, lab_id, camera_id)
                
                # Send detections to API
                for detection in detections:
                    threading.Thread(
                        target=self.send_detection_to_api,
                        args=(detection,)
                    ).start()
                
                # Draw bounding boxes for visualization
                self.draw_detections(frame, detections)
                
                # Display frame (optional - remove in production)
                cv2.imshow(f'Lab {lab_id} - Camera {camera_id}', frame)
            
            frame_count += 1
            
            # Break on 'q' key press
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        cap.release()
        cv2.destroyAllWindows()
    
    def draw_detections(self, frame, detections):
        """
        Draw bounding boxes and labels on the frame
        """
        for detection in detections:
            bbox = detection['boundingBox']
            x, y, w, h = bbox['x'], bbox['y'], bbox['width'], bbox['height']
            
            # Choose color based on detection type
            color = (0, 255, 0)  # Green for person
            if detection['type'] == 'mobile_phone':
                color = (0, 0, 255)  # Red for mobile phone
            elif detection['type'] == 'eating':
                color = (0, 165, 255)  # Orange for eating
            
            # Draw bounding box
            cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)
            
            # Draw label
            label = f"{detection['type']}: {detection['confidence']:.2f}"
            cv2.putText(frame, label, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
    
    def start_monitoring(self, camera_configs):
        """
        Start monitoring multiple cameras
        camera_configs: List of dictionaries with 'url', 'lab_id', 'camera_id'
        """
        threads = []
        
        for config in camera_configs:
            thread = threading.Thread(
                target=self.process_camera_feed,
                args=(config['url'], config['lab_id'], config['camera_id'])
            )
            thread.daemon = True
            thread.start()
            threads.append(thread)
        
        # Keep main thread alive
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("Stopping monitoring system...")

# Example usage
if __name__ == "__main__":
    # Initialize the monitoring system
    monitor = LabMonitoringSystem()
    
    # Configure cameras (replace with actual camera URLs)
    camera_configs = [
        {
            'url': 0,  # Use 0 for default webcam, or replace with IP camera URL
            'lab_id': '1',
            'camera_id': 'cam_1'
        },
        # Add more cameras as needed
        # {
        #     'url': 'rtsp://192.168.1.100:554/stream',
        #     'lab_id': '1',
        #     'camera_id': 'cam_2'
        # }
    ]
    
    # Start monitoring
    monitor.start_monitoring(camera_configs)
