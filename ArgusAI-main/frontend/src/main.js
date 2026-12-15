import "./style.css";

const icon = (name, size = 18) => {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    camera: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m7 10 5 5 5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    play: '<path d="m8 5 12 7-12 7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    hand: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v5c0 4-2.5 7-6.5 7h-1c-2.2 0-3.7-1-5-2.5L4 15a1.5 1.5 0 0 1 2-2.2L8 15"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    signout: '<path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
    user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="5"/>',
    moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    sliders: '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
};

// Endpoints: GET /api/exams, PATCH /api/exams/{id}, GET /api/events?exam_id=, PATCH /api/events/{id}, GET /api/cameras/{id}/zones, PATCH /api/cameras/{id}/zones.
// Set mock=false when the FastAPI endpoints are ready. Mock updates stay in memory for this page session.
const API = {
  mock: true,
  async get(path) {
    if (this.mock) {
      if (path === "/api/exams") return JSON.parse(JSON.stringify(examSessions));
      const zoneCameraId = path.match(/^\/api\/cameras\/([^/?]+)\/zones$/)?.[1];
      if (zoneCameraId) return JSON.parse(JSON.stringify(cameraZones[zoneCameraId]));
      if (path.startsWith("/api/events")) {
        const query = new URLSearchParams(path.split("?")[1] || "");
        const examId = query.get("exam_id");
        const rows = examId ? events.filter((event) => event.examId === examId) : events;
        return JSON.parse(JSON.stringify(rows));
      }
      throw new Error(`No mock GET handler for ${path}`);
    }
    const response = await fetch(path);
    if (!response.ok) throw new Error(`GET ${path} failed (${response.status})`);
    return response.json();
  },
  async patch(path, payload) {
    if (this.mock) {
      const eventId = path.match(/^\/api\/events\/([^/?]+)$/)?.[1];
      if (eventId) {
        const item = events.find((event) => event.id === eventId);
        if (!item) throw new Error(`Unknown mock event ${eventId}`);
        item.status = payload.review_status === "reviewed" ? "Reviewed" : payload.review_status === "dismissed" ? "Dismissed" : "Needs review";
        if (payload.note !== undefined) item.note = payload.note;
        return JSON.parse(JSON.stringify(item));
      }
      const examId = path.match(/^\/api\/exams\/([^/?]+)$/)?.[1];
      if (examId) {
        const exam = examSessions.find((item) => item.id === examId);
        if (!exam) throw new Error(`Unknown mock exam ${examId}`);
        exam.status = payload.status === "running" ? "In progress" : payload.status === "scheduled" ? "Upcoming" : payload.status;
        return JSON.parse(JSON.stringify(exam));
      }
      const zoneCameraId = path.match(/^\/api\/cameras\/([^/?]+)\/zones$/)?.[1];
      if (zoneCameraId) { cameraZones[zoneCameraId] = JSON.parse(JSON.stringify(payload)); return JSON.parse(JSON.stringify(cameraZones[zoneCameraId])); }
      throw new Error(`No mock PATCH handler for ${path}`);
    }
    const response = await fetch(path, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!response.ok) throw new Error(`PATCH ${path} failed (${response.status})`);
    return response.json();
  },
};
const initialEvents = [
  { id: "EV-2048", examId: "exam-1", type: "Possible phone use", seatId: "C2", startTime: "10:42:18", endTime: "10:42:26", room: "Room 204 · Back camera", time: "10:42:18", ago: "2 min ago", priority: "high", status: "Needs review", detail: "A handheld object was visible above the desk for 8 seconds. This is an automated review prompt and may be incorrect." },
  { id: "EV-2047", examId: "exam-1", type: "Repeated head turn", seatId: "B3", startTime: "10:38:51", endTime: "10:39:15", room: "Room 204 · Front camera", time: "10:38:51", ago: "6 min ago", priority: "medium", status: "Needs review", detail: "Frequent head turns were detected over a 24 second interval. Review the surrounding context before deciding." },
  { id: "EV-2046", examId: "exam-2", type: "Seat vacancy", seatId: "A4", startTime: "10:31:09", endTime: "10:32:09", room: "Room 203 · Front camera", time: "10:31:09", ago: "14 min ago", priority: "low", status: "Reviewed", detail: "A seat appeared unoccupied for more than 60 seconds." },
  { id: "EV-2045", examId: "exam-1", type: "Possible phone use", seatId: "A2", startTime: "10:24:32", endTime: "10:24:40", room: "Room 204 · Back camera", time: "10:24:32", ago: "21 min ago", priority: "high", status: "Needs review", detail: "An object resembling a phone was detected near a desk. Object classification can be inaccurate." },
  { id: "EV-2044", examId: "exam-3", type: "Camera signal lost", room: "Room 205 · Front camera", time: "10:19:05", ago: "26 min ago", priority: "medium", status: "Reviewed", detail: "Camera signal was interrupted briefly and then restored." },
];
let events = [...initialEvents];
let activeFilter = "All events";
let activePage = "Overview";
let query = "";
let toastTimer;
let selectedWorkspace = "Northfield University";
let cameraHealthLastChecked = "just now";
let authMode = "login";
let teacherSession = null;
let teacherAccount = null;
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const SETTINGS_STORAGE_KEY = "argusai-settings";
const defaultAppSettings = { appearance: { theme: "system", fontSize: "standard" }, events: { defaultFilter: "All events" }, camera: { showHealth: true }, notifications: { enabled: true, incidents: true, cameraOffline: true }, profile: { photoDataUrl: "" } };
function readAppSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
    const migratedTheme = !stored.appearance ? localStorage.getItem("argusai-theme") : null;
    return { ...defaultAppSettings, ...stored, appearance: { ...defaultAppSettings.appearance, ...(stored.appearance || {}), ...(migratedTheme === "light" || migratedTheme === "dark" ? { theme: migratedTheme } : {}) }, events: { ...defaultAppSettings.events, ...stored.events }, camera: { ...defaultAppSettings.camera, ...stored.camera }, notifications: { ...defaultAppSettings.notifications, ...stored.notifications }, profile: { ...defaultAppSettings.profile, ...stored.profile } };
  } catch { return JSON.parse(JSON.stringify(defaultAppSettings)); }
}
let appSettings = readAppSettings();
let settingsCategory = "account";
let settingsStatusMessage = "";
let authNotice = "";
let authPrefillEmail = "";
let themeMode = (() => {
  if (appSettings.appearance.theme === "light" || appSettings.appearance.theme === "dark") return appSettings.appearance.theme;
  try {
    const systemPrefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    return systemPrefersLight ? "light" : "dark";
  } catch { /* Storage can be unavailable in restricted browser contexts. */ }
  return "dark";
})();
function persistAppSettings() {
  try { localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings)); return true; }
  catch { showToast("Could not save settings in this browser."); return false; }
}
let testMode = false;
let testVideoURLs = { front: null, back: null };
const cameraHealth = {
  front: { online: true, fps: 24.8, delayMs: 128 },
  back: { online: false, fps: 0, delayMs: null },
};
let stagedBehaviors = [
  { id: "stage-1", seat_id: "C2", start_time: "10:42:16", end_time: "10:42:30", description: "Phone visible at desk" },
  { id: "stage-2", seat_id: "B3", start_time: "10:38:40", end_time: "10:39:20", description: "Repeated head turn" },
  { id: "stage-3", seat_id: "A4", start_time: "10:31:00", end_time: "10:31:40", description: "Seat vacancy" },
  { id: "stage-4", seat_id: "C4", start_time: "10:36:00", end_time: "10:36:20", description: "Paper handoff" },
];
let examSessions = [
  { id: "exam-1", title: "Applied Mathematics — Midterm", room: "Room 204", students: 70, supervisor: "Supervisor", start: "09:00", end: "11:00", status: "In progress" },
  { id: "exam-2", title: "Introduction to Biology", room: "Room 203", students: 45, supervisor: "Supervisor", start: "13:30", end: "15:00", status: "Upcoming" },
  { id: "exam-3", title: "World History — Final", room: "Room 205", students: 32, supervisor: "Supervisor", start: "15:30", end: "17:00", status: "Upcoming" },
];
let selectedExamId = examSessions.find((exam) => exam.status === "In progress")?.id || examSessions[0]?.id || "";
let selectedSeatId = null;
const currentExamSession = () => examSessions.find((exam) => exam.id === selectedExamId) || examSessions[0] || null;
const currentExamEvents = () => events.filter((event) => event.examId === selectedExamId);
const currentStagedBehaviors = () => stagedBehaviors.filter((behavior) => (behavior.exam_id || "exam-1") === selectedExamId);

const rooms = [
  { id: "front", name: "Front camera", camera: "FRONT", students: "Room 204 · 24 seats", hint: "Best for faces and posture", tone: "front", art: "hall" },
  { id: "back", name: "Back camera", camera: "BACK", students: "Room 204 · 24 seats", hint: "Best for desk surfaces and hands", tone: "back", art: "east" },
];
const seatCoverage = [
  { id: "A1", front: true, back: true }, { id: "A2", front: true, back: true }, { id: "A3", front: true, back: true }, { id: "A4", front: true, back: true },
  { id: "B1", front: true, back: true }, { id: "B2", front: true, back: true }, { id: "B3", front: true, back: true }, { id: "B4", front: true, back: true },
  { id: "C1", front: true, back: true }, { id: "C2", front: true, back: false }, { id: "C3", front: false, back: true }, { id: "C4", front: false, back: false },
];
const defaultSeatIds = Array.from({ length: 12 }, (_, index) => `${String.fromCharCode(65 + Math.floor(index / 4))}${index % 4 + 1}`);
const cameraZones = Object.fromEntries(rooms.map((room) => [room.id, { camera_id: room.id, image_width: 1920, image_height: 1080, seats: defaultSeatIds.map((seat_id, index) => ({ seat_id, polygon: [[140 + (index % 4) * 400, 180 + Math.floor(index / 4) * 250], [440 + (index % 4) * 400, 180 + Math.floor(index / 4) * 250], [440 + (index % 4) * 400, 360 + Math.floor(index / 4) * 250], [140 + (index % 4) * 400, 360 + Math.floor(index / 4) * 250]] })) }]));
let calibrationLoaded = { front: false, back: false };
let activeCalibrationCamera = "front";
let calibrationDraft = null;

