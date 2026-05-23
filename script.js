// ===== REAL CORE AVIATION STATIC RESOURCE DATA POOLS =====
const AIRLINES = [
  { name: "Air India", code: "AI", color: "#FF6B35" },
  { name: "Emirates", code: "EK", color: "#FF2D55" },
  { name: "Singapore Airlines", code: "SQ", color: "#00B4D8" },
  { name: "Qantas", code: "QF", color: "#E8003D" },
  { name: "Lufthansa", code: "LH", color: "#3a86ff" },
  { name: "Air France", code: "AF", color: "#4488ff" },
  { name: "British Airways", code: "BA", color: "#075AAA" },
  { name: "IndiGo", code: "6E", color: "#00AEEF" },
  { name: "Qatar Airways", code: "QR", color: "#dd88cc" },
  { name: "Etihad Airways", code: "EY", color: "#FFB700" }
];

const AIRPORTS = [
  { code: "DEL", city: "New Delhi", lat: 28.5665, lng: 77.1031 },
  { code: "BOM", city: "Mumbai", lat: 19.0896, lng: 72.8656 },
  { code: "MAA", city: "Chennai", lat: 12.9941, lng: 80.1709 },
  { code: "BLR", city: "Bengaluru", lat: 13.1986, lng: 77.7066 },
  { code: "HYD", city: "Hyderabad", lat: 17.2403, lng: 78.4294 },
  { code: "CCU", city: "Kolkata", lat: 22.6547, lng: 88.4467 },
  { code: "LHR", city: "London", lat: 51.4700, lng: -0.4543 },
  { code: "JFK", city: "New York", lat: 40.6413, lng: -73.7781 },
  { code: "DXB", city: "Dubai", lat: 25.2532, lng: 55.3657 },
  { code: "SIN", city: "Singapore", lat: 1.3644, lng: 103.9915 },
  { code: "SYD", city: "Sydney", lat: -33.9461, lng: 151.1772 },
  { code: "NRT", city: "Tokyo", lat: 35.7720, lng: 140.3929 },
  { code: "LAX", city: "Los Angeles", lat: 33.9425, lng: -118.4081 },
  { code: "AMS", city: "Amsterdam", lat: 52.3086, lng: 4.7639 },
  { code: "CDG", city: "Paris", lat: 49.0097, lng: 2.5479 }
];

const AIRCRAFTS = ["Boeing 777-300ER", "Airbus A350-900", "Boeing 787-9", "Airbus A320neo", "Airbus A380"];
const STATUSES = ["EN ROUTE", "CLIMBING", "CRUISING", "DESCENDING"];

const STATUS_STYLES = {
  "EN ROUTE": { bg: "rgba(57, 255, 20, 0.12)", text: "#39ff14" },
  "CLIMBING": { bg: "rgba(0, 240, 255, 0.12)", text: "#00f0ff" },
  "CRUISING": { bg: "rgba(189, 0, 255, 0.12)", text: "#bd00ff" },
  "DESCENDING": { bg: "rgba(255, 183, 0, 0.12)", text: "#ffb700" }
};

const WEATHER_POOL = [
  { cond: "Clear Sky", temp: "31°C", wind: "14 km/h E", hum: "42%" },
  { cond: "Scattered Clouds", temp: "26°C", wind: "19 km/h NW", hum: "55%" },
  { cond: "Light Rain showers", temp: "22°C", wind: "25 km/h SW", hum: "84%" },
  { cond: "Thunderstorms", temp: "20°C", wind: "38 km/h WNW", hum: "92%" }
];

// ===== SYSTEM MASTER STATE VARIABLES =====
let currentSelectedFlightId = null;
let activeSearchQuery = "";
let selectedFilterMode = "ALL";
let currentSortColumn = "id";

// ===== INITIALIZE LEAFLET REAL SATELLITE TILES MAP =====
const darkTilesLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap'
});

const satelliteTilesLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Esri Satellite View'
});

// Create live map container centered on global coords
const map = L.map('worldMap', {
  center: [22.0, 40.0],
  zoom: 2.5,
  layers: [satelliteTilesLayer], // Default configuration matched to your screenshot request
  zoomControl: true
});

