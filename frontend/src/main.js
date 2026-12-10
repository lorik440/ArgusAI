import "./style.css";

const HOST = window.location.hostname;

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

feedImg.src = `http://${HOST}:8001/stream`;

feedImg.onload  = () => feedError.classList.add("hidden");
feedImg.onerror = () => {
  feedError.classList.remove("hidden");
  // Retry after 2 s by re-assigning src
  setTimeout(() => { feedImg.src = `http://${HOST}:8001/stream?t=${Date.now()}`; }, 2000);
};

// ── Analysis via WebSocket ───────────────────────────────────────────────────
const personCount   = document.getElementById("person-count");
const analysisPanel = document.getElementById("analysis-content");

let ws             = null;
let reconnectTimer = null;

function connectAnalysisWS() {
  ws?.close();
  ws = new WebSocket(`ws://${HOST}:8001/ws/analysis`);

  ws.onmessage = ({ data }) => {
    try { renderAnalysis(JSON.parse(data)); } catch { /* ignore */ }
  };

  ws.onclose = ws.onerror = () => {
    reconnectTimer = setTimeout(connectAnalysisWS, 2000);
  };
}

function renderAnalysis(data) {
  if (!data.ready) {
    personCount.textContent = "– persons";
    analysisPanel.innerHTML = `<p class="muted">Camera warming up…</p>`;
    return;
  }

  const n = data.person_count ?? 0;
  personCount.textContent = `${n} person${n !== 1 ? "s" : ""}`;

  let html = `<div class="meta">Frame: ${data.frame_width} × ${data.frame_height}</div>`;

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
connectAnalysisWS();
