"""
Three-thread pipeline:

  Capture thread   — reads RTSP frames as fast as the camera allows.
  Inference thread — runs pose model + object detector on the latest frame.
  Stream thread    — composes raw frame + latest results at fixed FPS.

The stream never waits for inference — always smooth at 25 fps.
"""

import os
import threading
import time

import cv2
import numpy as np

from src.models.pose_estimatior import PoseEstimator, SKELETON, KP_CONF
from src.models.object_detector import ObjectDetector

_STREAM_FPS    = 25
_STREAM_PERIOD = 1.0 / _STREAM_FPS
_JPEG_QUALITY  = 70

# Colour palette for object labels (cycles through for variety)
_OBJ_COLOURS = [
    (0, 165, 255),   # orange
    (255, 255, 0),   # cyan
    (255, 0, 255),   # magenta
    (0, 255, 255),   # yellow
    (180, 105, 255), # pink
]


# ---------------------------------------------------------------------------
# Drawing
# ---------------------------------------------------------------------------

def _draw(frame: np.ndarray, pose_results, obj_detections: list[dict]) -> np.ndarray:
    out = frame.copy()

    # ── Pose: skeleton + keypoints ──────────────────────────────────────────
    if pose_results and pose_results[0].keypoints is not None:
        kpts_all = pose_results[0].keypoints.xy.cpu().numpy()
        confs_r  = pose_results[0].keypoints.conf
        conf_all = confs_r.cpu().numpy() if confs_r is not None else np.ones((len(kpts_all), 17))

        for kpts, confs in zip(kpts_all, conf_all):
            if len(kpts) == 0:
                continue
            for a, b in SKELETON:
                if confs[a] > KP_CONF and confs[b] > KP_CONF:
                    p1 = (int(kpts[a][0]), int(kpts[a][1]))
                    p2 = (int(kpts[b][0]), int(kpts[b][1]))
                    if p1[0] > 0 and p1[1] > 0 and p2[0] > 0 and p2[1] > 0:
                        cv2.line(out, p1, p2, (0, 255, 0), 2, cv2.LINE_AA)
            for i, (x, y) in enumerate(kpts):
                if confs[i] > KP_CONF and x > 0 and y > 0:
                    cv2.circle(out, (int(x), int(y)), 4, (0, 0, 255), -1, cv2.LINE_AA)

        if pose_results[0].boxes is not None:
            for box in pose_results[0].boxes.xyxy.cpu().numpy():
                x1, y1, x2, y2 = map(int, box[:4])
                cv2.rectangle(out, (x1, y1), (x2, y2), (255, 100, 0), 2, cv2.LINE_AA)

    # ── Objects: box + label ────────────────────────────────────────────────
    for i, det in enumerate(obj_detections):
        x1, y1, x2, y2 = det["box"]
        colour = _OBJ_COLOURS[i % len(_OBJ_COLOURS)]
        cv2.rectangle(out, (x1, y1), (x2, y2), colour, 2, cv2.LINE_AA)

        label = f"{det['label']} {det['confidence']:.0%}"
        (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 1)
        cv2.rectangle(out, (x1, y1 - th - 6), (x1 + tw + 4, y1), colour, -1)
        cv2.putText(out, label, (x1 + 2, y1 - 4),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 1, cv2.LINE_AA)

    return out


# ---------------------------------------------------------------------------
# VideoProcessor
# ---------------------------------------------------------------------------

