from pathlib import Path

from ultralytics import YOLO

from src.config.settings import DEVICE

_WEIGHTS = Path(__file__).resolve().parents[2] / "weights" / "yolo11n-pose.pt"

# COCO 17-keypoint skeleton — shared with video_processor
SKELETON = [
    (0, 1), (0, 2), (1, 3), (2, 4),
    (5, 6),
    (5, 7), (7, 9), (6, 8), (8, 10),
    (5, 11), (6, 12), (11, 12),
    (11, 13), (13, 15), (12, 14), (14, 16),
]
KP_CONF = 0.3


class PoseEstimator:
    def __init__(self):
        self.model  = YOLO(str(_WEIGHTS))
        self.device = DEVICE

    def estimate(self, frame):
        return self.model.predict(
            source=frame,
            device=self.device,
            conf=0.25,
            imgsz=416,
            verbose=False,
        )
