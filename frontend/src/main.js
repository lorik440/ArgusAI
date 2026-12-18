import "./style.css";

// The backend authorizes camera selection, then the browser receives video
// directly from the AI engine on the same host.
const AI_BASE = `${window.location.protocol}//${window.location.hostname}:8001`;
let authToken = null;

// ── Service health ───────────────────────────────────────────────────────────
const SERVICES = [
  { id: "service-backend", name: "Backend",   url: "/backend-api/health" },
  { id: "service-ai",      name: "AI Engine", url: "/ai-api/health" },
];

async function checkServices() {
  for (const { id, name, url } of SERVICES) {
    const badge = document.getElementById(id);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      badge.textContent = `${name} ✓`;
      badge.className = "badge ok";
    } catch {
      badge.textContent = `${name} ✗`;
      badge.className = "badge err";
    }
  }
}

// ── MJPEG feed — native browser handling, no JS involvement ─────────────────
// The browser keeps the connection open and renders each JPEG as it arrives.
// If it falls behind it drops frames automatically — no freeze possible.
const feedImg   = document.getElementById("live-feed");
const feedError = document.getElementById("feed-error");
let feedRetryTimer = null;

feedImg.onload  = () => feedError.classList.add("hidden");
feedImg.onerror = () => {
  feedError.classList.remove("hidden");
  if (feedRetryTimer) return;
  feedRetryTimer = setTimeout(() => {
    feedRetryTimer = null;
    feedImg.src = `${AI_BASE}/stream?t=${Date.now()}`;
  }, 2000);
};

// ── Camera connection ───────────────────────────────────────────────────────
const cameraForm = document.getElementById("camera-form");
const cameraInput = document.getElementById("camera-source");
const cameraMessage = document.getElementById("camera-message");
const cameraState = document.getElementById("camera-state");
const connectButton = document.getElementById("connect-camera");
const loginPanel = document.getElementById("login-panel");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const logoutButton = document.getElementById("logout-button");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(loginForm);
  const submitButton = loginForm.querySelector("button[type=submit]");
  submitButton.disabled = true;
  loginMessage.textContent = "Signing in…";
  try {
    const response = await fetch("/backend-api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.detail ?? "Could not sign in.");

    authToken = result.access_token;
    loginPanel.classList.add("hidden");
    dashboard.classList.remove("hidden");
    logoutButton.classList.remove("hidden");
    loginMessage.textContent = "";
    cameraMessage.textContent = `Signed in as ${result.user.full_name}. Connect a camera to start the feed.`;
  } catch (error) {
    loginMessage.textContent = error.message || "Could not reach the backend.";
  } finally {
    submitButton.disabled = false;
  }
});

cameraForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const source = cameraInput.value.trim();
  if (!source) return;
  connectButton.disabled = true;
  cameraMessage.textContent = "Connecting to camera…";
  cameraMessage.className = "camera-message";
  try {
    const response = await fetch("/backend-api/camera/source", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ source }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.detail ?? "Could not connect to camera.");
    cameraMessage.textContent = "Camera source accepted. Waiting for video…";
    feedError.textContent = "Connecting to camera…";
    feedError.classList.remove("hidden");
    clearTimeout(feedRetryTimer);
    feedRetryTimer = null;
    feedImg.src = `${AI_BASE}/stream?t=${Date.now()}`;
    connectAnalysisWS();
  } catch (error) {
    cameraMessage.textContent = error.message || "Could not reach the AI service.";
    cameraMessage.className = "camera-message error";
  } finally {
    connectButton.disabled = false;
  }
});

// ── Analysis via WebSocket ───────────────────────────────────────────────────
const personCount   = document.getElementById("person-count");
const analysisPanel = document.getElementById("analysis-content");

let ws             = null;
let reconnectTimer = null;
let pageUnloading = false;