class VideoProcessor:

    def __init__(self, source=0):
        self.source          = source
        self._pose_estimator = PoseEstimator()
        self._obj_detector   = ObjectDetector()

        self._lock         = threading.Lock()
        self._new_raw      = threading.Event()
        self._raw_frame:   np.ndarray | None = None
        self._pose_results                   = None
        self._obj_dets:    list[dict]        = []
        self._jpeg:        bytes | None      = None
        self._analysis:    dict              = {}

        self._running = False
        self._threads: list[threading.Thread] = []

    def latest_frame(self) -> bytes | None:
        with self._lock:
            return self._jpeg

    def latest_analysis(self) -> dict:
        with self._lock:
            return dict(self._analysis)

    def start(self):
        if self._running:
            return
        self._running = True
        for name, target in [
            ("capture",   self._capture_loop),
            ("inference", self._inference_loop),
            ("stream",    self._stream_loop),
        ]:
            t = threading.Thread(target=target, daemon=True, name=name)
            t.start()
            self._threads.append(t)

    def stop(self):
        self._running = False
        self._new_raw.set()
        for t in self._threads:
            t.join(timeout=5)

    # ------------------------------------------------------------------
    # Thread 1: capture
    # ------------------------------------------------------------------

    def _open_capture(self) -> cv2.VideoCapture:
        is_rtsp = isinstance(self.source, str) and self.source.startswith("rtsp")
        if is_rtsp:
            os.environ["OPENCV_FFMPEG_CAPTURE_OPTIONS"] = "rtsp_transport;tcp"
            cap = cv2.VideoCapture(self.source, cv2.CAP_FFMPEG)
            cap.set(cv2.CAP_PROP_OPEN_TIMEOUT_MSEC, 10_000)
            cap.set(cv2.CAP_PROP_READ_TIMEOUT_MSEC,  5_000)
        else:
            cap = cv2.VideoCapture(self.source)
        cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        return cap

    def _capture_loop(self):
        failures = 0
        while self._running:
            print(f"[Capture] Connecting to {self.source}")
            cap = self._open_capture()
            if not cap.isOpened():
                print("[Capture] Failed — retrying in 3 s")
                time.sleep(3)
                continue

            print("[Capture] Connected")
            failures = 0
            try:
                while self._running:
                    ok, frame = cap.read()
                    if not ok:
                        failures += 1
                        if failures >= 10:
                            print("[Capture] Too many failures — reconnecting")
                            break
                        time.sleep(0.05)
                        continue
                    failures = 0
                    with self._lock:
                        self._raw_frame = frame
                    self._new_raw.set()
            finally:
                cap.release()

            if self._running:
                time.sleep(2)

    # ------------------------------------------------------------------
    # Thread 2: inference — both models, sequential on same frame
    # ------------------------------------------------------------------

    def _inference_loop(self):
        last_frame: np.ndarray | None = None
        while self._running:
            self._new_raw.wait()
            self._new_raw.clear()

            with self._lock:
                raw = self._raw_frame

            if raw is None or raw is last_frame:
                continue
            last_frame = raw

            try:
                pose_results = self._pose_estimator.estimate(raw)
                obj_dets     = self._obj_detector.detect(raw)
                analysis     = self._build_analysis(pose_results, obj_dets, raw.shape)

                with self._lock:
                    self._pose_results = pose_results
                    self._obj_dets     = obj_dets
                    self._analysis     = analysis
            except Exception as e:
                print(f"[Inference] Error: {e}")

    # ------------------------------------------------------------------
    # Thread 3: stream
    # ------------------------------------------------------------------

    def _stream_loop(self):
        while self._running:
            t0 = time.monotonic()

            with self._lock:
                raw          = self._raw_frame
                pose_results = self._pose_results
                obj_dets     = list(self._obj_dets)

            if raw is not None:
                annotated = _draw(raw, pose_results, obj_dets)
                _, buf = cv2.imencode(
                    ".jpg", annotated,
                    [cv2.IMWRITE_JPEG_QUALITY, _JPEG_QUALITY]
                )
                with self._lock:
                    self._jpeg = buf.tobytes()

            elapsed = time.monotonic() - t0
            sleep_t = _STREAM_PERIOD - elapsed
            if sleep_t > 0:
                time.sleep(sleep_t)

    # ------------------------------------------------------------------
    # Analysis
    # ------------------------------------------------------------------

    def _build_analysis(self, pose_results, obj_dets: list[dict], frame_shape: tuple) -> dict:
        persons = []
        if pose_results and pose_results[0].keypoints is not None:
            kpts_all  = pose_results[0].keypoints.xy.cpu().numpy()
            confs_raw = pose_results[0].keypoints.conf
            conf_all  = confs_raw.cpu().numpy() if confs_raw is not None else np.ones((len(kpts_all), 17))
            box_confs = (
                pose_results[0].boxes.conf.cpu().numpy()
                if pose_results[0].boxes is not None else []
            )
            for i, kp in enumerate(kpts_all):
                persons.append({
                    "id":             i,
                    "confidence":     float(box_confs[i]) if i < len(box_confs) else 0.0,
                    "keypoint_count": int(np.sum(conf_all[i] > KP_CONF)),
                })

        # Summarise objects: count per label
        obj_summary: dict[str, int] = {}
        for det in obj_dets:
            obj_summary[det["label"]] = obj_summary.get(det["label"], 0) + 1

        h, w = frame_shape[:2]
        return {
            "person_count":  len(persons),
            "persons":       persons,
            "objects":       obj_summary,
            "object_count":  len(obj_dets),
            "frame_width":   w,
            "frame_height":  h,
        }