function eventRows(limit = Infinity, movementOnly = false, applyFilters = true) {
  const filtered = currentExamEvents().filter((e) => {
    const isMovementAlert = !["Camera signal lost", "Seat vacancy"].includes(e.type);
    const matchesQuery = `${e.id} ${e.type} ${e.room} ${e.status}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === "All events" || (activeFilter === "Needs review" ? e.status === "Needs review" : e.priority === activeFilter.toLowerCase());
    return (!movementOnly || isMovementAlert) && (!applyFilters || (matchesQuery && matchesFilter));
  });
  if (!filtered.length) return '<div class="empty-state"><span class="empty-icon">' + icon("search", 20) + '</span><strong>No events found</strong><span>Try another search or filter.</span></div>';
  return filtered.slice(0, limit).map((e) => `<button class="event-row" data-event="${e.id}" type="button">
    <span class="event-marker ${e.priority}"></span><span class="event-main"><span class="event-name">${e.type}</span><span class="event-meta">${e.room} <i>·</i> ${e.id}</span></span>
    <span class="event-time"><strong>${e.time}</strong><span>${e.ago}</span></span><span class="priority-badge ${e.priority}">${e.priority}</span><span class="event-chevron">${icon("chevron", 16)}</span>
  </button>`).join("");
}

function cameraCard(room, index) {
  const localVideo = testVideoURLs[room.id];
  const online = cameraHealth[room.id].online;
  const selectedExam = currentExamSession();
  const roomSummary = selectedExam ? `${selectedExam.room} · ${selectedExam.students} students` : room.students;
  const preview = testMode
    ? localVideo ? `<video class="test-video" src="${localVideo.url}" autoplay muted loop controls playsinline aria-label="Local test video for ${room.name}"></video>` : `<div class="test-video-empty"><strong>${room.name} test input</strong><span>Choose a local video below to preview it here.</span></div>`
    : `<div class="camera-scene"><div class="scene-wall"></div><div class="scene-window"></div><div class="scene-board"></div><div class="scene-desk desk-one"></div><div class="scene-desk desk-two"></div><div class="scene-desk desk-three"></div><div class="student student-one"></div><div class="student student-two"></div><div class="student student-three"></div><div class="scan-line"></div></div>`;
  return `<article class="camera-card"><div class="camera-preview ${room.art} ${testMode ? "testing" : ""} ${!online && !testMode ? "offline" : ""}">${preview}<div class="camera-overlay"><span class="live-dot ${!online && !testMode ? "offline" : ""}"></span> ${testMode ? "TEST MODE" : online ? "LIVE" : "OFFLINE"} <span class="overlay-camera">${room.camera}</span></div><div class="camera-timestamp">${testMode ? (localVideo ? "LOCAL CLIP" : "NO CLIP") : online ? `10:44:0${index}` : "NO SIGNAL"}</div>${!online && !testMode ? `<div class="feed-offline-note"><strong>Feed unavailable</strong><span>No live frames received</span></div>` : ""}${testMode ? "" : `<button class="expand-camera" data-camera="${room.id}" aria-label="Open ${room.name}">${icon("play", 15)}</button>`}</div><div class="camera-info"><div><strong>${room.name}</strong><span>${icon("users", 13)} ${escapeHtml(roomSummary)}</span></div><span class="connection"><i class="${!online && !testMode ? "offline" : ""}"></i> ${testMode ? "Test input" : online ? "Online" : "Offline"}</span><span class="camera-hint">${room.hint}</span></div>${testMode ? `<div class="camera-test-controls"><label class="video-file-picker" for="test-video-${room.id}">Choose local video<input id="test-video-${room.id}" type="file" accept="video/*" data-test-video="${room.id}" aria-label="Choose local test video for ${room.name}"></label><span>Local only · nothing uploaded</span></div>` : ""}</article>`;
}

function cameraHealthStrip() {
  const onlineCount = Object.values(cameraHealth).filter((camera) => camera.online).length;
  const healthRows = rooms.map((room) => {
    const health = cameraHealth[room.id];
    return `<article class="health-camera ${health.online ? "is-online" : "is-offline"}" aria-label="${room.name}: ${health.online ? "Online" : "Offline"}"><div class="health-camera-title"><strong>${room.name}</strong><span class="health-status ${health.online ? "online" : "offline"}"><i aria-hidden="true">${health.online ? "✓" : "!"}</i>${health.online ? "Online" : "Offline"}</span></div><div class="health-readings"><span><small>Frame rate</small><strong>${health.fps.toFixed(1)} FPS</strong></span><span><small>Delay</small><strong>${health.delayMs === null ? "—" : `${health.delayMs} ms`}</strong></span></div>${health.online || !appSettings.notifications.cameraOffline ? "" : `<p class="health-offline-message">${room.name} is offline. No live frames are available; its coverage is reduced until the signal returns.</p>`}</article>`;
  }).join("");
  return `<section class="panel camera-health-panel" aria-label="Camera health"><div class="health-heading"><div><h2>Camera health</h2><span>Sample telemetry · ${onlineCount} of ${rooms.length} cameras online · checked ${cameraHealthLastChecked}</span></div><span class="health-sample-tag">DEMO DATA</span></div><div class="health-camera-list">${healthRows}</div></section>`;
}

function coverageMap() {
  const bothCount = seatCoverage.filter((seat) => seat.front && seat.back).length;
  const neitherCount = seatCoverage.filter((seat) => !seat.front && !seat.back).length;
  const coveragePercent = Math.round((bothCount / seatCoverage.length) * 100);
  const selectedSeat = seatCoverage.find((seat) => seat.id === selectedSeatId);
  const seats = seatCoverage.map((seat) => {
    const state = seat.front && seat.back ? "both" : seat.front || seat.back ? "one-camera" : "no-camera";
    const stateLabel = state === "both" ? "Both cameras" : state === "one-camera" ? "One camera" : "No camera view";
    const marker = state === "both" ? "✓" : state === "one-camera" ? "◐" : "!";
    const shortLabel = state === "both" ? "Both" : seat.front ? "Front only" : seat.back ? "Back only" : "Neither";
    return `<button type="button" class="seat-cell ${state} ${selectedSeatId === seat.id ? "selected" : ""}" data-seat-coverage="${seat.id}" aria-pressed="${selectedSeatId === seat.id}" aria-label="Seat ${seat.id}: ${stateLabel}. Select for camera details."><strong>${seat.id}</strong><span class="seat-state-marker" aria-hidden="true">${marker}</span><small>${shortLabel}</small></button>`;
  }).join("");
  const seatDetails = selectedSeat ? `<div class="seat-detail" role="status"><div class="seat-detail-title"><strong>Seat ${selectedSeat.id}</strong><span>Camera visibility</span></div><div class="seat-detail-status"><span><small>Front camera</small><b class="${selectedSeat.front ? "visible" : "not-visible"}">${selectedSeat.front ? "Visible" : "No view"}</b></span><span><small>Back camera</small><b class="${selectedSeat.back ? "visible" : "not-visible"}">${selectedSeat.back ? "Visible" : "No view"}</b></span></div><button type="button" class="seat-detail-close" id="clear-seat-coverage" aria-label="Close seat details">${icon("close", 16)}</button></div>` : "";
  return `<section class="panel coverage-panel"><div class="panel-heading"><div><h2>Seat coverage</h2><span class="subtle">${escapeHtml(currentExamSession()?.room || "Selected room")} · ${seatCoverage.length} seats</span></div><div class="coverage-summary"><strong>${coveragePercent}%</strong><span>${bothCount} of ${seatCoverage.length} seats seen by both cameras</span></div></div><div class="coverage-legend" aria-label="Seat visibility legend"><span><i class="both-mark">✓</i> Both cameras</span><span><i class="one-mark">◐</i> One camera</span><span><i class="none-mark">!</i> Neither camera</span></div><div class="coverage-map" role="group" aria-label="Classroom seat map with ${seatCoverage.length} positions">${seats}</div>${seatDetails}${neitherCount ? `<div class="coverage-warning" role="status">${icon("alert", 16)}<span><strong>Coverage gap</strong> · ${neitherCount} seat${neitherCount === 1 ? " is" : "s are"} not visible to either camera.</span></div>` : `<div class="coverage-ok" role="status">${icon("check", 16)}<span>All seats are visible to at least one camera.</span></div>`}</section>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[character]);
}

function timeToSeconds(value) {
  const match = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(String(value || ""));
  if (!match || Number(match[1]) > 23) return NaN;
  const [, hourText, minuteText, secondText = "0"] = match;
  const hours = Number(hourText), minutes = Number(minuteText), seconds = Number(secondText);
  return hours * 3600 + minutes * 60 + seconds;
}

function compareStagedBehaviors() {
  const systemEvents = currentExamEvents().filter((event) => event.type !== "Camera signal lost" && event.seatId && Number.isFinite(timeToSeconds(event.startTime || event.time)));
  const available = new Set(systemEvents.map((event) => event.id));
  const matches = [];
  const staged = [...currentStagedBehaviors()].sort((a, b) => timeToSeconds(a.start_time) - timeToSeconds(b.start_time));
  for (const behavior of staged) {
    const start = timeToSeconds(behavior.start_time), end = timeToSeconds(behavior.end_time);
    const candidates = systemEvents.filter((event) => {
      if (!available.has(event.id) || event.seatId.toUpperCase() !== behavior.seat_id.trim().toUpperCase()) return false;
      const eventStart = timeToSeconds(event.startTime || event.time), eventEnd = timeToSeconds(event.endTime || event.time);
      return eventStart <= end + 30 && eventEnd >= start - 10;
    }).sort((a, b) => Math.abs(timeToSeconds(a.startTime || a.time) - start) - Math.abs(timeToSeconds(b.startTime || b.time) - start));
    const match = candidates[0];
    if (match) {
      available.delete(match.id);
      matches.push({ result: "Matched", behavior, event: match, delay: Math.max(0, timeToSeconds(match.startTime || match.time) - start) });
    } else matches.push({ result: "Missed", behavior, event: null, delay: null });
  }
  for (const event of systemEvents) if (available.has(event.id)) matches.push({ result: "False alert", behavior: null, event, delay: null });
  const truePositives = matches.filter((row) => row.result === "Matched").length;
  const falsePositives = matches.filter((row) => row.result === "False alert").length;
  const falseNegatives = matches.filter((row) => row.result === "Missed").length;
  const allTimes = [
    ...staged.flatMap((behavior) => [timeToSeconds(behavior.start_time), timeToSeconds(behavior.end_time)]),
    ...systemEvents.flatMap((event) => [timeToSeconds(event.startTime || event.time), timeToSeconds(event.endTime || event.time)]),
  ].filter(Number.isFinite);
  const periodHours = allTimes.length > 1 ? Math.max((Math.max(...allTimes) - Math.min(...allTimes)) / 3600, 1 / 3600) : 1;
  const delays = matches.filter((row) => row.result === "Matched").map((row) => row.delay);
  return { rows: matches, truePositives, falsePositives, falseNegatives, precision: truePositives + falsePositives ? truePositives / (truePositives + falsePositives) : 0, recall: truePositives + falseNegatives ? truePositives / (truePositives + falseNegatives) : 0, falseAlertsPerHour: falsePositives / periodHours, averageDelay: delays.length ? delays.reduce((sum, delay) => sum + delay, 0) / delays.length : null };
}

function testResultRows(comparison) {
  if (!comparison.rows.length) return `<tr><td colspan="6" class="test-empty">Add or import staged behaviors to compare results.</td></tr>`;
  return comparison.rows.map((row) => {
    const stagedCell = row.behavior ? `${escapeHtml(row.behavior.description)} <span class="table-subtext">${escapeHtml(row.behavior.start_time)}–${escapeHtml(row.behavior.end_time)}</span>` : "No staged behavior";
    const systemCell = row.event ? `${escapeHtml(row.event.type)} <span class="table-subtext">${escapeHtml(row.event.id)}</span>` : "No system event";
    const seat = row.behavior?.seat_id || row.event?.seatId || "—";
    const time = row.event?.startTime || row.behavior?.start_time || "—";
    return `<tr><td><span class="test-result-status ${row.result.toLowerCase().replace(" ", "-")}">${row.result}</span></td><td>${escapeHtml(seat)}</td><td>${stagedCell}</td><td>${escapeHtml(time)}</td><td>${systemCell}</td><td>${row.delay === null ? "—" : `${row.delay} s`}${row.behavior ? ` <button type="button" class="remove-stage" data-remove-stage="${escapeHtml(row.behavior.id)}" aria-label="Remove staged behavior ${escapeHtml(row.behavior.seat_id)} at ${escapeHtml(row.behavior.start_time)}">Remove</button>` : ""}</td></tr>`;
  }).join("");
}

function testResultsPage() {
  const stats = compareStagedBehaviors();
  const metric = (value) => `${(value * 100).toFixed(1)}%`;
  return `<section class="page-heading"><div><div class="eyebrow">STAGED SCENARIO EVALUATION</div><h1>Test results</h1><p>Compare staged behaviors with system events for ${escapeHtml(currentExamSession()?.title || "the selected exam")}.</p></div><label class="test-import" for="import-staged">Import CSV or JSON<input id="import-staged" type="file" accept=".csv,.json,text/csv,application/json" aria-label="Import staged behaviors from CSV or JSON"></label></section><section class="stats-grid test-metrics" aria-label="Detection test metrics"><article class="stat-card"><div class="stat-head"><span>Precision</span></div><div class="stat-value">${metric(stats.precision)}</div><div class="stat-foot"><span>${stats.truePositives} matched</span><span>of ${stats.truePositives + stats.falsePositives} alerts</span></div></article><article class="stat-card"><div class="stat-head"><span>Recall</span></div><div class="stat-value">${metric(stats.recall)}</div><div class="stat-foot"><span>${stats.truePositives} matched</span><span>of ${stats.truePositives + stats.falseNegatives} staged</span></div></article><article class="stat-card"><div class="stat-head"><span>False alerts / hour</span></div><div class="stat-value">${stats.falseAlertsPerHour.toFixed(2)} <span class="stat-inline">per hour</span></div><div class="stat-foot"><span>${stats.falsePositives} false alert${stats.falsePositives === 1 ? "" : "s"}</span><span>Across test window</span></div></article><article class="stat-card"><div class="stat-head"><span>Average detection delay</span></div><div class="stat-value">${stats.averageDelay === null ? "—" : `${stats.averageDelay.toFixed(1)} <span class="stat-inline">seconds</span>`}</div><div class="stat-foot"><span>Matched events only</span><span>${stats.truePositives} match${stats.truePositives === 1 ? "" : "es"}</span></div></article></section><section class="panel staged-panel"><div class="panel-heading"><div><h2>Staged behaviors</h2><details class="test-help"><summary>CSV and JSON import help</summary><p>Import replaces the staged list for this exam. CSV files need the headers <code>seat_id,start_time,end_time,description</code>. JSON files should contain an array of objects with those fields. Imported rows remain in page memory for this session.</p></details></div><span class="staged-count">${currentStagedBehaviors().length} staged for this exam</span></div><form id="stage-form" class="stage-form"><label>Seat ID<input name="seat_id" type="text" required pattern="[A-C][1-4]" maxlength="2" placeholder="A1" title="Use a seat ID from A1 to C4"></label><label>Start time<input name="start_time" type="time" step="1" required></label><label>End time<input name="end_time" type="time" step="1" required></label><label class="stage-description">Description<input name="description" type="text" required maxlength="120" placeholder="e.g. phone visible on desk"></label><button type="submit" class="button button-primary">Add behavior</button></form></section><section class="panel test-table-panel"><div class="panel-heading"><div><h2>Comparison</h2><span class="subtle">Matched by seat ID and overlapping time; detection may occur up to 30 seconds after the staged interval.</span></div></div><div class="table-scroll"><table class="test-results-table"><caption class="sr-only">Matched, missed, and false system events compared with staged behaviors</caption><thead><tr><th scope="col">Result</th><th scope="col">Seat</th><th scope="col">Staged behavior</th><th scope="col">System time</th><th scope="col">System event</th><th scope="col">Delay</th></tr></thead><tbody>${testResultRows(stats)}</tbody></table></div><details class="test-method-help"><summary>How are these metrics calculated?</summary><p>Precision is matched alerts divided by all alerts. Recall is matched behaviors divided by all staged behaviors. False alerts per hour use the time span covered by staged behaviors and behavior events. Average delay is measured from staged start to matched event start. These metrics evaluate staged tests only; they are not conclusions about students.</p></details></section>`;
}

function examsPage() {
  return `<section class="page-heading"><div><div class="eyebrow">SCHEDULE</div><h1>Exams</h1><p>Sessions configured for supervisor monitoring.</p></div><button class="button button-primary" id="new-exam">＋ Create exam</button></section><section class="panel exam-panel"><div class="panel-heading"><div><h2>Today's sessions</h2><span class="subtle">Wednesday, December 9, 2026 · ${examSessions.length} sessions</span></div></div>${examSessions.map((exam) => `<article class="exam-item"><span class="exam-symbol ${exam.status === "In progress" ? "" : "muted-symbol"}">${icon("calendar", 19)}</span><div class="exam-description"><strong>${escapeHtml(exam.title)}</strong><span>${escapeHtml(exam.room)} · ${exam.students} students · Supervisor: ${escapeHtml(exam.supervisor)}</span></div><span class="${exam.status === "In progress" ? "exam-live" : "exam-upcoming"}">${exam.status === "In progress" ? "<i></i> " : ""}${escapeHtml(exam.status)}</span><span class="exam-duration">${escapeHtml(exam.start)} – ${escapeHtml(exam.end)}</span></article>`).join("")}</section>`;
}

function settingsUnavailable(title, description) {
  return `<div class="settings-note" role="status"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(description)}</span></div>`;
}

function settingsPage() {
  const security = settingsUnavailable("Privacy &amp; Security", "This demo has no authentication or user database. Password changes, active session controls, session timeout, and permission management are unavailable here. The displayed teacher session is simulated.");
  const about = settingsUnavailable("About Argus AI", "Argus AI Classroom Monitor � Frontend 0.1.0 � Browser demo with sample data. Backend: FastAPI health endpoint. Documentation: /backend-api/docs.");
  return `<section class="page-heading"><div><div class="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Manage dashboard preferences and review application status.</p></div></section>
    <div class="settings-layout">
      <section class="panel settings-panel"><div class="panel-heading"><div><h2>Dashboard preferences</h2><span class="subtle">Saved on this device</span></div></div><form id="dashboard-settings-form" class="dashboard-settings-form"><label for="default-event-filter">Default event filter</label><select id="default-event-filter" name="defaultEventFilter"><option value="All events" ${appSettings.events.defaultFilter === "All events" ? "selected" : ""}>All events</option><option value="Needs review" ${appSettings.events.defaultFilter === "Needs review" ? "selected" : ""}>Needs review</option><option value="High" ${appSettings.events.defaultFilter === "High" ? "selected" : ""}>High priority</option><option value="Medium" ${appSettings.events.defaultFilter === "Medium" ? "selected" : ""}>Medium priority</option><option value="Low" ${appSettings.events.defaultFilter === "Low" ? "selected" : ""}>Low priority</option></select><label class="preference-check"><input name="showCameraHealth" type="checkbox" ${appSettings.camera.showHealth ? "checked" : ""}><span><strong>Show camera health on Cameras page</strong><small>Display sample camera status, frame rate, and delay.</small></span></label><div class="settings-actions"><button type="button" class="button button-secondary" data-reset-dashboard>Reset</button><button type="submit" class="button button-primary">Save changes</button></div></form></section>
      <section class="panel settings-panel settings-system-panel"><div class="panel-heading"><div><h2>System status</h2><span class="subtle">Service availability in this environment</span></div><button class="button button-secondary" id="refresh-settings-status">Refresh</button></div><div class="settings-status-list"><div><span class="settings-status-indicator"></span><span><strong>Backend API</strong><small>FastAPI service</small></span><b id="backend-status">Checking�</b></div><div><span class="settings-status-indicator"></span><span><strong>AI engine</strong><small>Inference service</small></span><b id="ai-status">Checking�</b></div></div></section>
      <section class="panel settings-panel"><div class="panel-heading"><div><h2>Notifications</h2><span class="subtle">In-app review alerts</span></div></div><form id="settings-notifications-form" class="dashboard-settings-form"><label class="preference-check"><input name="enabled" type="checkbox" ${appSettings.notifications.enabled ? "checked" : ""}><span><strong>Enable in-app notifications</strong><small>Show review items in the notifications menu.</small></span></label><label class="preference-check"><input name="incidents" type="checkbox" ${appSettings.notifications.incidents ? "checked" : ""}><span><strong>Incident alerts</strong><small>Include events that need human review.</small></span></label><label class="preference-check"><input name="cameraOffline" type="checkbox" ${appSettings.notifications.cameraOffline ? "checked" : ""}><span><strong>Camera disconnection alerts</strong><small>Show the offline notice in camera health.</small></span></label><div class="settings-email-note">Email notifications are unavailable because no mail service is configured.</div><div class="settings-actions"><button type="button" class="button button-secondary" data-reset-notifications>Reset</button><button type="submit" class="button button-primary">Save changes</button></div></form></section>
      <section class="panel settings-panel"><div class="panel-heading"><div><h2>Privacy &amp; Security</h2><span class="subtle">Account and access controls</span></div></div><div class="settings-note-content">${security}</div></section>
      <section class="panel settings-panel settings-about-panel"><div class="panel-heading"><div><h2>About Argus AI</h2><span class="subtle">Application information</span></div></div><div class="settings-note-content">${about}<a class="settings-doc-link" href="/backend-api/docs" target="_blank" rel="noreferrer">${icon("file", 17)} Open API documentation</a></div></section>
    </div>`;
}

function parseCsvRow(line) {
  const cells = []; let value = "", quoted = false;
  for (let index = 0; index < line.length; index++) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) { value += '"'; index++; }
    else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { cells.push(value.trim()); value = ""; }
    else value += character;
  }
  cells.push(value.trim());
  return cells;
}