function connectAnalysisWS() {
  ws?.close();
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
  const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const socket = new WebSocket(`${wsProtocol}//${window.location.hostname}:8001/ws/analysis`);
  ws = socket;

  socket.onmessage = ({ data }) => {
    if (ws !== socket) return;
    try { renderAnalysis(JSON.parse(data)); } catch { /* ignore */ }
  };

  socket.onclose = (event) => {
    if (pageUnloading || ws !== socket) return;
    if (event.code === 4401) {
      logoutButton.click();
      return;
    }
    if (!reconnectTimer) reconnectTimer = setTimeout(connectAnalysisWS, 2000);
  };
  socket.onerror = () => socket.close();
}

logoutButton.addEventListener("click", async () => {
  const token = authToken;
  ws?.close();
  ws = null;
  clearTimeout(reconnectTimer);
  clearTimeout(feedRetryTimer);
  feedRetryTimer = null;
  feedImg.removeAttribute("src");
  feedError.textContent = "Sign in and connect a camera to view video.";
  feedError.classList.remove("hidden");
  try {
    await fetch("/backend-api/camera/session", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // The local session is still cleared even when the service is offline.
  } finally {
    authToken = null;
    dashboard.classList.add("hidden");
    loginPanel.classList.remove("hidden");
    logoutButton.classList.add("hidden");
    loginForm.reset();
  }
});

function renderAnalysis(data) {
  const camera = data.camera ?? {};
  const frameStale = camera.connected && camera.frame_age_ms != null && camera.frame_age_ms > 3500;
  const cameraConnecting = camera.message?.startsWith("Camera opened")
    || camera.message?.startsWith("Connecting");
  cameraState.textContent = frameStale
    ? "📷 Camera stalled"
    : camera.connected
      ? "📷 Camera live"
      : cameraConnecting
        ? "📷 Camera connecting"
        : "📷 Camera disconnected";
  cameraMessage.textContent = frameStale
    ? `No fresh frame for ${(camera.frame_age_ms / 1000).toFixed(1)} seconds; reconnecting…`
    : camera.message ?? "Waiting for camera status…";
  cameraMessage.className = frameStale
    ? "camera-message error"
    : camera.connected ? "camera-message connected" : "camera-message";
  if (!camera.connected) {
    feedError.textContent = camera.message || "Camera disconnected";
    feedError.classList.remove("hidden");
  }
  if (!data.ready) {
    personCount.textContent = "– persons";
    const message = camera.connected
      ? "Camera connected. AI analysis warming up…"
      : cameraConnecting ? "Camera connecting; waiting for frames…" : "Connect a camera stream to start analysis.";
    analysisPanel.innerHTML = `<p class="muted">${message}</p>`;
    return;
  }

  const n = data.person_count ?? 0;
  personCount.textContent = `${n} person${n !== 1 ? "s" : ""}`;

  const inferenceTime = Number.isFinite(data.inference_ms)
    ? ` · ${data.inference_ms} ms analysis`
    : "";
  let html = `<div class="meta">Frame: ${data.frame_width} × ${data.frame_height}${inferenceTime}</div>`;

  // Persons
  if (n === 0) {
    html += `<p class="muted">No persons detected.</p>`;
  } else {
    html += data.persons.map((p) => `
      <div class="person-row">
        <span class="person-id">Person ${p.id + 1}</span>
        <span class="kp-count">${p.keypoint_count} kp</span>
        <span class="conf">${(p.confidence * 100).toFixed(0)}%</span>
      </div>`).join("");
  }

  // Objects
  const objects = data.objects ?? {};
  const objEntries = Object.entries(objects);
  if (objEntries.length > 0) {
    html += `<div class="section-label">Objects</div>`;
    html += objEntries.map(([label, count]) => `
      <div class="person-row">
        <span class="person-id">${label}</span>
        <span class="conf">×${count}</span>
      </div>`).join("");
  }

  analysisPanel.innerHTML = html;
}

// ── Boot ─────────────────────────────────────────────────────────────────────
checkServices();
setInterval(checkServices, 10_000);
window.addEventListener("beforeunload", () => {
  pageUnloading = true;
  clearTimeout(reconnectTimer);
  clearTimeout(feedRetryTimer);
  ws?.close();
});