// Register layer map switcher button click listeners
document.getElementById("layerVectorBtn").addEventListener("click", (e) => {
  map.removeLayer(satelliteTilesLayer); map.addLayer(darkTilesLayer);
  document.getElementById("layerSatBtn").classList.remove("active"); e.target.classList.add("active");
});
document.getElementById("layerSatBtn").addEventListener("click", (e) => {
  map.removeLayer(darkTilesLayer); map.addLayer(satelliteTilesLayer);
  document.getElementById("layerVectorBtn").classList.remove("active"); e.target.classList.add("active");
});

// Runtime references tracker storage dictionaries
const runtimeMarkersMap = new Map();
const runtimePolyLinesMap = new Map();

// ===== GENERATE 55+ HIGH DENSITY TELEMETRY ITEMS FLIGHTDATA =====
function generateGlobalAviationDataset() {
  const temporaryStack = [];
  const assignedFlightNumbers = new Set();

  for (let idx = 0; idx < 58; idx++) {
    const carrier = AIRLINES[idx % AIRLINES.length];
    let callsign;
    do {
      callsign = carrier.code + (100 + Math.floor(Math.random() * 899));
    } while (assignedFlightNumbers.has(callsign));
    assignedFlightNumbers.add(callsign);

    const originIdx = Math.floor(Math.random() * AIRPORTS.length);
    let destIdx;
    do { destIdx = Math.floor(Math.random() * AIRPORTS.length); } while (destIdx === originIdx);

    const fromAp = AIRPORTS[originIdx];
    const toAp = AIRPORTS[destIdx];
    const randomizedProgress = 0.1 + Math.random() * 0.8;
    const isDom = Math.abs(fromAp.lat - toAp.lat) < 18 && Math.abs(fromAp.lng - toAp.lng) < 18;

    // Heading calculation based on mathematical tracking angle
    const yDelta = Math.sin(toAp.lng - fromAp.lng) * Math.cos(toAp.lat);
    const xDelta = Math.cos(fromAp.lat) * Math.sin(toAp.lat) - Math.sin(fromAp.lat) * Math.cos(toAp.lat) * Math.cos(toAp.lng - fromAp.lng);
    let headingDegrees = Math.round(Math.atan2(yDelta, xDelta) * 180 / Math.PI);
    headingDegrees = (headingDegrees + 360) % 360;

    temporaryStack.push({
      id: callsign,
      airline: carrier.name,
      aircraft: AIRCRAFTS[Math.floor(Math.random() * AIRCRAFTS.length)],
      from: { code: fromAp.code, city: fromAp.city, lat: fromAp.lat, lng: fromAp.lng },
      to: { code: toAp.code, city: toAp.city, lat: toAp.lat, lng: toAp.lng },
      depTime: `${String(Math.floor(Math.random() * 12) + 1).padStart(2,"0")}:${String(Math.floor(Math.random() * 60)).padStart(2,"0")} AM`,
      arrTime: `${String(Math.floor(Math.random() * 12) + 1).padStart(2,"0")}:${String(Math.floor(Math.random() * 60)).padStart(2,"0")} PM`,
      speed: 760 + Math.floor(Math.random() * 150),
      altitude: isDom ? 19000 + Math.floor(Math.random() * 8000) : 31000 + Math.floor(Math.random() * 10000),
      heading: headingDegrees,
      squawk: String(1200 + Math.floor(Math.random() * 5000)),
      status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
      type: isDom ? "domestic" : "international",
      progress: randomizedProgress,
      color: carrier.color,
      weather: WEATHER_POOL[Math.floor(Math.random() * WEATHER_POOL.length)]
    });
  }
  return temporaryStack;
}

const flights = generateGlobalAviationDataset();

// ===== TIMEPIECE SYNCHRONIZATION =====
function updateSystemClockFeed() {
  document.getElementById("utcTime").textContent = new Date().toUTCString().slice(0, 25).toUpperCase();
}
setInterval(updateSystemClockFeed, 1000);
updateSystemClockFeed();