function normalizeImportedBehaviors(rows) {
  if (!Array.isArray(rows)) throw new Error("Expected a JSON array or CSV rows.");
  return rows.map((row, index) => {
    const seat_id = String(row.seat_id ?? row.seatId ?? row.seat ?? "").trim().toUpperCase();
    const start_time = String(row.start_time ?? row.startTime ?? row.start ?? "").trim();
    const end_time = String(row.end_time ?? row.endTime ?? row.end ?? "").trim();
    const description = String(row.description ?? row.behavior ?? "").trim();
    if (!/^[A-C][1-4]$/.test(seat_id) || !Number.isFinite(timeToSeconds(start_time)) || !Number.isFinite(timeToSeconds(end_time)) || timeToSeconds(end_time) < timeToSeconds(start_time) || !description) return null;
    return { id: `import-${Date.now()}-${index}`, seat_id, start_time, end_time, description, exam_id: selectedExamId };
  }).filter(Boolean);
}

function importStagedBehaviors(file) {
  if (!file) return;
  file.text().then((content) => {
    let rows;
    if (file.name.toLowerCase().endsWith(".json")) { const parsed = JSON.parse(content); rows = Array.isArray(parsed) ? parsed : (parsed.behaviors || parsed.staged_behaviors || parsed.rows); }
    else {
      const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
      const headers = (lines.shift() || "").split(",").map((header) => header.trim().toLowerCase().replace(/[\s-]+/g, "_"));
      rows = lines.map((line) => Object.fromEntries(parseCsvRow(line).map((cell, index) => [headers[index], cell])));
    }
    const normalized = normalizeImportedBehaviors(rows);
    if (!normalized.length) throw new Error("No valid rows found. Check seat_id, start_time, end_time, and description.");
    stagedBehaviors = [...stagedBehaviors.filter((behavior) => (behavior.exam_id || "exam-1") !== selectedExamId), ...normalized];
    render();
    showToast(`${normalized.length} staged behaviors imported`);
  }).catch((error) => showToast(`Import failed: ${error.message}`));
}

