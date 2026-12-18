"""
Two-thread pipeline:

  Capture thread   — reads camera frames into a one-frame latest-value slot.
  Inference thread — analyzes and encodes that same frame for the live feed.

Slow inference skips old frames instead of building a queue, and its annotations
stay aligned with the frame shown in the live feed.
"""

import os
import threading
import time
from urllib.parse import urlsplit

import cv2
import numpy as np

from src.models.pose_estimatior import PoseEstimator, SKELETON, KP_CONF
from src.models.object_detector import ObjectDetector

_JPEG_QUALITY  = 70
try:
    _ANALYSIS_FPS = min(15.0, max(1.0, float(os.environ.get("ARGUS_ANALYSIS_FPS", "6"))))
except ValueError:
    _ANALYSIS_FPS = 6.0
_ANALYSIS_PERIOD = 1.0 / _ANALYSIS_FPS
_MAX_STREAM_WIDTH = 1280

# Colour palette for object labels (cycles through for variety)
_OBJ_COLOURS = [
    (0, 165, 255),   # orange
    (255, 255, 0),   # cyan
    (255, 0, 255),   # magenta
    (0, 255, 255),   # yellow
    (180, 105, 255), # pink
]


def _source_label(source) -> str:
    """Describe a source in logs without exposing URL credentials or paths."""
    if not isinstance(source, str):
        return str(source)
    try:
        parsed = urlsplit(source)
        if parsed.hostname:
            port = f":{parsed.port}" if parsed.port is not None else ""
            return f"{parsed.scheme}://{parsed.hostname}{port}/…"
    except ValueError:
        pass
    return "network camera"


# ---------------------------------------------------------------------------
# Drawing
# ---------------------------------------------------------------------------

