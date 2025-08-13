#!/bin/bash

# Install Python dependencies for camera management
echo "Installing Python dependencies..."

pip install opencv-python
pip install requests
pip install schedule
pip install ultralytics
pip install Pillow

# Install system dependencies (Ubuntu/Debian)
echo "Installing system dependencies..."
sudo apt-get update
sudo apt-get install -y python3-opencv
sudo apt-get install -y ffmpeg

# Create directories
echo "Creating directories..."
mkdir -p public/screenshots
mkdir -p logs

# Set permissions
chmod +x scripts/camera_manager.py
chmod +x scripts/automated_screenshot_service.py

echo "Installation completed!"
echo ""
echo "To start the camera service:"
echo "python3 scripts/automated_screenshot_service.py"
echo ""
echo "To test cameras manually:"
echo "python3 scripts/camera_manager.py test"
echo ""
echo "To capture screenshots manually:"
echo "python3 scripts/camera_manager.py capture"

# Test webcam access
echo "Testing webcam access..."
python3 -c "import cv2; cap = cv2.VideoCapture(0); print('✅ Webcam accessible' if cap.isOpened() else '❌ Webcam not accessible'); cap.release()"

echo ""
echo "🎥 Webcam Testing Commands:"
echo "python3 scripts/webcam_test.py test      # Test webcam access"
echo "python3 scripts/webcam_test.py capture   # Capture single screenshot"
echo "python3 scripts/webcam_test.py preview   # Live preview window"
echo "python3 scripts/webcam_test.py auto      # Auto-capture every 30s"
echo "python3 scripts/webcam_test.py detect    # Detection demo"
echo ""
echo "🌐 Web Interface:"
echo "Visit /webcam-demo for browser-based webcam testing"