// ===== SYSTEM LEVEL TOP COUNTERS RENDERING =====
function renderSystemStatisticsCounters() {
  const intlCount = flights.filter(f => f.type === "international").length;
  const domCount = flights.filter(f => f.type === "domestic").length;
  const cruisingCount = flights.filter(f => f.status === "CRUISING").length;

  document.getElementById("headerStats").innerHTML = `
    <div class="stat-block"><div class="stat-value" style="color:var(--neon-cyan)">${flights.length}</div><div class="stat-label">TOTAL ACTIVE</div></div>
    <div class="stat-block"><div class="stat-value" style="color:var(--neon-purple)">${intlCount}</div><div class="stat-label">INT'L OVERLAND</div></div>
    <div class="stat-block"><div class="stat-value" style="color:var(--neon-green)">${domCount}</div><div class="stat-label">DOMESTIC</div></div>
    <div class="stat-block"><div class="stat-value" style="color:var(--neon-amber)">${cruisingCount}</div><div class="stat-label">CRUISING</div></div>
  `;
}

// ===== MATRIX PIPELINE PROCESSING PIPES =====
function computeFilteredDataset() {
  return flights.filter(f => {
    const matchType = selectedFilterMode === "ALL" || 
      (selectedFilterMode === "INT" && f.type === "international") ||
      (selectedFilterMode === "DOM" && f.type === "domestic");
    
    const query = activeSearchQuery.toLowerCase();
    const matchQuery = !query || 
      f.id.toLowerCase().includes(query) || 
      f.airline.toLowerCase().includes(query) || 
      f.from.city.toLowerCase().includes(query) || 
      f.to.city.toLowerCase().includes(query) || 
      f.to.code.toLowerCase().includes(query);

    return matchType && matchQuery;
  }).sort((a, b) => {
    if (currentSortColumn === "id") return a.id.localeCompare(b.id);
    if (currentSortColumn === "airline") return a.airline.localeCompare(b.airline);
    if (currentSortColumn === "altitude") return b.altitude - a.altitude;
    if (currentSortColumn === "speed") return b.speed - a.speed;
    return 0;
  });
}

// ===== LEFT PANEL RENDER ENGINE (DYNAMICALLY REBUILD ROWS) =====
function populateLeftFlightsGridPanel() {
  const processedData = computeFilteredDataset();
  document.getElementById("resultCount").textContent = `${processedData.length} Flights Cached Inside Radar Radar Bounds`;
  document.getElementById("mapLabel").textContent = `LIVE FEED CAPTURING: ${processedData.length} SYSTEMS SYNCED`;

  const targetBox = document.getElementById("flightRows");
  targetBox.innerHTML = processedData.map(f => {
    const isPicked = currentSelectedFlightId === f.id;
    const pillMeta = STATUS_STYLES[f.status] || { bg: "#ffffff11", text: "#fff" };

    return `
      <div class="flight-row ${isPicked ? 'selected' : ''}" data-id="${f.id}">
        <div class="row-id" style="color:${f.color}">${f.id}</div>
        <div class="row-route">
          <strong>${f.from.code} → ${f.to.code}</strong>
          <span>${f.to.city}</span>
        </div>
        <div class="row-alt">${f.altitude.toLocaleString()} FT</div>
        <div class="row-spd">${f.speed} KT</div>
        <div>
          <span class="status-pill" style="background:${pillMeta.bg}; color:${pillMeta.text}">
            ${f.status}
          </span>
        </div>
      </div>
    `;
  }).join("");

  // Re-attach data grid cell selectors action event triggers
  targetBox.querySelectorAll(".flight-row").forEach(element => {
    element.addEventListener("click", () => {
      interceptTargetSelectionPipeline(element.dataset.id);
    });
  });
}