function calibrationSeatIds() {
  return [...new Set([...defaultSeatIds, ...Object.values(cameraZones).flatMap((zone) => zone.seats.map((seat) => seat.seat_id))])].sort();
}

function calibrationPage() {
  const frontIds = new Set(cameraZones.front.seats.map((seat) => seat.seat_id));
  const backIds = new Set(cameraZones.back.seats.map((seat) => seat.seat_id));
  const mismatches = [...new Set([...frontIds, ...backIds])].filter((id) => frontIds.has(id) !== backIds.has(id));
  const cameraPanels = rooms.map((room) => {
    const zone = cameraZones[room.id];
    const boxes = zone.seats.map((seat, index) => {
      const xs = seat.polygon.map(([x]) => x), ys = seat.polygon.map(([, y]) => y);
      const left = Math.min(...xs) / zone.image_width * 100, top = Math.min(...ys) / zone.image_height * 100;
      const width = (Math.max(...xs) - Math.min(...xs)) / zone.image_width * 100, height = (Math.max(...ys) - Math.min(...ys)) / zone.image_height * 100;
      return `<div class="calibration-zone" data-zone-index="${index}" style="left:${left}%;top:${top}%;width:${width}%;height:${height}%"><span>${escapeHtml(seat.seat_id)}</span><button type="button" data-delete-zone="${index}" aria-label="Delete ${escapeHtml(seat.seat_id)} desk box">×</button></div>`;
    }).join("");
    const seatRows = zone.seats.map((seat, index) => `<li><label for="zone-seat-${room.id}-${index}">Desk ${index + 1} seat ID</label><select id="zone-seat-${room.id}-${index}" data-camera-zone="${room.id}" data-seat-zone="${index}">${calibrationSeatIds().map((id) => `<option ${id === seat.seat_id ? "selected" : ""}>${escapeHtml(id)}</option>`).join("")}</select><button type="button" class="button button-secondary" data-delete-zone="${index}" aria-label="Delete ${escapeHtml(seat.seat_id)} desk">Delete</button></li>`).join("");
    return `<section class="panel calibration-camera"><header><div><h2>${room.name}</h2><p>${room.hint} · ${zone.image_width} × ${zone.image_height} frame</p></div><button type="button" class="button button-secondary" data-save-zones="${room.id}">Save ${room.name}</button></header><div class="calibration-snapshot" data-calibration-canvas="${room.id}" role="application" aria-label="${room.name} calibration snapshot. Drag to draw a desk box or drag a box to move it."><div class="snapshot-art ${room.id}"><span class="snapshot-board"></span><span class="snapshot-desk"></span><span class="snapshot-desks"></span></div>${boxes}<span class="draw-preview" aria-hidden="true"></span></div><p class="calibration-help">Drag on the snapshot to mark a desk. Drag a box to move it. Assign each seat ID in the list.</p><ul class="calibration-seat-list">${seatRows || "<li>No desk boxes yet</li>"}</ul><pre class="zone-json" aria-label="Zone JSON preview">${escapeHtml(JSON.stringify(zone, null, 2))}</pre></section>`;
  }).join("");
  return `<section class="page-heading"><div><div class="eyebrow">CAMERA SETUP</div><h1>Calibration</h1><p>Draw one box around each desk. Coordinates are saved relative to the original 1920 × 1080 camera frame.</p></div><button type="button" id="save-all-zones" class="button button-primary">Save both cameras</button></section>${mismatches.length ? `<p class="calibration-warning" role="status">Seat IDs missing from one camera: ${mismatches.map(escapeHtml).join(", ")}. Check both lists before saving.</p>` : `<p class="calibration-ok" role="status">Both cameras have matching seat IDs.</p>`}<div class="calibration-grid">${cameraPanels}</div>`;
}

async function loadCameraZones() {
  await Promise.all(rooms.map(async ({ id }) => {
    try { cameraZones[id] = await API.get(`/api/cameras/${id}/zones`); }
    catch (error) { showToast(`Could not load ${id} camera zones: ${error.message}`); }
    calibrationLoaded[id] = true;
  }));
}

async function saveCameraZones(cameraId) {
  try { cameraZones[cameraId] = await API.patch(`/api/cameras/${cameraId}/zones`, cameraZones[cameraId]); render(); showToast(`${cameraId === "front" ? "Front" : "Back"} camera zones saved`); }
  catch (error) { showToast(`Could not save camera zones: ${error.message}`); }
}

function bindCalibrationEvents() {
  document.querySelectorAll("[data-seat-zone]").forEach((select) => select.addEventListener("change", () => { cameraZones[select.dataset.cameraZone].seats[Number(select.dataset.seatZone)].seat_id = select.value; render(); }));
  document.querySelectorAll("[data-delete-zone]").forEach((button) => button.addEventListener("click", () => { const canvas = button.closest(".calibration-camera").querySelector("[data-calibration-canvas]"); cameraZones[canvas.dataset.calibrationCanvas].seats.splice(Number(button.dataset.deleteZone), 1); render(); }));
  document.querySelectorAll("[data-save-zones]").forEach((button) => button.addEventListener("click", () => saveCameraZones(button.dataset.saveZones)));
  document.querySelector("#save-all-zones")?.addEventListener("click", async () => { for (const room of rooms) await saveCameraZones(room.id); });
  document.querySelectorAll("[data-calibration-canvas]").forEach((canvas) => {
    const cameraId = canvas.dataset.calibrationCanvas;
    canvas.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;
      event.preventDefault(); canvas.setPointerCapture(event.pointerId);
      const rect = canvas.getBoundingClientRect(), zoneEl = event.target.closest(".calibration-zone");
      const point = { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
      calibrationDraft = { cameraId, start: point, current: point, zoneIndex: zoneEl ? Number(zoneEl.dataset.zoneIndex) : null, original: null };
      if (calibrationDraft.zoneIndex !== null) calibrationDraft.original = structuredClone(cameraZones[cameraId].seats[calibrationDraft.zoneIndex].polygon);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!calibrationDraft || calibrationDraft.cameraId !== cameraId) return;
      const rect = canvas.getBoundingClientRect();
      calibrationDraft.current = { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
      if (calibrationDraft.zoneIndex !== null) {
        const zone = cameraZones[cameraId].seats[calibrationDraft.zoneIndex], dx = Math.round((calibrationDraft.current.x - calibrationDraft.start.x) * cameraZones[cameraId].image_width), dy = Math.round((calibrationDraft.current.y - calibrationDraft.start.y) * cameraZones[cameraId].image_height);
        zone.polygon = calibrationDraft.original.map(([x, y]) => [Math.max(0, Math.min(cameraZones[cameraId].image_width, x + dx)), Math.max(0, Math.min(cameraZones[cameraId].image_height, y + dy))]);
        const box = canvas.querySelector(`[data-zone-index="${calibrationDraft.zoneIndex}"]`), xs = zone.polygon.map(([x]) => x), ys = zone.polygon.map(([, y]) => y);
        box.style.left = `${Math.min(...xs) / cameraZones[cameraId].image_width * 100}%`; box.style.top = `${Math.min(...ys) / cameraZones[cameraId].image_height * 100}%`;
      } else {
        const preview = canvas.querySelector(".draw-preview"), left = Math.min(calibrationDraft.start.x, calibrationDraft.current.x), top = Math.min(calibrationDraft.start.y, calibrationDraft.current.y);
        Object.assign(preview.style, { display: "block", left: `${left * 100}%`, top: `${top * 100}%`, width: `${Math.abs(calibrationDraft.current.x - calibrationDraft.start.x) * 100}%`, height: `${Math.abs(calibrationDraft.current.y - calibrationDraft.start.y) * 100}%` });
      }
    });
    canvas.addEventListener("pointerup", () => {
      if (!calibrationDraft || calibrationDraft.cameraId !== cameraId) return;
      if (calibrationDraft.zoneIndex === null && Math.abs(calibrationDraft.current.x - calibrationDraft.start.x) > .015 && Math.abs(calibrationDraft.current.y - calibrationDraft.start.y) > .015) {
        const zone = cameraZones[cameraId], x1 = Math.round(Math.min(calibrationDraft.start.x, calibrationDraft.current.x) * zone.image_width), x2 = Math.round(Math.max(calibrationDraft.start.x, calibrationDraft.current.x) * zone.image_width), y1 = Math.round(Math.min(calibrationDraft.start.y, calibrationDraft.current.y) * zone.image_height), y2 = Math.round(Math.max(calibrationDraft.start.y, calibrationDraft.current.y) * zone.image_height);
        zone.seats.push({ seat_id: defaultSeatIds.find((id) => !zone.seats.some((seat) => seat.seat_id === id)) || `D${zone.seats.length + 1}`, polygon: [[x1,y1],[x2,y1],[x2,y2],[x1,y2]] });
      }
      calibrationDraft = null; render();
    });
  });
}

