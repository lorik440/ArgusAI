import os

import cv2

RTSP_URL = os.environ.get("CAMERA_SOURCE", "0")
if RTSP_URL.isdigit():
    RTSP_URL = int(RTSP_URL)

cap = cv2.VideoCapture(RTSP_URL)

if not cap.isOpened():
    print("Could not connect to camera.")
    exit()

print("Camera connected successfully!")

while True:
    ret, frame = cap.read()

    if not ret:
        print("Failed to receive frame.")
        break

    cv2.imshow("ArgusAI - Camera 1", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()