// ===== REAL MAP ICON ENGINE (✈ MOVEMENT ENGINE) =====
function refreshLeafletMapVisualLayers() {
  const syncSubset = computeFilteredDataset();
  const visibleIds = new Set(syncSubset.map(f => f.id));

  // 1. Wipe out stale geometric representations
  runtimeMarkersMap.forEach((marker, keyId) => {
    if (!visibleIds.has(keyId)) { map.removeLayer(marker); runtimeMarkersMap.delete(keyId); }
  });
  runtimePolyLinesMap.forEach((line, keyId) => {
    if (!visibleIds.has(keyId) || currentSelectedFlightId !== keyId) { map.removeLayer(line); runtimePolyLinesMap.delete(keyId); }
  });

  // 2. Draw or append active flying coordinates markers objects
  syncSubset.forEach(flight => {
    const cLat = flight.from.lat + (flight.to.lat - flight.from.lat) * flight.progress;
    const cLng = flight.from.lng + (flight.to.lng - flight.from.lng) * flight.progress;

    // Aeroplane emoji layout rendering calculated by flight heading tracking angle vector orientation
    const planeHtmlMarkupString = `
      <div class="custom-plane-icon" style="color:${flight.color}; transform: rotate(${flight.heading - 45}deg);">
        ✈
      </div>
    `;

    if (runtimeMarkersMap.has(flight.id)) {
      const activeMarker = runtimeMarkersMap.get(flight.id);
      activeMarker.setLatLng([cLat, cLng]);
      activeMarker.setIcon(L.divIcon({
        html: planeHtmlMarkupString, className: 'custom-leaflet-icon-container', iconSize: [24,24], iconAnchor: [12,12]
      }));
    } else {
      const brandNewMarker = L.marker([cLat, cLng], {
        icon: L.divIcon({ html: planeHtmlMarkupString, className: 'custom-leaflet-icon-container', iconSize: [24,24], iconAnchor: [12,12] })
      }).addTo(map);

      brandNewMarker.on('click', () => { interceptTargetSelectionPipeline(flight.id); });
      runtimeMarkersMap.set(flight.id, brandNewMarker);
    }

    // Process route tracing vectors drawing dynamically if item tracking target context matched
    if (currentSelectedFlightId === flight.id) {
      if (!runtimePolyLinesMap.has(flight.id)) {
        const geometricTrackLine = L.polyline([
          [flight.from.lat, flight.from.lng], [flight.to.lat, flight.to.lng]
        ], { color: flight.color, weight: 2, dashArray: '6, 8', opacity: 0.8 }).addTo(map);
        runtimePolyLinesMap.set(flight.id, geometricTrackLine);
      }
    }
  });
}