function pageContent() {
  if (activePage === "Test results") return testResultsPage();
  if (activePage === "Calibration") return calibrationPage();
  if (activePage === "Cameras") return `<section class="page-heading"><div><div class="eyebrow">MONITORING</div><h1>Camera feeds</h1><p>Live classroom coverage across active exam rooms.</p></div><button class="button button-secondary" id="refresh-cameras">${icon("camera", 16)} Refresh feeds</button></section><section class="camera-grid camera-grid-page">${rooms.map(cameraCard).join("")}</section>${appSettings.camera.showHealth ? cameraHealthStrip() : ""}`;
  if (activePage === "Events") return `<section class="page-heading"><div><div class="eyebrow">ACTIVITY LOG</div><h1>Events</h1><p>Review system flagged activity with supporting context.</p></div><span class="review-count">${currentExamEvents().filter(e => e.status === "Needs review").length} need review</span></section><section class="panel event-panel full-events"><div class="panel-heading"><div><h2>Events for ${escapeHtml(currentExamSession()?.title || "selected exam")}</h2><span class="subtle">Automated prompts for human review · switch sessions from the header</span></div><div class="event-tools"><label class="search-box">${icon("search", 15)}<input id="event-search" type="search" placeholder="Search events" value="${query}"></label><select id="event-filter" aria-label="Filter events"><option ${activeFilter === "All events" ? "selected" : ""}>All events</option><option ${activeFilter === "Needs review" ? "selected" : ""}>Needs review</option><option ${activeFilter === "High" ? "selected" : ""}>High</option><option ${activeFilter === "Medium" ? "selected" : ""}>Medium</option><option ${activeFilter === "Low" ? "selected" : ""}>Low</option></select></div></div><div class="event-list">${eventRows()}</div></section>`;
  if (activePage === "Exams") return examsPage();
  if (activePage === "Settings") return settingsPage();
  const activeExam = currentExamSession();
  const reviewCount = currentExamEvents().filter((event) => event.status === "Needs review").length;
  return `<section class="welcome-row overview-welcome"><div><div class="eyebrow">EXAM OVERVIEW <span class="eyebrow-live"><i></i> SESSION ACTIVE</span></div><h1>${escapeHtml(activeExam?.title || "Exam overview")}</h1><p>${escapeHtml(activeExam?.room || "Selected room")} · Alerts are prompts for human review, never conclusions.</p></div><button class="button button-primary" id="view-events">${icon("alert", 16)} Review alerts <span class="button-count">${reviewCount}</span></button></section>
  <section class="panel movement-review-panel"><div class="panel-heading movement-panel-heading"><div><h2>Movement alerts</h2><span class="subtle">Review recommended · human decision required</span></div><button class="text-button" data-page="Events">All alerts ${icon("chevron", 15)}</button></div><div class="movement-panel-body"><section class="movement-block" aria-labelledby="movement-cues-title"><div class="movement-section-heading"><h3 id="movement-cues-title">Common cues</h3><span>Examples only</span></div><div class="movement-example-list" aria-label="Examples of possible review cues"><span><i>${icon("eye", 17)}</i><b>Head turns</b></span><span><i>${icon("hand", 17)}</i><b>Nearby desk reach</b></span><span><i>${icon("phone", 17)}</i><b>Phone-like object</b></span><span><i>${icon("file", 17)}</i><b>Paper movement</b></span></div></section><section class="movement-block movement-alert-block" aria-labelledby="movement-alerts-title"><div class="movement-section-heading"><h3 id="movement-alerts-title">Latest alerts</h3><span class="alert-count">${currentExamEvents().filter((event) => event.status === "Needs review").length} need review</span></div><div class="event-list compact-event-list">${eventRows(4, false, false)}</div></section><p class="movement-footnote">${icon("shield", 15)} Alerts can have innocent explanations. Review evidence in context.</p></div></section>
  ${coverageMap()}`;
}

function applyTheme() {
  document.documentElement.dataset.theme = themeMode;
  document.documentElement.dataset.fontSize = appSettings.appearance.fontSize;
  document.documentElement.style.colorScheme = themeMode;
}

function themeToggleMarkup(auth = false) {
  const nextTheme = themeMode === "dark" ? "light" : "dark";
  return `<button type="button" class="theme-toggle ${auth ? "auth-theme-toggle" : ""}" id="theme-toggle" aria-label="Switch to ${nextTheme} theme" title="Switch to ${nextTheme} theme">${icon(themeMode === "dark" ? "sun" : "moon", 16)}<span>${themeMode === "dark" ? "Light" : "Dark"}</span></button>`;
}

function toggleTheme() {
  themeMode = themeMode === "dark" ? "light" : "dark";
  appSettings.appearance.theme = themeMode;
  persistAppSettings();
  try { localStorage.setItem("argusai-theme", themeMode); } catch { /* Legacy compatibility only. */ }
  applyTheme();
  render();
}

window.matchMedia?.("(prefers-color-scheme: light)")?.addEventListener?.("change", (event) => {
  if (appSettings.appearance.theme !== "system") return;
  themeMode = event.matches ? "light" : "dark";
  applyTheme();
  render();
});