def _draw(
    frame: np.ndarray,
    pose_results,
    obj_detections: list[dict],
    scale: float = 1.0,
) -> np.ndarray:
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
                    p1 = (int(kpts[a][0] * scale), int(kpts[a][1] * scale))
                    p2 = (int(kpts[b][0] * scale), int(kpts[b][1] * scale))
                    if p1[0] > 0 and p1[1] > 0 and p2[0] > 0 and p2[1] > 0:
                        cv2.line(out, p1, p2, (0, 255, 0), 2, cv2.LINE_AA)
            for i, (x, y) in enumerate(kpts):
                if confs[i] > KP_CONF and x > 0 and y > 0:
                    cv2.circle(out, (int(x * scale), int(y * scale)), 4, (0, 0, 255), -1, cv2.LINE_AA)

        if pose_results[0].boxes is not None:
            for box in pose_results[0].boxes.xyxy.cpu().numpy():
                x1, y1, x2, y2 = (int(value * scale) for value in box[:4])
                cv2.rectangle(out, (x1, y1), (x2, y2), (255, 100, 0), 2, cv2.LINE_AA)

    # ── Objects: box + label ────────────────────────────────────────────────
    for i, det in enumerate(obj_detections):
        x1, y1, x2, y2 = (int(value * scale) for value in det["box"])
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

    def __init__(self, source: str | int | None = 0):
        self.source          = source
        self._pose_estimator = PoseEstimator()
        self._obj_detector   = ObjectDetector()

        self._lock         = threading.Lock()
        self._new_raw      = threading.Event()
        self._source_changed = threading.Event()
        self._raw_frame:   np.ndarray | None = None
        self._frame_id = 0
        self._source_version = 0
        self._jpeg:        bytes | None      = None
        self._analysis:    dict              = {}
        self._connected = False
        self._last_error = "Waiting for a camera source"
        self._last_frame_at: float | None = None
        self._analysis_updated_at: float | None = None

        self._running = False
        self._threads: list[threading.Thread] = []

    def latest_frame(self) -> bytes | None:
        with self._lock:
            return self._jpeg

    def latest_analysis(self) -> dict:
        with self._lock:
            return dict(self._analysis)

    def set_source(self, source: str | int):
        """Switch camera input; the capture loop reconnects with the new source."""
        with self._lock:
            self.source = source
            self._source_version += 1
            self._connected = False
            self._last_error = "Connecting to camera…"
            self._raw_frame = None
            self._jpeg = None
            self._analysis = {}
            self._last_frame_at = None
            self._analysis_updated_at = None
        # The capture thread owns VideoCapture and releases it itself. Calling
        # release() from this request thread can race cap.read() in native code.
        self._source_changed.set()
        self._new_raw.set()

    def status(self) -> dict:
        with self._lock:
            return {
                "connected": self._connected,
                "source": (
                    self.source if isinstance(self.source, int)
                    else "network camera" if self.source else None
                ),
                "message": self._last_error,
                "frame_age_ms": (
                    round((time.monotonic() - self._last_frame_at) * 1000)
                    if self._last_frame_at is not None else None
                ),
                "analysis_age_ms": (
                    round((time.monotonic() - self._analysis_updated_at) * 1000)
                    if self._analysis_updated_at is not None else None
                ),
            }

    def start(self):
        if self._running:
            return
        self._running = True
        for name, target in [
            ("capture",   self._capture_loop),
            ("inference", self._inference_loop),
        ]:
            t = threading.Thread(target=target, daemon=True, name=name)
            t.start()
            self._threads.append(t)

    def stop(self):
        self._running = False
        self._source_changed.set()
        self._new_raw.set()
        for t in self._threads:
            t.join(timeout=6)

    # ------------------------------------------------------------------
    # Thread 1: capture
    # ------------------------------------------------------------------

    def _open_capture(self, source) -> cv2.VideoCapture:
        is_network_stream = isinstance(source, str) and source.startswith(
            ("rtsp://", "rtsps://", "http://", "https://")
        )
        if is_network_stream:
            cap = cv2.VideoCapture()
            opened = cap.open(
                source,
                cv2.CAP_FFMPEG,
                [
                    cv2.CAP_PROP_OPEN_TIMEOUT_MSEC, 10_000,
                    cv2.CAP_PROP_READ_TIMEOUT_MSEC, 2_000,
                ],
            )
            if not opened:
                cap.release()
        else:
            cap = cv2.VideoCapture(source)
        # Some OpenCV backends ignore this setting; frame sampling below still
        # uses a single latest-frame slot, so application-side queues cannot grow.
        cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        return cap

    def _capture_loop(self):
        failures = 0
        while self._running:
            with self._lock:
                source = self.source
                source_version = self._source_version
            if source is None:
                self._source_changed.wait()
                self._source_changed.clear()
                continue
            print(f"[Capture] Connecting to {_source_label(source)}")
            try:
                cap = self._open_capture(source)
            except Exception as exc:
                with self._lock:
                    if source_version == self._source_version:
                        self._connected = False
                        self._last_error = f"Camera open failed ({type(exc).__name__}); check the stream URL and OpenCV backend."
                print(f"[Capture] Open error: {type(exc).__name__}")
                self._source_changed.wait(timeout=3)
                self._source_changed.clear()
                continue
            if not cap.isOpened():
                with self._lock:
                    if source_version == self._source_version:
                        self._connected = False
                        self._last_error = (
                            "Could not open camera stream. Check the stream URL, camera credentials, "
                            "codec support, and network access from the AI engine host."
                        )
                print("[Capture] Failed — retrying in 3 s")
                cap.release()
                self._source_changed.wait(timeout=3)
                self._source_changed.clear()
                continue

            with self._lock:
                if source_version != self._source_version:
                    cap.release()
                    continue
                self._connected = False
                self._last_error = "Camera opened; waiting for video frames"

            print("[Capture] Connected")
            failures = 0
            try:
                while self._running:
                    with self._lock:
                        if source_version != self._source_version:
                            break
                    ok, frame = cap.read()
                    if not ok:
                        with self._lock:
                            source_changed = source_version != self._source_version
                        if source_changed:
                            break
                        failures += 1
                        if failures >= 3:
                            print("[Capture] Too many failures — reconnecting")
                            break
                        time.sleep(0.05)
                        continue
                    failures = 0
                    with self._lock:
                        # The source may have changed while cap.read() was
                        # blocked. Never tag that old camera frame as new.
                        if source_version != self._source_version:
                            break
                        self._frame_id += 1
                        self._raw_frame = frame
                        self._last_frame_at = time.monotonic()
                        self._connected = True
                        self._last_error = "Live video connected"
                    self._new_raw.set()
            finally:
                with self._lock:
                    if source_version == self._source_version:
                        self._connected = False
                        if self._running:
                            self._last_error = "Video stopped; reconnecting…"
                cap.release()

            if self._running:
                self._source_changed.wait(timeout=2)
                self._source_changed.clear()

    # ------------------------------------------------------------------
    # Thread 2: inference — both models, sequential on same frame
    # ------------------------------------------------------------------

    def _inference_loop(self):
        last_frame_id = -1
        last_inference_at = 0.0
        minimum_period = _ANALYSIS_PERIOD
        while self._running:
            self._new_raw.wait(timeout=1)
            if not self._running:
                break
            self._new_raw.clear()

            # Throttle expensive model passes without queuing stale frames.
            remaining = minimum_period - (time.monotonic() - last_inference_at)
            if remaining > 0:
                time.sleep(remaining)
            self._new_raw.clear()

            with self._lock:
                raw = self._raw_frame
                frame_id = self._frame_id
                source_version = self._source_version

            if raw is None or frame_id == last_frame_id:
                continue
            last_frame_id = frame_id
            last_inference_at = time.monotonic()
            inference_started = last_inference_at

            try:
                pose_results = self._pose_estimator.estimate(raw)
                obj_dets     = self._obj_detector.detect(raw)
                analysis     = self._build_analysis(pose_results, obj_dets, raw.shape)
                analysis["inference_ms"] = round((time.monotonic() - inference_started) * 1000)

                height, width = raw.shape[:2]
                scale = min(1.0, _MAX_STREAM_WIDTH / width)
                display_frame = (
                    cv2.resize(
                        raw,
                        (int(width * scale), int(height * scale)),
                        interpolation=cv2.INTER_AREA,
                    )
                    if scale < 1.0 else raw
                )
                annotated = _draw(display_frame, pose_results, obj_dets, scale)
                encoded, jpeg = cv2.imencode(
                    ".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, _JPEG_QUALITY]
                )

                with self._lock:
                    # A source switch can happen while the models are running.
                    # Do not let results from the previous camera leak forward.
                    if source_version == self._source_version:
                        self._analysis = analysis
                        self._analysis_updated_at = time.monotonic()
                        if encoded:
                            self._jpeg = jpeg.tobytes()
            except Exception as e:
                print(f"[Inference] Error: {e}")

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
