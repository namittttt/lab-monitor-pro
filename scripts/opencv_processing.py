import cv2
import numpy as np
from datetime import datetime
import json

class OpenCVProcessor:
    def __init__(self):
        # Initialize background subtractor for motion detection
        self.bg_subtractor = cv2.createBackgroundSubtractorMOG2(
            detectShadows=True,
            varThreshold=50
        )
        
        # Initialize face cascade for face detection
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        
        # Initialize eye cascade for drowsiness detection
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        
    def detect_motion(self, frame):
        """
        Detect motion in the frame using background subtraction
        """
        # Apply background subtraction
        fg_mask = self.bg_subtractor.apply(frame)
        
        # Remove noise
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel)
        
        # Find contours
        contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        motion_areas = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > 500:  # Filter small movements
                x, y, w, h = cv2.boundingRect(contour)
                motion_areas.append({
                    'x': x, 'y': y, 'width': w, 'height': h,
                    'area': area
                })
        
        return motion_areas, fg_mask
    
    def detect_faces(self, frame):
        """
        Detect faces in the frame
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30)
        )
        
        face_data = []
        for (x, y, w, h) in faces:
            face_data.append({
                'x': x, 'y': y, 'width': w, 'height': h,
                'center': (x + w//2, y + h//2)
            })
        
        return face_data
    
    def detect_drowsiness(self, frame, face_regions):
        """
        Detect drowsiness by analyzing eye closure
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        drowsy_faces = []
        
        for face in face_regions:
            x, y, w, h = face['x'], face['y'], face['width'], face['height']
            roi_gray = gray[y:y+h, x:x+w]
            
            # Detect eyes in face region
            eyes = self.eye_cascade.detectMultiScale(roi_gray, scaleFactor=1.1, minNeighbors=5)
            
            # If less than 2 eyes detected, might be sleeping
            if len(eyes) < 2:
                drowsy_faces.append({
                    'face': face,
                    'confidence': 0.7,
                    'reason': 'eyes_not_detected'
                })
        
        return drowsy_faces
    
    def analyze_posture(self, frame, person_boxes):
        """
        Analyze person posture to detect sleeping or unusual positions
        """
        posture_analysis = []
        
        for box in person_boxes:
            x, y, w, h = box['x'], box['y'], box['width'], box['height']
            
            # Analyze aspect ratio - lying down vs sitting/standing
            aspect_ratio = w / h
            
            if aspect_ratio > 1.5:  # Wide aspect ratio might indicate lying down
                posture_analysis.append({
                    'box': box,
                    'posture': 'lying_down',
                    'confidence': min(aspect_ratio / 2.0, 1.0)
                })
            elif h < 100:  # Very short height might indicate head down
                posture_analysis.append({
                    'box': box,
                    'posture': 'head_down',
                    'confidence': 0.6
                })
        
        return posture_analysis
    
    def detect_phone_usage(self, frame):
        """
        Detect phone usage using template matching and color detection
        """
        # Convert to HSV for better color detection
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        
        # Define range for phone-like colors (black, white, metallic)
        lower_dark = np.array([0, 0, 0])
        upper_dark = np.array([180, 255, 50])
        
        lower_light = np.array([0, 0, 200])
        upper_light = np.array([180, 30, 255])
        
        # Create masks
        dark_mask = cv2.inRange(hsv, lower_dark, upper_dark)
        light_mask = cv2.inRange(hsv, lower_light, upper_light)
        
        # Combine masks
        phone_mask = cv2.bitwise_or(dark_mask, light_mask)
        
        # Find contours
        contours, _ = cv2.findContours(phone_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        phone_candidates = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if 100 < area < 5000:  # Phone-sized objects
                x, y, w, h = cv2.boundingRect(contour)
                aspect_ratio = w / h
                
                # Phones typically have aspect ratio between 0.4 and 0.7
                if 0.4 < aspect_ratio < 0.7:
                    phone_candidates.append({
                        'x': x, 'y': y, 'width': w, 'height': h,
                        'confidence': min(area / 1000, 1.0)
                    })
        
        return phone_candidates
    
    def process_frame(self, frame, lab_id, camera_id):
        """
        Process a single frame and return all detections
        """
        detections = []
        timestamp = datetime.now().isoformat()
        
        # Detect motion
        motion_areas, motion_mask = self.detect_motion(frame)
        
        # Detect faces
        faces = self.detect_faces(frame)
        
        # Detect drowsiness
        drowsy_faces = self.detect_drowsiness(frame, faces)
        
        # Detect phone usage
        phones = self.detect_phone_usage(frame)
        
        # Convert detections to standard format
        for face in faces:
            detections.append({
            'labId': lab_id,
            'cameraId': camera_id,
            'type': 'person',
            'confidence': 0.8,
            'boundingBox': face,
            'timestamp': timestamp
            })
        
        for drowsy in drowsy_faces:
            detections.append({
                'labId': lab_id,
                'cameraId': camera_id,
                'type': 'sleeping',
                'confidence': drowsy['confidence'],
                'boundingBox': drowsy['face'],
                'timestamp': timestamp
            })
        
        for phone in phones:
            detections.append({
                'labId': lab_id,
                'cameraId': camera_id,
                'type': 'mobile_phone',
                'confidence': phone['confidence'],
                'boundingBox': phone,
                'timestamp': timestamp
            })
        
        return detections, motion_mask