function teacherInitials() {
  return (teacherSession?.name || "Teacher").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

function authPage() {
  const signingUp = authMode === "signup";
  return `<main class="auth-shell"><section class="auth-story"><a class="brand auth-brand" href="#" aria-label="Classroom AI Monitor"><span class="brand-mark"><span></span><span></span><span></span></span><span>classroom<span class="brand-ai">ai</span><small>MONITOR</small></span></a><div class="auth-story-copy"><span class="auth-overline">TEACHER WORKSPACE</span><h1>Stay in control.<br><span>Review with context.</span></h1><p>Classroom cameras, exam alerts, and teacher-led reviews in one place.</p><div class="auth-feature-list"><div><span>${icon("camera", 17)}</span><div><strong>Two camera views</strong><small>Front for posture. Back for desk activity.</small></div></div><div><span>${icon("alert", 17)}</span><div><strong>Review system alerts</strong><small>Check moments with full context.</small></div></div><div><span>${icon("shield", 17)}</span><div><strong>Teacher-led decisions</strong><small>Alerts never decide misconduct.</small></div></div></div></div><div class="auth-story-footer"><span class="auth-online-dot"></span> Classroom AI Monitor</div></section><section class="auth-panel">${themeToggleMarkup(true)}<div class="auth-form-wrap"><div class="auth-mobile-brand"><span class="brand-mark"><span></span><span></span><span></span></span><strong>classroom<span class="brand-ai">ai</span></strong></div><span class="auth-overline">TEACHER PORTAL</span><h2>${signingUp ? "Create your account" : "Welcome back"}</h2><p class="auth-intro">${signingUp ? "Create a teacher profile to get started." : "Sign in to your supervisor dashboard."}</p><div class="auth-tabs" role="tablist" aria-label="Account access"><button type="button" role="tab" aria-selected="${!signingUp}" class="${!signingUp ? "active" : ""}" data-auth-mode="login">${icon("user", 15)} Sign in</button><button type="button" role="tab" aria-selected="${signingUp}" class="${signingUp ? "active" : ""}" data-auth-mode="signup">${icon("users", 15)} Sign up</button></div>${authNotice ? `<p class="auth-notice" role="status" aria-live="polite">${icon("check", 16)} ${escapeHtml(authNotice)}</p>` : ""}<form id="auth-form" class="auth-form">${signingUp ? `<label>Teacher name<input name="name" type="text" autocomplete="name" required maxlength="70" placeholder="Your name"></label>` : ""}<label>Email<input name="email" type="email" autocomplete="username" required placeholder="you@school.edu" value="${signingUp ? "" : escapeHtml(authPrefillEmail)}"></label><label>Password<input name="password" type="password" autocomplete="${signingUp ? "new-password" : "current-password"}" required minlength="8" placeholder="${signingUp ? "At least 8 characters" : "Your password"}"></label>${signingUp ? `<label>Confirm password<input name="confirm_password" type="password" autocomplete="new-password" required minlength="8" placeholder="Confirm password"></label>` : ""}<button class="auth-submit" type="submit">${signingUp ? "Create account" : "Sign in"}${icon("chevron", 17)}</button></form><div class="auth-demo-note"><strong>Demo access</strong><span>Sign-in is simulated. No password is saved or sent.</span></div><button type="button" id="demo-access" class="auth-demo-button">${icon("user", 16)} Continue as demo teacher</button></div><footer class="auth-footer">Teacher access <span>·</span> Human-led review</footer></section></main>`;
}

function bindAuthEvents() {
  document.querySelector("#theme-toggle")?.addEventListener("click", toggleTheme);
  document.querySelectorAll("[data-auth-mode]").forEach((button) => button.addEventListener("click", () => { authMode = button.dataset.authMode; authNotice = ""; render(); }));
  document.querySelector("#demo-access")?.addEventListener("click", () => {
    teacherSession = { name: "Demo Teacher", email: "teacher@demo.local", title: "Exam Supervisor", department: "", institution: selectedWorkspace, phone: "", timeZone: localTimeZone(), role: "Teacher", demo: true, ...teacherAccount };
    render();
    showToast("Demo teacher session started");
  });
  document.querySelector("#auth-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget), email = String(form.get("email")).trim();
    if (authMode === "signup") {
      if (form.get("password") !== form.get("confirm_password")) { showToast("Passwords do not match"); return; }
      teacherAccount = { name: String(form.get("name")).trim(), email, title: "Exam Supervisor", department: "", institution: selectedWorkspace, phone: "", timeZone: localTimeZone() };
      authPrefillEmail = email;
      authNotice = "Account created. Sign in to continue.";
      authMode = "login";
      render();
      showToast("Account created · please sign in");
      return;
    }
    const sameAccount = teacherAccount?.email.toLowerCase() === email.toLowerCase();
    const name = sameAccount ? teacherAccount.name : (email.split("@")[0] || "Teacher");
    teacherSession = { name, email, title: "Exam Supervisor", department: "", institution: selectedWorkspace, phone: "", timeZone: localTimeZone(), role: "Teacher", demo: true, ...(sameAccount ? teacherAccount : {}) };
    authNotice = "";
    render();
    showToast("Teacher demo session started");
  });
}
function render() {
  applyTheme();
  if (!teacherSession) {
    document.querySelector("#app").innerHTML = authPage();
    bindAuthEvents();
    return;
  }
  document.querySelector("#app").innerHTML = `<div class="app-shell"><aside class="sidebar"><a class="brand" href="#" id="brand-home" aria-label="ArgusAI home"><span class="brand-mark"><span></span><span></span><span></span></span><span>argus<span class="brand-ai">ai</span><small>EXAM OVERSIGHT</small></span></a><div class="workspace-label">WORKSPACE</div><button class="workspace-switch" id="workspace-switch" aria-haspopup="dialog"><span class="workspace-avatar">${escapeHtml(selectedWorkspace.slice(0, 1))}</span><span><strong>${escapeHtml(selectedWorkspace)}</strong><small>Supervisor workspace</small></span>${icon("down", 15)}</button><div class="nav-label">MONITOR</div><nav class="side-nav" aria-label="Main navigation">${[["Overview", "grid"], ["Cameras", "camera"], ["Calibration", "settings"], ["Events", "alert"], ["Exams", "calendar"], ["Test results", "check"]].map(([name, glyph]) => `<button class="nav-item ${activePage === name ? "active" : ""}" data-page="${name}">${icon(glyph, 17)}<span>${name}</span>${name === "Events" ? `<b class="nav-count">${currentExamEvents().filter(e => e.status === "Needs review").length}</b>` : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><div class="system-status"><span class="system-pulse"></span><div><strong>System operational</strong><small>All services responding</small></div><button class="status-refresh" id="refresh-status" aria-label="Refresh service status">↻</button></div><button type="button" id="settings-button" class="nav-item ${activePage === "Settings" ? "active" : ""}" data-page="Settings" aria-label="Open Settings" aria-current="${activePage === "Settings" ? "page" : "false"}">${icon("settings", 17)}<span>Settings</span></button><div class="profile"><div class="profile-avatar">${teacherInitials()}</div><div><strong>${escapeHtml(teacherSession.name)}</strong><small>Teacher · demo session</small></div><button id="profile-menu" aria-label="Profile menu" aria-haspopup="dialog">${icon("more", 17)}</button></div></div></aside><main class="main-area"><header class="topbar"><div class="breadcrumb">Workspace ${icon("chevron", 14)} <strong>${activePage}</strong></div><div class="topbar-actions"><label class="active-exam-picker"><span>Exam</span><select id="active-exam-select" aria-label="Choose active exam">${examSessions.map((exam) => `<option value="${escapeHtml(exam.id)}" ${exam.id === selectedExamId ? "selected" : ""}>${escapeHtml(exam.title)} · ${escapeHtml(exam.room)}</option>`).join("")}</select></label><span class="demo-data-badge">Demo data</span><label class="test-mode-control" title="Use local files in the camera tiles"><input id="test-mode-toggle" type="checkbox" ${testMode ? "checked" : ""}><span class="test-mode-indicator" aria-hidden="true"></span><span>Test mode</span></label><span class="topbar-date">Wednesday, Dec 9</span><span class="topbar-divider"></span>${themeToggleMarkup()}<button class="icon-button notification-button" id="notification-button" aria-label="Notifications" aria-haspopup="dialog">${icon("alert", 17)}<i></i></button><button type="button" class="top-avatar top-profile-button" id="top-profile-menu" aria-label="Open teacher profile and sign out" aria-haspopup="dialog" title="Teacher profile">${teacherInitials()}</button></div></header><div class="content-area">${pageContent()}</div><footer class="app-footer"><span><span class="footer-mark">◉</span> ArgusAI <span class="footer-separator">·</span> Human-led exam oversight</span><span>Demo dashboard <span class="footer-separator">·</span> v0.1</span></footer></main></div><div id="modal-root"></div><div id="popover-root"></div><div id="toast" role="status" aria-live="polite"></div>`;
  bindEvents();
  if (activePage === "Calibration") bindCalibrationEvents();
}

function showToast(message) {
  const toast = document.querySelector("#toast"); if (!toast) return;
  toast.textContent = message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function evidenceViewMarkup(eventItem, cameraId, quality) {
  const cameraName = cameraId === "front" ? "Front camera" : "Back camera";
  return `<button type="button" class="evidence-view-button" data-enlarge-view="${cameraId}" data-quality="${quality}" aria-label="Enlarge ${cameraName} evidence, ${quality}"><span class="evidence-image ${eventItem.priority} ${cameraId}-evidence ${quality === "Poor view" ? "poor-view" : "clear-view"}"><span class="evidence-room"><span class="ev-window"></span><span class="ev-board"></span><span class="ev-table"></span><span class="ev-person"></span><span class="detection-box"></span></span><span class="view-camera-label">${cameraName}</span><span class="view-quality ${quality === "Poor view" ? "poor" : "clear"}">${quality}</span><span class="evidence-tag">SAMPLE CLIP · <span data-evidence-time>00:00</span></span><span class="evidence-play">${icon("play", 17)}</span></span></button>`;
}

function evidenceLightbox(eventItem, cameraId, quality) {
  const cameraName = cameraId === "front" ? "Front camera" : "Back camera";
  const root = document.querySelector("#modal-root"), opener = document.activeElement;
  root.insertAdjacentHTML("beforeend", `<div class="evidence-lightbox" role="dialog" aria-modal="true" aria-label="Enlarged ${cameraName} evidence"><div class="lightbox-toolbar"><span>${cameraName} <span class="view-quality ${quality === "Poor view" ? "poor" : "clear"}">${quality}</span></span><button type="button" class="modal-close" data-close-lightbox aria-label="Close enlarged evidence">${icon("close", 18)}</button></div><div class="evidence-image ${eventItem.priority} ${cameraId}-evidence ${quality === "Poor view" ? "poor-view" : "clear-view"}"><span class="evidence-room"><span class="ev-window"></span><span class="ev-board"></span><span class="ev-table"></span><span class="ev-person"></span><span class="detection-box"></span></span><span class="evidence-tag">SAMPLE CLIP · <span data-evidence-time>00:00</span></span></div></div>`);
  const lightbox = root.querySelector(".evidence-lightbox");
  const close = () => { lightbox.remove(); opener?.focus?.(); };
  const currentSeconds = Number(document.querySelector("#clip-scrubber")?.value || 0);
  lightbox.querySelector("[data-evidence-time]").textContent = `00:${String(currentSeconds).padStart(2, "0")}`;
  lightbox.querySelector("[data-close-lightbox]").addEventListener("click", close);
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) close(); });
  lightbox.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  lightbox.querySelector("[data-close-lightbox]").focus();
}

function openEvent(id) {
  const e = events.find((item) => item.id === id); if (!e) return;
  const bothPoor = e.type === "Camera signal lost";
  const frontQuality = bothPoor ? "Poor view" : e.room.includes("Front camera") ? "Clear view" : "Poor view";
  const backQuality = bothPoor ? "Poor view" : e.room.includes("Back camera") ? "Clear view" : "Poor view";
  document.querySelector("#modal-root").innerHTML = `<div class="modal-backdrop" data-close-modal><section class="review-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><span class="modal-kicker">EVENT REVIEW · ${e.id}</span><h2 id="modal-title">${e.type}</h2></div><button class="modal-close" data-close-modal aria-label="Close">${icon("close", 18)}</button></header><div class="evidence-pair">${evidenceViewMarkup(e, "front", frontQuality)}${evidenceViewMarkup(e, "back", backQuality)}</div><div class="evidence-scrubber"><div class="scrubber-heading"><label for="clip-scrubber">Shared clip position</label><output id="clip-time" for="clip-scrubber">00:00 / 00:12</output></div><input id="clip-scrubber" type="range" min="0" max="12" step="1" value="0" aria-label="Shared position in both camera clips"></div><p class="evidence-caption">Both views are aligned to the same sample moment. Two camera views are not always two independent confirmations; they may share blind spots or occlusion.</p><div class="review-facts"><div><span>Location</span><strong>${e.room}</strong></div><div><span>Detected</span><strong>Today at ${e.time}</strong></div><div><span>Priority</span><strong><i class="fact-dot ${e.priority}"></i>${e.priority[0].toUpperCase() + e.priority.slice(1)}</strong></div></div><div class="review-explanation"><strong>System note</strong><p>${e.detail}</p><small>Automated detection can be inaccurate. Consider camera angle, permitted materials, and surrounding context.</small></div><footer><button class="button button-secondary" data-review="dismissed" data-id="${e.id}">Dismiss alert</button><button class="button button-primary" data-review="reviewed" data-id="${e.id}">${icon("check", 16)} Mark reviewed</button></footer></section></div>`;
  document.querySelector(".review-modal").focus?.();
  document.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", (event) => { if (event.target === el || el.classList.contains("modal-close")) document.querySelector("#modal-root").innerHTML = ""; }));
  document.querySelectorAll("[data-enlarge-view]").forEach((button) => button.addEventListener("click", () => evidenceLightbox(e, button.dataset.enlargeView, button.dataset.quality)));
  document.querySelector("#clip-scrubber").addEventListener("input", (event) => {
    const seconds = Number(event.target.value), display = `00:${String(seconds).padStart(2, "0")}`;
    document.querySelectorAll("[data-evidence-time]").forEach((time) => { time.textContent = display; });
    document.querySelector("#clip-time").textContent = `${display} / 00:12`;
  });
  document.querySelectorAll("[data-review]").forEach((button) => button.addEventListener("click", async () => {
    const item = events.find((event) => event.id === button.dataset.id);
    if (!item) return;
    try {
      await API.patch(`/api/events/${item.id}`, { review_status: button.dataset.review, note: item.note || "" });
      item.status = button.dataset.review === "reviewed" ? "Reviewed" : "Dismissed";
      document.querySelector("#modal-root").innerHTML = "";
      render();
      showToast(button.dataset.review === "reviewed" ? "Event marked as reviewed" : "Alert dismissed");
    } catch {
      showToast("Could not save the review. Check the backend connection.");
    }
  }));
}

function setTestMode(enabled) {
  testMode = enabled;
  if (!testMode) {
    Object.values(testVideoURLs).forEach((video) => { if (video?.url) URL.revokeObjectURL(video.url); });
    testVideoURLs = { front: null, back: null };
  }
  render();
  showToast(testMode ? "Test mode enabled · choose local camera clips" : "Test mode disabled · local clips cleared");
}

function closePopover() {
  const root = document.querySelector("#popover-root");
  if (root) root.innerHTML = "";
}

function showPopover(anchor, title, content, width = 290, key = "") {
  const root = document.querySelector("#popover-root");
  const rect = anchor.getBoundingClientRect();
  const left = Math.max(10, Math.min(window.innerWidth - width - 10, rect.right - width));
  const top = Math.max(10, Math.min(window.innerHeight - 240, rect.bottom + 8));
  root.innerHTML = `<div class="popover-backdrop" data-close-popover><section class="quick-popover" data-popover="${escapeHtml(key)}" role="dialog" aria-label="${escapeHtml(title)}" style="left:${left}px;top:${top}px;width:min(${width}px,calc(100vw - 20px))"><header><strong>${escapeHtml(title)}</strong><button type="button" class="popover-close" data-close-popover aria-label="Close ${escapeHtml(title)}">${icon("close", 15)}</button></header>${content}</section></div>`;
  root.querySelector(".popover-backdrop").addEventListener("click", (event) => { if (event.target.closest("[data-close-popover]")) closePopover(); });
  root.querySelector(".quick-popover").addEventListener("click", (event) => { if (event.target.closest("[data-close-popover]")) closePopover(); else event.stopPropagation(); });
  root.querySelector(".popover-close").focus();
  return root;
}

function openWorkspaceMenu(anchor) {
  if (document.querySelector('#popover-root [data-popover="workspace"]')) { closePopover(); return; }
  closePopover();
  const choices = ["Northfield University", "Classroom AI Demo"];
  const root = showPopover(anchor, "Choose workspace", `<div class="popover-options">${choices.map((workspace) => `<button type="button" class="workspace-option ${selectedWorkspace === workspace ? "selected" : ""}" data-workspace="${escapeHtml(workspace)}"><span class="workspace-option-mark">${escapeHtml(workspace.slice(0, 1))}</span><span><strong>${escapeHtml(workspace)}</strong><small>${selectedWorkspace === workspace ? "Current workspace" : "Demo workspace"}</small></span>${selectedWorkspace === workspace ? "✓" : ""}</button>`).join("")}</div><p class="popover-note">Workspace switching changes the demo workspace label. Exam data is sample data.</p>`, 290, "workspace");
  root.querySelectorAll("[data-workspace]").forEach((button) => button.addEventListener("click", () => { selectedWorkspace = button.dataset.workspace; closePopover(); render(); showToast(`Workspace set to ${selectedWorkspace}`); }));
}

function openTeacherProfile() {
  const root = document.querySelector("#modal-root");
  const reviewedCount = events.filter((event) => event.status === "Reviewed").length;
  const pendingCount = events.filter((event) => event.status === "Needs review").length;
  root.innerHTML = `<div class="modal-backdrop" data-profile-close><section class="review-modal teacher-profile-modal" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="teacher-profile-title"><header><div><span class="modal-kicker">TEACHER ACCOUNT</span><h2 id="teacher-profile-title">Your profile</h2></div><button type="button" class="modal-close" data-profile-close aria-label="Close profile">${icon("close", 18)}</button></header><div class="teacher-profile-card"><span class="teacher-profile-avatar">${teacherInitials()}</span><div><strong>${escapeHtml(teacherSession.name)}</strong><span>${escapeHtml(teacherSession.email)}</span><small>${escapeHtml(teacherSession.title || "Exam Supervisor")} · ${escapeHtml(teacherSession.institution || selectedWorkspace)}</small></div></div><div class="profile-metrics" aria-label="Supervisor activity"><div><strong>${examSessions.length}</strong><span>Exam sessions</span></div><div><strong>${reviewedCount}</strong><span>Events reviewed</span></div><div><strong>${pendingCount}</strong><span>Pending review</span></div></div><form id="teacher-profile-form" class="teacher-profile-form"><div class="profile-form-grid"><label for="profile-name">Display name<input id="profile-name" name="name" autocomplete="name" required maxlength="70" value="${escapeHtml(teacherSession.name)}"></label><label for="profile-email">Email<input id="profile-email" name="email" type="email" autocomplete="email" required value="${escapeHtml(teacherSession.email)}"></label><label for="profile-title">Job title<input id="profile-title" name="title" autocomplete="organization-title" maxlength="70" value="${escapeHtml(teacherSession.title || "Exam Supervisor")}"></label><label for="profile-department">Department<input id="profile-department" name="department" maxlength="80" value="${escapeHtml(teacherSession.department || "")}" placeholder="e.g. Assessment Services"></label><label for="profile-institution">Institution or organization<input id="profile-institution" name="institution" autocomplete="organization" maxlength="100" value="${escapeHtml(teacherSession.institution || selectedWorkspace)}"></label><label for="profile-phone">Work phone<input id="profile-phone" name="phone" type="tel" autocomplete="tel" maxlength="32" value="${escapeHtml(teacherSession.phone || "")}" placeholder="Optional"></label><label for="profile-timezone">Time zone<input id="profile-timezone" name="timeZone" maxlength="80" value="${escapeHtml(teacherSession.timeZone || localTimeZone())}"></label></div><p>Profile updates are held in this browser session.</p><footer><button type="button" class="button button-secondary" data-profile-close>Cancel</button><button type="submit" class="button button-primary">Save profile</button></footer></form></section></div>`;
  const dialog = root.querySelector(".teacher-profile-modal");
  dialog.focus();
  dialog.addEventListener("keydown", (event) => { if (event.key === "Escape") root.innerHTML = ""; });
  root.querySelectorAll("[data-profile-close]").forEach((element) => element.addEventListener("click", (event) => { if (event.target === element || element.tagName === "BUTTON") root.innerHTML = ""; }));
  root.querySelector("#teacher-profile-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const updatedProfile = { name: String(form.get("name")).trim(), email: String(form.get("email")).trim(), title: String(form.get("title")).trim(), department: String(form.get("department")).trim(), institution: String(form.get("institution")).trim(), phone: String(form.get("phone")).trim(), timeZone: String(form.get("timeZone")).trim() };
    teacherSession = { ...teacherSession, ...updatedProfile };
    teacherAccount = { ...teacherAccount, ...updatedProfile };
    root.innerHTML = "";
    render();
    showToast("Teacher profile updated");
  });
}