// ===== RIGHT PANEL RENDER ENGINE (WEATHER INSIGHTS + PROGRESS BAR) =====
function populateRightTelemetryDetailPanel() {
  const panel = document.getElementById("detailPanel");
  const f = currentSelectedFlightId ? flights.find(item => item.id === currentSelectedFlightId) : null;

  if (!f) {
    panel.innerHTML = `
      <div class="no-selection">
        <div class="no-sel-icon">📡</div>
        <div class="no-sel-title">NO TARGET SELECTED</div>
        <div class="no-sel-sub">Select an active en-route flight marker or list item to establish telemetry downlink.</div>
      </div>
    `;
    return;
  }

  const completionPct = Math.round(f.progress * 100);
  const statusMeta = STATUS_STYLES[f.status] || { bg: "#333", text: "#fff" };

  panel.innerHTML = `
    <div class="detail-content">
      <div class="telemetry-header">
        <div class="tel-flight-id" style="color:${f.color}">${f.id}</div>
        <div class="tel-airline">${f.airline}</div>
        <div class="tel-type">${f.aircraft} (${f.type.toUpperCase()})</div>
      </div>

      <div class="status-pill" style="background:${statusMeta.bg}; color:${statusMeta.text}; display:inline-block; margin-bottom:12px;">
        STATUS: ${f.status}
      </div>

      <div class="panel-sec-title">Flight Path Routing</div>
      <div class="route-visualizer">
        <div class="route-node">
          <div class="node-code">${f.from.code}</div>
          <div class="node-city">${f.from.city}</div>
          <div style="font-size:9px; color:var(--text-secondary); margin-top:2px;">${f.depTime}</div>
        </div>
        
        <div class="route-progress-bar-wrapper">
          <div class="bar-track">
            <div class="bar-fill" style="width: ${completionPct}%"></div>
            <div class="bar-icon" style="left: ${completionPct}%; color:${f.color}">✈</div>
          </div>
          <div class="eta-lbl">${completionPct}% COMPLETED</div>
        </div>

        <div class="route-node">
          <div class="node-code">${f.to.code}</div>
          <div class="node-city">${f.to.city}</div>
          <div style="font-size:9px; color:var(--text-secondary); margin-top:2px;">${f.arrTime}</div>
        </div>
      </div>

      <div class="panel-sec-title">Live Telemetry Link</div>
      <div class="grid-widgets">
        <div class="widget-card"><div class="widget-lbl">ALTITUDE</div><div class="widget-val" style="color:var(--neon-cyan)">${f.altitude.toLocaleString()} FT</div></div>
        <div class="widget-card"><div class="widget-lbl">GROUND SPEED</div><div class="widget-val" style="color:var(--neon-green)">${f.speed} KT</div></div>
        <div class="widget-card"><div class="widget-lbl">HEADING ANGLE</div><div class="widget-val" style="color:var(--neon-amber)">${f.heading}° DEG</div></div>
        <div class="widget-card"><div class="widget-lbl">TRANSPONDER</div><div class="widget-val" style="color:var(--neon-purple)">SQ ${f.squawk}</div></div>
      </div>

      <div class="panel-sec-title">Live Destination Weather</div>
      <div class="weather-panel-card">
        <div class="wx-city-title">📍 ARRIVAL PORT: ${f.to.city} (${f.to.code})</div>
        <div class="wx-metrics-row">
          <div class="wx-temp-big">${f.weather.temp}</div>
          <div class="wx-sub-details">
            <div style="color:var(--neon-cyan); font-weight:700; margin-bottom:2px;">${f.weather.cond}</div>
            <div>💨 Wind: ${f.weather.wind}</div>
            <div>💧 Humid: ${f.weather.hum}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ===== DATA ACTION DISPATCHER COORDINATOR =====
function triggerGlobalPipelineUIUpdate() {
  populateLeftFlightsGridPanel();
  refreshLeafletMapVisualLayers();
  populateRightTelemetryDetailPanel();
}

function interceptTargetSelectionPipeline(flightIdKey) {
  currentSelectedFlightId = currentSelectedFlightId === flightIdKey ? null : flightIdKey;
  triggerGlobalPipelineUIUpdate();

  if (currentSelectedFlightId) {
    const flightTarget = flights.find(item => item.id === currentSelectedFlightId);
    if (flightTarget) {
      const targetLat = flightTarget.from.lat + (flightTarget.to.lat - flightTarget.from.lat) * flightTarget.progress;
      const targetLng = flightTarget.from.lng + (flightTarget.to.lng - flightTarget.from.lng) * flightTarget.progress;
      map.setView([targetLat, targetLng], 5, { animate: true, duration: 0.5 });
    }
  }
}

// ===== SMOOTH ANIMATED TICKING ENGINE LOOP =====
function executionFrameTickerCoreLoop() {
  // Smoothly increment aviation step offsets positions
  flights.forEach(f => {
    f.progress = Math.min(0.999, (f.progress + 0.00018) % 1.0);
  });

  // Re-align moving map icons coords smoothly without dropping canvas layout steps
  flights.forEach(f => {
    if (runtimeMarkersMap.has(f.id)) {
      const latNow = f.from.lat + (f.to.lat - f.from.lat) * f.progress;
      const lngNow = f.from.lng + (f.to.lng - f.from.lng) * f.progress;
      runtimeMarkersMap.get(f.id).setLatLng([latNow, lngNow]);
    }
  });

  // Hot refresh selected tracking status progress bars dimensions dynamically
  if (currentSelectedFlightId) {
    const selectedObj = flights.find(item => item.id === currentSelectedFlightId);
    if (selectedObj) {
      const activePct = Math.round(selectedObj.progress * 100);
      const domFill = document.querySelector(".bar-fill");
      const domIcon = document.querySelector(".bar-icon");
      const domLbl = document.querySelector(".eta-lbl");
      
      if (domFill) domFill.style.width = activePct + "%";
      if (domIcon) domIcon.style.left = activePct + "%";
      if (domLbl) domLbl.textContent = `${activePct}% COMPLETED`;
    }
  }

  requestAnimationFrame(executionFrameTickerCoreLoop);
}

// ===== SEARCH / SORT CONTROL ACTION LISTENERS REGISTER =====
document.getElementById("searchBox").addEventListener("input", (e) => {
  activeSearchQuery = e.target.value;
  triggerGlobalPipelineUIUpdate();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedFilterMode = btn.dataset.filter;
    triggerGlobalPipelineUIUpdate();
  });
});

document.getElementById("sortSelect").addEventListener("change", (e) => {
  currentSortColumn = e.target.value;
  populateLeftFlightsGridPanel();
});

// ===== COLD START SYSTEM RUNWAY BOOTSTRAP =====
renderSystemStatisticsCounters();
triggerGlobalPipelineUIUpdate();
requestAnimationFrame(executionFrameTickerCoreLoop);