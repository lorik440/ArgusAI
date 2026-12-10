from pathlib import Path

from ultralytics import YOLO

from src.config.settings import DEVICE

_WEIGHTS = Path(__file__).resolve().parents[2] / "weights" / "yolo11n.pt"

# Classes to skip — person is already handled by the pose model
_SKIP_CLASSES = {"person"}


class ObjectDetector:
    def __init__(self):
        # yolo11n.pt downloads automatically (~6 MB) if not present
        self.model  = YOLO(str(_WEIGHTS))
        self.device = DEVICE

    def detect(self, frame) -> list[dict]:
        """
        Returns a list of detections, each:
          { label: str, confidence: float, box: [x1, y1, x2, y2] }
        Person class is excluded — the pose model handles that.
        """
        results = self.model.predict(
            source=frame,
            device=self.device,
            conf=0.30,
            imgsz=416,
            verbose=False,
        )
        detections = []
        if not results or results[0].boxes is None:
            return detections

        boxes     = results[0].boxes.xyxy.cpu().numpy()
        confs     = results[0].boxes.conf.cpu().numpy()
        class_ids = results[0].boxes.cls.cpu().numpy().astype(int)
        names     = results[0].names

        for box, conf, cls_id in zip(boxes, confs, class_ids):
            label = names[cls_id]
            if label in _SKIP_CLASSES:
                continue
            x1, y1, x2, y2 = map(int, box[:4])
            detections.append({
                "label":      label,
                "confidence": round(float(conf), 3),
                "box":        [x1, y1, x2, y2],
            })

        return detections