function openProfileMenu(anchor) {
  if (document.querySelector('#popover-root [data-popover="profile"]')) { closePopover(); return; }
  closePopover();
  const root = showPopover(anchor, "Teacher profile", `<div class="profile-popover"><div class="profile-avatar">${teacherInitials()}</div><div><strong>${escapeHtml(teacherSession.name)}</strong><span>${escapeHtml(teacherSession.email)}</span><small>${escapeHtml(teacherSession.title || "Exam Supervisor")} · ${escapeHtml(teacherSession.institution || selectedWorkspace)}</small></div></div><button type="button" class="popover-action" data-profile-view><span>${icon("user", 15)} View profile</span>${icon("chevron", 14)}</button><button type="button" class="popover-action signout-action" data-sign-out><span>${icon("signout", 15)} Sign out</span></button>`, 300, "profile");
  root.querySelector("[data-profile-view]").addEventListener("click", () => { closePopover(); openTeacherProfile(); });
  root.querySelector("[data-sign-out]").addEventListener("click", () => { closePopover(); teacherSession = null; authMode = "login"; authNotice = ""; render(); });
}
function openNotifications(anchor) {
  if (document.querySelector('#popover-root [data-popover="notifications"]')) { closePopover(); return; }
  closePopover();
  const pending = appSettings.notifications.enabled && appSettings.notifications.incidents ? events.filter((event) => event.status === "Needs review") : [];
  const content = !appSettings.notifications.enabled ? `<p class="popover-note">In-app notifications are disabled in Settings.</p>` : pending.length ? `<div class="notification-list">${pending.map((event) => `<button type="button" class="notification-item" data-notification-event="${event.id}"><span class="event-marker ${event.priority}"></span><span><strong>${escapeHtml(event.type)}</strong><small>${escapeHtml(event.room)} · ${escapeHtml(event.ago)}</small></span>${icon("chevron", 14)}</button>`).join("")}</div><button type="button" class="popover-action" data-notification-all>View all events ${icon("chevron", 14)}</button>` : `<p class="popover-note">No events need review right now.</p>`;
  const root = showPopover(anchor, "Notifications", content, 290, "notifications");
  root.querySelectorAll("[data-notification-event]").forEach((button) => button.addEventListener("click", () => { const id = button.dataset.notificationEvent; closePopover(); openEvent(id); }));
  root.querySelector("[data-notification-all]")?.addEventListener("click", () => { closePopover(); activePage = "Events"; activeFilter = "Needs review"; render(); });
}

function openCameraPreview(cameraId) {
  const room = rooms.find((camera) => camera.id === cameraId);
  if (!room) return;
  const health = cameraHealth[cameraId], video = testMode ? testVideoURLs[cameraId] : null;
  const body = video ? `<video class="camera-detail-video" src="${video.url}" controls autoplay muted playsinline aria-label="Local test video for ${room.name}"></video>` : !health.online && !testMode ? `<div class="camera-detail-offline"><strong>Feed unavailable</strong><span>No live frames are being received from this camera.</span></div>` : `<div class="camera-detail-sample"><div class="camera-scene"><div class="scene-wall"></div><div class="scene-window"></div><div class="scene-board"></div><div class="scene-desk desk-one"></div><div class="scene-desk desk-two"></div><div class="scene-desk desk-three"></div><div class="student student-one"></div><div class="student student-two"></div><div class="student student-three"></div></div><span>Illustrative preview · sample data</span></div>`;
  const root = document.querySelector("#modal-root");
  root.innerHTML = `<div class="modal-backdrop" data-camera-close><section class="review-modal camera-detail-modal" role="dialog" aria-modal="true" aria-labelledby="camera-detail-title"><header><div><span class="modal-kicker">CAMERA PREVIEW</span><h2 id="camera-detail-title">${room.name}</h2></div><button type="button" class="modal-close" data-camera-close aria-label="Close camera preview">${icon("close", 18)}</button></header><div class="camera-detail-screen">${body}</div><div class="camera-detail-meta"><span class="health-status ${health.online ? "online" : "offline"}"><i aria-hidden="true">${health.online ? "✓" : "!"}</i>${testMode && video ? "Local test video" : health.online ? "Online" : "Offline"}</span><span>${room.hint}</span>${!health.online && !testMode ? `<p role="status">${room.name} is offline. Its live view cannot be monitored until the signal returns.</p>` : ""}</div></section></div>`;
  root.querySelectorAll("[data-camera-close]").forEach((element) => element.addEventListener("click", (event) => { if (event.target === element || element.tagName === "BUTTON") root.innerHTML = ""; }));
}

function refreshCameraHealth() {
  cameraHealthLastChecked = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  render();
  showToast("Camera health refreshed from demo telemetry");
}

function openCreateExam() {
  const root = document.querySelector("#modal-root");
  root.innerHTML = `<div class="modal-backdrop" data-exam-close><section class="review-modal create-exam-modal" role="dialog" aria-modal="true" aria-labelledby="create-exam-title"><header><div><span class="modal-kicker">SCHEDULE</span><h2 id="create-exam-title">Create exam</h2></div><button type="button" class="modal-close" data-exam-close aria-label="Close create exam form">${icon("close", 18)}</button></header><form id="create-exam-form" class="create-exam-form"><label>Exam name<input name="title" type="text" required maxlength="100" placeholder="e.g. Chemistry final"></label><label>Room<input name="room" type="text" required maxlength="50" placeholder="Room 204"></label><label>Student count<input name="students" type="number" required min="1" max="500" value="24"></label><div class="exam-time-fields"><label>Start time<input name="start" type="time" step="60" required></label><label>End time<input name="end" type="time" step="60" required></label></div><p class="create-exam-note">This demo adds the session to the in-memory schedule only.</p><footer><button type="button" class="button button-secondary" data-exam-close>Cancel</button><button type="submit" class="button button-primary">Create exam</button></footer></form></section></div>`;
  root.querySelectorAll("[data-exam-close]").forEach((element) => element.addEventListener("click", (event) => { if (event.target === element || element.tagName === "BUTTON") root.innerHTML = ""; }));
  root.querySelector("#create-exam-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget), start = String(form.get("start")), end = String(form.get("end"));
    if (timeToSeconds(end) <= timeToSeconds(start)) { showToast("End time must be after start time"); return; }
    examSessions.unshift({ id: `exam-${Date.now()}`, title: String(form.get("title")).trim(), room: String(form.get("room")).trim(), students: Number(form.get("students")), supervisor: "Supervisor", start, end, status: "Upcoming" });
    root.innerHTML = "";
    render();
    showToast("Exam added to today's schedule");
  });
  root.querySelector("[name=title]").focus();
}

function exportSettingsData(kind) { let blob, filename; if (kind === "events") { const rows = [["event_id","exam_id","type","seat_id","start_time","end_time","status","priority","room"], ...events.map((e) => [e.id,e.examId,e.type,e.seatId||"",e.startTime||e.time||"",e.endTime||"",e.status,e.priority,e.room])]; const csv = rows.map((row) => row.map((v) => '"'+String(v ?? "").replaceAll('"','""')+'"').join(",")).join("\r\n"); blob = new Blob([csv],{type:"text/csv;charset=utf-8"}); filename="argusai-events.csv"; } else if (kind === "exams") { blob = new Blob([JSON.stringify(examSessions,null,2)],{type:"application/json"}); filename="argusai-exams.json"; } else { blob = new Blob([JSON.stringify({generated_at:new Date().toISOString(),exam:currentExamSession(),metrics:compareStagedBehaviors(),staged_behaviors:stagedBehaviors,system_events:currentExamEvents()},null,2)],{type:"application/json"}); filename="argusai-review-report.json"; } const url=URL.createObjectURL(blob), a=document.createElement("a"); a.href=url; a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); showToast(filename+" downloaded"); }

function bindEvents() {
  document.querySelector("#theme-toggle")?.addEventListener("click", toggleTheme);
  document.querySelector("#active-exam-select")?.addEventListener("change", (event) => { selectedExamId = event.target.value; selectedSeatId = null; query = ""; render(); });
  document.querySelectorAll("[data-page]:not(#settings-button)").forEach((button) => button.addEventListener("click", async () => { activePage = button.dataset.page; if (activePage === "Events") activeFilter = appSettings.events.defaultFilter; if (activePage === "Calibration" && (!calibrationLoaded.front || !calibrationLoaded.back)) await loadCameraZones(); render(); bindCalibrationEvents(); if (activePage === "Settings") refreshStatuses(); }));
  document.querySelector("#settings-button")?.addEventListener("click", () => { activePage = "Settings"; render(); refreshStatuses(); });
  document.querySelector("#brand-home")?.addEventListener("click", (event) => { event.preventDefault(); activePage = "Overview"; render(); });
  document.querySelector("#workspace-switch")?.addEventListener("click", (event) => openWorkspaceMenu(event.currentTarget));
  document.querySelector("#profile-menu")?.addEventListener("click", (event) => openProfileMenu(event.currentTarget));
  document.querySelector("#top-profile-menu")?.addEventListener("click", (event) => openProfileMenu(event.currentTarget));
  document.querySelector("#notification-button")?.addEventListener("click", (event) => openNotifications(event.currentTarget));
  document.querySelector("#dashboard-settings-form")?.addEventListener("submit", (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); appSettings.events.defaultFilter = String(form.get("defaultEventFilter")); appSettings.camera.showHealth = form.has("showCameraHealth"); persistAppSettings(); render(); refreshStatuses(); showToast("Dashboard preferences saved on this device"); });
  document.querySelector("#settings-notifications-form")?.addEventListener("submit", (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); appSettings.notifications = { enabled: form.has("enabled"), incidents: form.has("incidents"), cameraOffline: form.has("cameraOffline") }; persistAppSettings(); render(); refreshStatuses(); showToast("Notification preferences saved"); });
  document.querySelector("[data-reset-dashboard]")?.addEventListener("click", () => { appSettings.events = { ...defaultAppSettings.events }; appSettings.camera = { ...defaultAppSettings.camera }; persistAppSettings(); render(); refreshStatuses(); showToast("Dashboard preferences reset"); });
  document.querySelector("[data-reset-notifications]")?.addEventListener("click", () => { appSettings.notifications = { ...defaultAppSettings.notifications }; persistAppSettings(); render(); refreshStatuses(); showToast("Notification preferences reset"); });
  document.querySelector("#refresh-settings-status")?.addEventListener("click", refreshStatuses);  document.querySelector("#stage-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const behavior = { seat_id: String(form.get("seat_id")).trim().toUpperCase(), start_time: form.get("start_time"), end_time: form.get("end_time"), description: String(form.get("description")).trim(), exam_id: selectedExamId };
    if (timeToSeconds(behavior.end_time) < timeToSeconds(behavior.start_time)) { showToast("End time must be after start time"); return; }
    behavior.id = `stage-${Date.now()}`;
    stagedBehaviors.push(behavior);
    render();
  });
  document.querySelectorAll("[data-remove-stage]").forEach((button) => button.addEventListener("click", () => { stagedBehaviors = stagedBehaviors.filter((behavior) => behavior.id !== button.dataset.removeStage); render(); }));
  document.querySelector("#import-staged")?.addEventListener("change", (event) => { const file = event.target.files?.[0]; event.target.value = ""; importStagedBehaviors(file); });
  document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => { activeFilter = button.dataset.filter; render(); document.querySelector("#event-search")?.focus(); }));
  document.querySelectorAll("[data-event]").forEach((button) => button.addEventListener("click", () => openEvent(button.dataset.event)));
  document.querySelectorAll("[data-seat-coverage]").forEach((button) => button.addEventListener("click", () => { selectedSeatId = selectedSeatId === button.dataset.seatCoverage ? null : button.dataset.seatCoverage; render(); }));
  document.querySelector("#clear-seat-coverage")?.addEventListener("click", () => { selectedSeatId = null; render(); });
  document.querySelectorAll("[data-camera]").forEach((button) => button.addEventListener("click", () => openCameraPreview(button.dataset.camera)));
  document.querySelector("#test-mode-toggle")?.addEventListener("change", (event) => setTestMode(event.target.checked));
  document.querySelectorAll("[data-test-video]").forEach((input) => input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) { showToast("Choose a video file for this camera"); return; }
    const cameraId = input.dataset.testVideo;
    if (testVideoURLs[cameraId]?.url) URL.revokeObjectURL(testVideoURLs[cameraId].url);
    testVideoURLs[cameraId] = { url: URL.createObjectURL(file), name: file.name };
    render();
  }));
  document.querySelectorAll("#event-search").forEach((input) => input.addEventListener("input", () => { const start = input.selectionStart; query = input.value; const current = document.querySelector(".event-list"); if (current) current.innerHTML = eventRows(); document.querySelectorAll("[data-event]").forEach((button) => button.addEventListener("click", () => openEvent(button.dataset.event))); const next = document.querySelector("#event-search"); if (next) { next.focus(); next.setSelectionRange(start, start); } }));
  document.querySelector("#event-filter")?.addEventListener("change", (e) => { activeFilter = e.target.value; render(); });
  document.querySelector("#view-events")?.addEventListener("click", () => { activePage = "Events"; activeFilter = "Needs review"; render(); });
  document.querySelector("#refresh-status")?.addEventListener("click", refreshStatuses);
  document.querySelector("#refresh-cameras")?.addEventListener("click", refreshCameraHealth);
  document.querySelector("#new-exam")?.addEventListener("click", openCreateExam);
}

async function refreshStatuses() {
  const services = [{ name: "Backend", url: "/backend-api/health", target: "backend-status" }, { name: "AI engine", url: "/ai-api/health", target: "ai-status" }];
  await Promise.all(services.map(async (service) => {
    try { const response = await fetch(service.url); if (!response.ok) throw new Error(`HTTP ${response.status}`); const data = await response.json(); const target = document.getElementById(service.target); if (target) target.textContent = data.inference_available === false ? "Connected · inference unavailable" : `Connected · ${data.status}`; }
    catch { const target = document.getElementById(service.target); if (target) target.textContent = "Unavailable"; }
  }));
}

render();
