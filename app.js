/* ---------- camera database ----------
   Sensor sizes are the active imaging area for each recording format,
   sourced from manufacturer spec sheets (ARRI format posters, RED
   technical specifications, Sony VENICE 2 mode tables) and vfxcamdb.com. */
const CAMERA_DB = {
  ARRI: {
    "Alexa Mini": [
      { res: "3.4K Open Gate 4:3", sensor: "28.25 x 18.17 mm" },
      { res: "2.8K 16:9", sensor: "23.76 x 13.37 mm" },
      { res: "2K 16:9", sensor: "23.66 x 13.30 mm" },
    ],
    "Alexa Mini LF": [
      { res: "4.5K LF Open Gate", sensor: "36.70 x 25.54 mm" },
      { res: "3.8K LF 16:9", sensor: "31.68 x 17.82 mm" },
      { res: "4.5K LF 2.39:1", sensor: "36.70 x 15.31 mm" },
      { res: "2.8K S35 16:9", sensor: "23.76 x 13.37 mm" },
    ],
    "Alexa LF": [
      { res: "4.5K LF Open Gate", sensor: "36.70 x 25.54 mm" },
      { res: "3.8K LF 16:9", sensor: "31.68 x 17.82 mm" },
    ],
    "Alexa 35": [
      { res: "4.6K Open Gate 3:2", sensor: "27.99 x 19.22 mm" },
      { res: "4K 16:9", sensor: "24.88 x 14.00 mm" },
      { res: "3.8K 16:9", sensor: "23.33 x 13.12 mm" },
      { res: "3.3K 6:5", sensor: "20.22 x 16.95 mm" },
    ],
    "Alexa 65": [
      { res: "6.5K Open Gate", sensor: "54.12 x 25.58 mm" },
      { res: "4.5K LF Open Gate", sensor: "36.70 x 25.54 mm" },
      { res: "5.1K 16:9", sensor: "42.24 x 23.76 mm" },
      { res: "4.3K 3:2", sensor: "35.64 x 23.76 mm" },
    ],
    Amira: [
      { res: "2.8K 16:9", sensor: "23.76 x 13.37 mm" },
      { res: "2K 16:9", sensor: "23.66 x 13.30 mm" },
    ],
  },
  RED: {
    "V-RAPTOR XL 8K VV": [
      { res: "8K FF 17:9", sensor: "40.96 x 21.60 mm" },
      { res: "8K 2.4:1", sensor: "40.96 x 21.60 mm" },
      { res: "6K FF 16:9", sensor: "40.96 x 21.60 mm" },
    ],
    "V-RAPTOR 8K VV": [
      { res: "8K FF 17:9", sensor: "40.96 x 21.60 mm" },
      { res: "6K FF 16:9", sensor: "40.96 x 21.60 mm" },
    ],
    "KOMODO-X 6K": [
      { res: "6K 17:9", sensor: "27.03 x 14.26 mm" },
      { res: "6K 2:1", sensor: "27.03 x 14.26 mm" },
      { res: "4K 17:9", sensor: "27.03 x 14.26 mm" },
    ],
    "MONSTRO 8K VV": [
      { res: "8K VV 17:9", sensor: "40.96 x 21.60 mm" },
      { res: "6K 16:9", sensor: "40.96 x 21.60 mm" },
    ],
    "HELIUM 8K S35": [
      { res: "8K S35 17:9", sensor: "29.90 x 15.77 mm" },
      { res: "6K S35 2:1", sensor: "29.90 x 15.77 mm" },
    ],
    "GEMINI 5K S35": [
      { res: "5K S35 17:9", sensor: "30.72 x 18.00 mm" },
      { res: "4K S35 2:1", sensor: "30.72 x 18.00 mm" },
    ],
  },
  Sony: {
    "VENICE 2 8K": [
      { res: "8.6K FF 17:9", sensor: "35.9 x 19.0 mm" },
      { res: "7.6K FF 16:9", sensor: "32.0 x 18.0 mm" },
      { res: "5.8K S35 17:9", sensor: "24.1 x 12.7 mm" },
    ],
    "VENICE 1 6K": [
      { res: "6K FF 17:9", sensor: "36.0 x 19.0 mm" },
      { res: "4K S35 17:9", sensor: "24.3 x 12.8 mm" },
    ],
  },
};
const CUSTOM_RES_VALUE = "__custom__";

function sensorForRes(make, model, res) {
  const list = CAMERA_DB[make] && CAMERA_DB[make][model];
  const entry = list && list.find((r) => r.res === res);
  return entry ? entry.sensor : "";
}

/* "36.7x25.54" / "36.7 × 25.54mm" -> "36.7 x 25.54 mm" */
function normalizeSensor(str) {
  const t = (str || "").trim();
  if (!t) return "";
  const m = t.match(/^([\d.,]+)\s*(?:x|×|\*)\s*([\d.,]+)\s*(?:mm)?$/i);
  return m ? `${m[1].replace(",", ".")} x ${m[2].replace(",", ".")} mm` : t;
}

function camMakeModel(cam) {
  return cam.make === "Custom" ? cam.model : `${cam.make} ${cam.model}`;
}
function camFullLabel(cam) {
  return `${cam.label ? cam.label + " · " : ""}${camMakeModel(cam)}`;
}
function camResText(cam) {
  if (!cam.resolution) return "—";
  return cam.sensorSize ? `${cam.resolution} (${cam.sensorSize})` : cam.resolution;
}
function nextCameraLabel(report) {
  const used = new Set(report.cameras.map((c) => c.label));
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") if (!used.has(ch)) return ch;
  return "";
}

const NEW_LENS_VALUE = "__new__";
function lensDetail(lens) {
  if (lens.zoom) {
    const range = [lens.focalMin, lens.focalMax].filter(Boolean).join("–");
    return range ? `Zoom ${range}` : "Zoom";
  }
  return lens.focal || "Prime";
}
function findLensByName(report, name) {
  const key = (name || "").trim().toLowerCase();
  return key ? report.lenses.find((l) => l.name.trim().toLowerCase() === key) : null;
}
/* the lens record a shot points to (by id, falling back to the saved name) */
function shotLens(report, shot) {
  return report.lenses.find((l) => l.id === shot.lensId) || findLensByName(report, shot.lens) || null;
}
function shotLensName(report, shot) {
  const lens = report.lenses.find((l) => l.id === shot.lensId);
  return lens ? lens.name : shot.lens || "";
}

/* ---------- tiny IndexedDB wrapper ---------- */
const DB_NAME = "camAssistDB";
const DB_VERSION = 2;
const STORE = "reports";
const SETTINGS = "settings";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(SETTINGS)) {
        db.createObjectStore(SETTINGS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let dbPromise = openDB();

async function dbGetAll() {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGet(id) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(id);
    req.onsuccess = () => resolve(normalizeReport(req.result));
    req.onerror = () => reject(req.error);
  });
}

/* older reports predate the lens list */
function normalizeReport(r) {
  if (r) {
    r.cameras = r.cameras || [];
    r.lenses = r.lenses || [];
    r.shots = r.shots || [];
  }
  return r;
}

async function dbPut(report) {
  const db = await dbPromise;
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(report);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  scheduleBackup(report);
}

async function settingGet(key) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const req = db.transaction(SETTINGS, "readonly").objectStore(SETTINGS).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function settingSet(key, value) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SETTINGS, "readwrite");
    tx.objectStore(SETTINGS).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ---------- state ---------- */
const state = {
  view: "home",
  currentReportId: null,
  currentShotId: null,
  currentCameraId: null,
  currentLensId: null,
  editingReport: false,
  pendingPhotoBlob: null,
  pendingPhotoRemoved: false,
};

const objectUrlCache = new Set();
function toObjectUrl(blob) {
  const url = URL.createObjectURL(blob);
  objectUrlCache.add(url);
  return url;
}
function clearObjectUrls() {
  for (const url of objectUrlCache) URL.revokeObjectURL(url);
  objectUrlCache.clear();
}

/* ---------- dom refs ---------- */
const $ = (sel) => document.querySelector(sel);
const topbar = {
  backBtn: $("#backBtn"),
  title: $("#pageTitle"),
  deleteReportBtn: $("#deleteReportBtn"),
};
const fab = $("#fab");
const views = {
  home: $("#view-home"),
  newReport: $("#view-new-report"),
  report: $("#view-report"),
  camera: $("#view-camera"),
  lensList: $("#view-lens-list"),
  lens: $("#view-lens"),
  shot: $("#view-shot"),
};

function showView(name) {
  state.view = name;
  for (const key in views) views[key].classList.toggle("active", key === name);

  topbar.backBtn.classList.toggle("hidden", name === "home");
  topbar.deleteReportBtn.classList.toggle("hidden", name !== "report");
  fab.classList.toggle("hidden", name !== "home" && name !== "report");

  if (name === "home") {
    topbar.title.textContent = "Cam Assist";
    fab.textContent = "+";
  } else if (name === "newReport") {
    topbar.title.textContent = state.editingReport ? "Edit Report" : "New Report";
  } else if (name === "report") {
    fab.textContent = "+";
  } else if (name === "camera") {
    topbar.title.textContent = state.currentCameraId ? "Edit Camera" : "Add Camera";
  } else if (name === "lensList") {
    topbar.title.textContent = "Lenses";
  } else if (name === "lens") {
    topbar.title.textContent = state.currentLensId ? "Edit Lens" : "Add Lens";
  } else if (name === "shot") {
    topbar.title.textContent = state.currentShotId ? "Edit Shot" : "Add Shot";
  }
}

/* ---------- helpers ---------- */
function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
}
function isoLocal(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function todayIso() {
  return isoLocal(new Date());
}
function nextDayIso(iso) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + 1);
  return isoLocal(d);
}
function uid() {
  return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
}

/* downscale + compress a captured image file into a JPEG blob */
function processPhoto(file, maxDim = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          resolve(blob);
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/* ---------- auto-backup ----------
   The user picks a folder once; every write of a report rewrites one JSON
   file for that project day (project_date.json), photos included as data
   URLs, so the folder holds one file per day rather than one per save. */
const BACKUP_FORMAT = "cam-assist-report";
const backup = {
  supported: "showDirectoryPicker" in window,
  dir: null,
  status: "off", // off | ok | paused | error | unsupported
  message: "",
  lastSaved: null,
  queue: Promise.resolve(),
};

async function initBackup() {
  if (!backup.supported) return setBackupStatus("unsupported");
  backup.dir = (await settingGet("backupDir")) || null;
  if (!backup.dir) return setBackupStatus("off");
  const perm = await backup.dir.queryPermission({ mode: "readwrite" });
  setBackupStatus(perm === "granted" ? "ok" : "paused");
}

function setBackupStatus(status, message = "") {
  backup.status = status;
  backup.message = message;
  const box = $("#backupBar .backup-status");
  const text = $("#backupStatusText");
  const btn = $("#backupFolderBtn");
  box.classList.toggle("ok", status === "ok");
  box.classList.toggle("warn", status === "paused" || status === "error");
  btn.classList.toggle("hidden", status === "unsupported");
  btn.textContent = status === "paused" ? "Reconnect" : backup.dir ? "Change folder" : "Choose folder";
  if (status === "unsupported") text.textContent = unsupportedBackupMessage();
  else if (status === "off") text.textContent = "Off — choose a folder";
  else if (status === "paused") text.textContent = "Paused — tap Reconnect to allow access";
  else if (status === "error") text.textContent = "Failed: " + message;
  else {
    const when = backup.lastSaved ? " · saved " + backup.lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    text.textContent = `On · ${backup.dir.name}${when}`;
  }
}

function unsupportedBackupMessage() {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "Not available on iPhone — back up each report with Save JSON → Save to Files";
  if (navigator.brave) return "Blocked by Brave — use Save JSON in each report, or install the app from Chrome";
  return "Not available in this browser — use Save JSON in each report, or install the app from Chrome";
}

function backupFileName(report) {
  const project = (report.project || "report").replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "report";
  return `${project}_${report.date}.json`;
}

async function serializeReport(report) {
  const shots = [];
  for (const s of report.shots) {
    shots.push({ ...s, photo: s.photo ? await blobToDataURL(s.photo) : null });
  }
  return { format: BACKUP_FORMAT, version: 1, savedAt: new Date().toISOString(), report: { ...report, shots } };
}

async function deserializeReport(data) {
  const r = data && data.format === BACKUP_FORMAT ? data.report : null;
  if (!r || !r.id || !Array.isArray(r.shots)) throw new Error("Not a Cam Assist backup file.");
  for (const s of r.shots) {
    s.photo = s.photo ? await (await fetch(s.photo)).blob() : null;
  }
  return normalizeReport(r);
}

async function writeBackup(report) {
  const dir = backup.dir;
  let perm = await dir.queryPermission({ mode: "readwrite" });
  if (perm !== "granted") {
    // works while the tap that triggered the save still counts as a user gesture
    try { perm = await dir.requestPermission({ mode: "readwrite" }); } catch (_) {}
  }
  if (perm !== "granted") return setBackupStatus("paused");

  const files = (await settingGet("backupFiles")) || {};
  let name = backupFileName(report);
  const takenByOther = Object.entries(files).some(([id, f]) => id !== report.id && f === name);
  if (takenByOther) name = name.replace(/\.json$/, `_${report.id.slice(0, 6)}.json`);

  const json = JSON.stringify(await serializeReport(report));
  const handle = await dir.getFileHandle(name, { create: true });
  const writable = await handle.createWritable();
  await writable.write(json);
  await writable.close();

  // project or date renamed: drop the file under the old name
  const prev = files[report.id];
  if (prev && prev !== name) {
    try { await dir.removeEntry(prev); } catch (_) {}
  }
  files[report.id] = name;
  await settingSet("backupFiles", files);
  backup.lastSaved = new Date();
  setBackupStatus("ok");
}

function scheduleBackup(report) {
  if (!backup.dir) return backup.queue;
  backup.queue = backup.queue
    .then(() => writeBackup(report))
    .catch((err) => {
      console.error("backup failed", err);
      setBackupStatus("error", err.message || String(err));
    });
  return backup.queue;
}

async function backupAllReports() {
  for (const r of await dbGetAll()) scheduleBackup(normalizeReport(r));
  await backup.queue;
}

$("#backupFolderBtn").addEventListener("click", async () => {
  try {
    if (backup.status === "paused" && backup.dir) {
      const perm = await backup.dir.requestPermission({ mode: "readwrite" });
      if (perm !== "granted") return setBackupStatus("paused");
    } else {
      backup.dir = await window.showDirectoryPicker({ id: "cam-assist-backup", mode: "readwrite" });
      await settingSet("backupDir", backup.dir);
      await settingSet("backupFiles", {});
    }
    setBackupStatus("ok");
    await backupAllReports();
  } catch (err) {
    if (err.name !== "AbortError") setBackupStatus("error", err.message || String(err));
  }
});

/* manual backup of the open report: share sheet on Android (save to Files/Drive), download elsewhere */
$("#saveJsonBtn").addEventListener("click", async () => {
  const report = await dbGet(state.currentReportId);
  const json = JSON.stringify(await serializeReport(report));
  const file = new File([json], backupFileName(report), { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: file.name });
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

$("#importBackupBtn").addEventListener("click", () => $("#importInput").click());
$("#importInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const report = await deserializeReport(JSON.parse(await file.text()));
    const existing = await dbGet(report.id);
    if (existing) {
      const ok = confirm(`"${existing.project || "Untitled project"}" (${fmtDate(existing.date)}) is already on this device. Replace it with the backup (${report.shots.length} shot(s))?`);
      if (!ok) return;
    }
    await dbPut(report);
    await renderHome();
    alert(`Imported "${report.project || "Untitled project"}" — ${report.shots.length} shot(s).`);
  } catch (err) {
    alert("Import failed: " + (err.message || err));
  }
});

/* ---------- HOME view ---------- */
async function renderHome() {
  const reports = await dbGetAll();
  reports.sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
  const list = $("#reportList");
  list.innerHTML = "";
  $("#homeEmpty").classList.toggle("hidden", reports.length > 0);

  for (const r of reports) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-thumb">&#128197;</div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(r.project || "Untitled project")}</div>
        <div class="card-sub">${fmtDate(r.date)}</div>
        <div class="card-meta">${r.shots.length} shot${r.shots.length === 1 ? "" : "s"}${r.vfxSupervisor ? " &middot; " + escapeHtml(r.vfxSupervisor) : ""}</div>
      </div>
      <div class="card-chevron">&rsaquo;</div>
    `;
    card.addEventListener("click", () => openReport(r.id));
    list.appendChild(card);
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

/* ---------- NEW REPORT view ---------- */
function openNewReportForm() {
  state.editingReport = false;
  $("#nr_date").value = todayIso();
  $("#nr_project").value = "";
  $("#nr_vfxSup").value = "";
  $("#nr_email").value = "";
  $("#newReportSubmit").textContent = "Create Report";
  showView("newReport");
}

async function openEditReportForm() {
  const report = await dbGet(state.currentReportId);
  if (!report) return;
  state.editingReport = true;
  $("#nr_date").value = report.date;
  $("#nr_project").value = report.project || "";
  $("#nr_vfxSup").value = report.vfxSupervisor || "";
  $("#nr_email").value = report.contactEmail || "";
  $("#newReportSubmit").textContent = "Save Report";
  showView("newReport");
}
$("#reportHeaderInfo").addEventListener("click", openEditReportForm);

$("#newReportForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.editingReport) {
    const existing = await dbGet(state.currentReportId);
    existing.date = $("#nr_date").value || existing.date;
    existing.project = $("#nr_project").value.trim();
    existing.vfxSupervisor = $("#nr_vfxSup").value.trim();
    existing.contactEmail = $("#nr_email").value.trim();
    await dbPut(existing);
    state.editingReport = false;
    await openReport(existing.id);
    return;
  }
  const report = {
    id: uid(),
    date: $("#nr_date").value || todayIso(),
    project: $("#nr_project").value.trim(),
    vfxSupervisor: $("#nr_vfxSup").value.trim(),
    contactEmail: $("#nr_email").value.trim(),
    createdAt: new Date().toISOString(),
    cameras: [],
    shots: [],
  };
  await dbPut(report);
  await openReport(report.id);
});

/* ---------- REPORT view ---------- */
async function openReport(id) {
  state.currentReportId = id;
  const report = await dbGet(id);
  topbar.title.textContent = report.project || "Report";

  const header = $("#reportHeaderInfo");
  const supLine = [report.vfxSupervisor, report.contactEmail].filter(Boolean).map(escapeHtml).join(" &middot; ");
  header.innerHTML = `
    <div class="rh-project">${escapeHtml(report.project || "Untitled project")}</div>
    <div class="rh-meta">${fmtDate(report.date)}${supLine ? " &middot; VFX Sup: " + supLine : ""}</div>
  `;

  renderCamerasList(report);
  const lensCount = report.lenses.length;
  $("#lensesNavMeta").textContent = lensCount ? `${lensCount} lens${lensCount === 1 ? "" : "es"}` : "No lenses yet";

  const shots = [...report.shots].sort((a, b) => a.shotNumber - b.shotNumber);
  const list = $("#shotList");
  list.innerHTML = "";
  $("#reportEmpty").classList.toggle("hidden", shots.length > 0);

  for (const s of shots) {
    const card = document.createElement("div");
    card.className = "card";
    const thumbHtml = s.photo
      ? `<img class="card-thumb" src="${toObjectUrl(s.photo)}" alt="">`
      : `<div class="card-thumb">&#128247;</div>`;
    const cam = report.cameras.find((c) => c.id === s.cameraId);
    const camText = cam ? camFullLabel(cam) : "No camera";
    card.innerHTML = `
      ${thumbHtml}
      <div class="card-body">
        <div class="card-title">#${s.shotNumber} &middot; ${escapeHtml(camText)} / ${escapeHtml(shotLensName(report, s) || "—")}</div>
        <div class="card-sub">Card ${escapeHtml(s.card || "—")} &middot; Clip ${escapeHtml(s.clip || "—")}</div>
        <div class="card-meta">${escapeHtml(s.notes || "")}</div>
      </div>
      <div class="card-chevron">&rsaquo;</div>
    `;
    card.addEventListener("click", () => openShot(s.id));
    list.appendChild(card);
  }

  showView("report");
}

function renderCamerasList(report) {
  const camList = $("#cameraList");
  camList.innerHTML = "";
  for (const cam of report.cameras) {
    const row = document.createElement("div");
    row.className = "card compact";
    row.innerHTML = `
      <div class="card-body">
        <div class="card-title">${escapeHtml(camFullLabel(cam))}</div>
        <div class="card-sub">${escapeHtml(camResText(cam))}</div>
      </div>
      <div class="card-chevron">&rsaquo;</div>
    `;
    row.addEventListener("click", () => openCamera(cam.id));
    camList.appendChild(row);
  }
}

async function openLensListView() {
  const report = await dbGet(state.currentReportId);
  renderLensList(report);
  $("#lensListEmpty").classList.toggle("hidden", report.lenses.length > 0);
  showView("lensList");
}
$("#lensesNavRow").addEventListener("click", openLensListView);

function renderLensList(report) {
  const list = $("#lensList");
  list.innerHTML = "";
  for (const lens of report.lenses) {
    const row = document.createElement("div");
    row.className = "card compact";
    row.innerHTML = `
      <div class="card-body">
        <div class="card-title">${escapeHtml(lens.name)}</div>
        <div class="card-sub">${escapeHtml(lensDetail(lens))}</div>
      </div>
      <div class="card-chevron">&rsaquo;</div>
    `;
    row.addEventListener("click", () => openLens(lens.id));
    list.appendChild(row);
  }
}

/* new report for the next shoot day: same project, people, cameras and lenses; no shots */
$("#duplicateReportBtn").addEventListener("click", async () => {
  const src = await dbGet(state.currentReportId);
  if (!src) return;
  // day after the source, but never in the past (duplicating yesterday's report today gives today)
  const next = nextDayIso(src.date);
  const date = next > todayIso() ? next : todayIso();
  const ok = confirm(
    `Create a new report for ${fmtDate(date)} with the same project, ${src.cameras.length} camera(s) and ${src.lenses.length} lens(es)? Shots are not copied.`
  );
  if (!ok) return;
  const copy = {
    id: uid(),
    date,
    project: src.project,
    vfxSupervisor: src.vfxSupervisor,
    contactEmail: src.contactEmail,
    createdAt: new Date().toISOString(),
    cameras: structuredClone(src.cameras),
    lenses: structuredClone(src.lenses),
    shots: [],
  };
  await dbPut(copy);
  clearObjectUrls();
  await openReport(copy.id);
});

$("#deleteReportBtn").addEventListener("click", async () => {
  if (!state.currentReportId) return;
  const report = await dbGet(state.currentReportId);
  const ok = confirm(`Delete report "${report.project || "Untitled project"}" (${fmtDate(report.date)}) and all ${report.shots.length} shot(s)? This can't be undone.`);
  if (!ok) return;
  await dbDelete(state.currentReportId);
  const files = (await settingGet("backupFiles")) || {};
  if (files[state.currentReportId]) {
    delete files[state.currentReportId];
    await settingSet("backupFiles", files);
  }
  state.currentReportId = null;
  clearObjectUrls();
  await renderHome();
  showView("home");
});

/* ---------- CAMERA view ---------- */
function populateMakeSelect() {
  const sel = $("#c_make");
  sel.innerHTML = "";
  for (const make of [...Object.keys(CAMERA_DB), "Custom"]) {
    const opt = document.createElement("option");
    opt.value = make;
    opt.textContent = make;
    sel.appendChild(opt);
  }
}

function populateModelSelect(make, selectedModel) {
  const sel = $("#c_model");
  sel.innerHTML = "";
  const models = CAMERA_DB[make] ? Object.keys(CAMERA_DB[make]) : [];
  for (const m of models) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    sel.appendChild(opt);
  }
  if (selectedModel && models.includes(selectedModel)) sel.value = selectedModel;
}

function populateResolutionSelect(make, model, selectedRes) {
  const sel = $("#c_res");
  sel.innerHTML = "";
  const resList = (CAMERA_DB[make] && CAMERA_DB[make][model]) || [];
  for (const r of resList) {
    const opt = document.createElement("option");
    opt.value = r.res;
    opt.textContent = r.sensor ? `${r.res} (${r.sensor})` : r.res;
    sel.appendChild(opt);
  }
  const customOpt = document.createElement("option");
  customOpt.value = CUSTOM_RES_VALUE;
  customOpt.textContent = "Custom…";
  sel.appendChild(customOpt);
  const hasRes = resList.some((r) => r.res === selectedRes);
  if (selectedRes && hasRes) sel.value = selectedRes;
  else if (selectedRes) sel.value = CUSTOM_RES_VALUE;
}

function updateCameraFormVisibility() {
  const isCustomMake = $("#c_make").value === "Custom";
  $("#c_model_wrap").classList.toggle("hidden", isCustomMake);
  $("#c_customModel_wrap").classList.toggle("hidden", !isCustomMake);
  $("#c_res_wrap").classList.toggle("hidden", isCustomMake);
  const isCustomRes = isCustomMake || $("#c_res").value === CUSTOM_RES_VALUE;
  $("#c_customRes_wrap").classList.toggle("hidden", !isCustomRes);
  $("#c_customSensor_wrap").classList.toggle("hidden", !isCustomRes);
}

$("#c_make").addEventListener("change", () => {
  const make = $("#c_make").value;
  if (make !== "Custom") {
    populateModelSelect(make);
    populateResolutionSelect(make, $("#c_model").value);
  }
  updateCameraFormVisibility();
});
$("#c_model").addEventListener("change", () => {
  populateResolutionSelect($("#c_make").value, $("#c_model").value);
  updateCameraFormVisibility();
});
$("#c_res").addEventListener("change", updateCameraFormVisibility);

function resetCameraForm(report) {
  state.currentCameraId = null;
  populateMakeSelect();
  $("#c_make").value = "ARRI";
  populateModelSelect("ARRI");
  populateResolutionSelect("ARRI", $("#c_model").value);
  updateCameraFormVisibility();
  $("#c_label").value = nextCameraLabel(report);
  $("#c_customModel").value = "";
  $("#c_customRes").value = "";
  $("#c_customSensor").value = "";
  $("#deleteCameraBtn").classList.add("hidden");
}

async function openNewCamera() {
  const report = await dbGet(state.currentReportId);
  resetCameraForm(report);
  showView("camera");
}

async function openCamera(camId) {
  const report = await dbGet(state.currentReportId);
  const cam = report.cameras.find((c) => c.id === camId);
  if (!cam) return;
  resetCameraForm(report);
  state.currentCameraId = camId;
  $("#c_label").value = cam.label || "";
  if (cam.make === "Custom") {
    $("#c_make").value = "Custom";
    $("#c_customModel").value = cam.model || "";
    $("#c_customRes").value = cam.resolution || "";
  } else {
    $("#c_make").value = cam.make;
    populateModelSelect(cam.make, cam.model);
    populateResolutionSelect(cam.make, cam.model, cam.resolution);
    if ($("#c_res").value === CUSTOM_RES_VALUE) $("#c_customRes").value = cam.resolution || "";
  }
  if (!sensorForRes(cam.make, cam.model, cam.resolution)) $("#c_customSensor").value = cam.sensorSize || "";
  updateCameraFormVisibility();
  $("#deleteCameraBtn").classList.remove("hidden");
  showView("camera");
}

$("#addCameraBtn").addEventListener("click", openNewCamera);

$("#cameraForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const report = await dbGet(state.currentReportId);
  const make = $("#c_make").value;
  let model, resolution;
  if (make === "Custom") {
    model = $("#c_customModel").value.trim();
    resolution = $("#c_customRes").value.trim();
  } else {
    model = $("#c_model").value;
    resolution = $("#c_res").value === CUSTOM_RES_VALUE ? $("#c_customRes").value.trim() : $("#c_res").value;
  }

  let cam;
  if (state.currentCameraId) {
    cam = report.cameras.find((c) => c.id === state.currentCameraId);
  } else {
    cam = { id: uid() };
    report.cameras.push(cam);
  }
  cam.label = $("#c_label").value.trim();
  cam.make = make;
  cam.model = model;
  cam.resolution = resolution;
  cam.sensorSize = sensorForRes(make, model, resolution) || normalizeSensor($("#c_customSensor").value);

  await dbPut(report);
  await openReport(report.id);
});

$("#deleteCameraBtn").addEventListener("click", async () => {
  if (!state.currentCameraId) return;
  const ok = confirm("Delete this camera? Shots using it will show as unassigned.");
  if (!ok) return;
  const report = await dbGet(state.currentReportId);
  report.cameras = report.cameras.filter((c) => c.id !== state.currentCameraId);
  for (const s of report.shots) if (s.cameraId === state.currentCameraId) s.cameraId = null;
  await dbPut(report);
  await openReport(report.id);
});

/* ---------- LENS view ---------- */
function updateLensFormVisibility() {
  const zoom = $("#l_zoom").checked;
  $("#l_focal_wrap").classList.toggle("hidden", zoom);
  $("#l_range_wrap").classList.toggle("hidden", !zoom);
}
$("#l_zoom").addEventListener("change", updateLensFormVisibility);

function resetLensForm() {
  state.currentLensId = null;
  for (const id of ["l_name", "l_focal", "l_focalMin", "l_focalMax"]) $("#" + id).value = "";
  $("#l_zoom").checked = false;
  updateLensFormVisibility();
  $("#deleteLensBtn").classList.add("hidden");
}

function openNewLens() {
  resetLensForm();
  showView("lens");
}

async function openLens(lensId) {
  const report = await dbGet(state.currentReportId);
  const lens = report.lenses.find((l) => l.id === lensId);
  if (!lens) return;
  resetLensForm();
  state.currentLensId = lensId;
  $("#l_name").value = lens.name || "";
  $("#l_zoom").checked = !!lens.zoom;
  $("#l_focal").value = lens.focal || "";
  $("#l_focalMin").value = lens.focalMin || "";
  $("#l_focalMax").value = lens.focalMax || "";
  updateLensFormVisibility();
  $("#deleteLensBtn").classList.remove("hidden");
  showView("lens");
}

$("#addLensBtn").addEventListener("click", openNewLens);

$("#lensForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const report = await dbGet(state.currentReportId);
  const name = $("#l_name").value.trim();
  if (!name) return;
  const dupe = findLensByName(report, name);
  if (dupe && dupe.id !== state.currentLensId) {
    alert(`A lens named "${dupe.name}" is already in this project.`);
    return;
  }
  let lens;
  if (state.currentLensId) {
    lens = report.lenses.find((l) => l.id === state.currentLensId);
  } else {
    lens = { id: uid() };
    report.lenses.push(lens);
  }
  lens.name = name;
  lens.zoom = $("#l_zoom").checked;
  lens.focal = lens.zoom ? "" : $("#l_focal").value.trim();
  lens.focalMin = lens.zoom ? $("#l_focalMin").value.trim() : "";
  lens.focalMax = lens.zoom ? $("#l_focalMax").value.trim() : "";
  for (const s of report.shots) if (s.lensId === lens.id) s.lens = lens.name;
  await dbPut(report);
  await openLensListView();
});

$("#deleteLensBtn").addEventListener("click", async () => {
  if (!state.currentLensId) return;
  const ok = confirm("Delete this lens from the project list? Shots that used it keep the lens name.");
  if (!ok) return;
  const report = await dbGet(state.currentReportId);
  report.lenses = report.lenses.filter((l) => l.id !== state.currentLensId);
  for (const s of report.shots) if (s.lensId === state.currentLensId) s.lensId = null;
  await dbPut(report);
  await openLensListView();
});

/* ---------- SHOT view ---------- */
const fieldIds = [
  "card", "clip", "focalIn", "focalOut", "fps", "shutter",
  "tiltIn", "tiltOut", "rollIn", "rollOut", "focusIn", "focusOut",
  "camHeightIn", "camHeightOut", "notes",
];

function renderCamSection(report, selectedCameraId) {
  const wrap = $("#camDisplayWrap");
  wrap.innerHTML = "";
  if (!report.cameras.length) {
    wrap.className = "cam-display empty";
    wrap.textContent = "No camera added to this project yet. Add one from the Report screen.";
    return;
  }
  if (report.cameras.length === 1) {
    const cam = report.cameras[0];
    wrap.className = "cam-display";
    wrap.innerHTML = `<span class="cam-display-label">Cam (locked)</span>${escapeHtml(camFullLabel(cam))} — ${escapeHtml(camResText(cam))}`;
    return;
  }
  wrap.className = "";
  const label = document.createElement("label");
  label.innerHTML = `Cam <select id="f_cameraId"></select>`;
  wrap.appendChild(label);
  const sel = label.querySelector("select");
  for (const cam of report.cameras) {
    const opt = document.createElement("option");
    opt.value = cam.id;
    opt.textContent = `${camFullLabel(cam)} (${cam.resolution || "—"})`;
    sel.appendChild(opt);
  }
  if (selectedCameraId && report.cameras.some((c) => c.id === selectedCameraId)) sel.value = selectedCameraId;
}

function renderLensSelect(report, shot) {
  const sel = $("#f_lensId");
  sel.innerHTML = "";
  const add = (value, text) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = text;
    sel.appendChild(opt);
  };
  add("", report.lenses.length ? "— Select lens —" : "— No lenses yet —");
  for (const lens of report.lenses) add(lens.id, `${lens.name} (${lensDetail(lens)})`);
  add(NEW_LENS_VALUE, "+ New lens…");

  $("#f_newLensName").value = "";
  $("#f_newLensZoom").checked = false;
  if (shot) {
    const lens = shotLens(report, shot);
    if (lens) sel.value = lens.id;
    else if (shot.lens) {
      // lens typed before lens lists existed, or removed from the list
      sel.value = NEW_LENS_VALUE;
      $("#f_newLensName").value = shot.lens;
    }
  } else if (report.lenses.length === 1) {
    sel.value = report.lenses[0].id;
  }
  updateLensFieldVisibility(report);
}

function updateLensFieldVisibility(report) {
  const val = $("#f_lensId").value;
  const isNew = val === NEW_LENS_VALUE;
  $("#f_newLens_wrap").classList.toggle("hidden", !isNew);
  const lens = report.lenses.find((l) => l.id === val);
  const zoom = isNew ? $("#f_newLensZoom").checked : !!(lens && lens.zoom);
  $("#f_focal_wrap").classList.toggle("hidden", !zoom);
}

async function onLensFieldChange() {
  updateLensFieldVisibility(await dbGet(state.currentReportId));
}
$("#f_lensId").addEventListener("change", onLensFieldChange);
$("#f_newLensZoom").addEventListener("change", onLensFieldChange);

/* applies the lens select to the shot, adding a new lens to the project if needed */
function applyShotLens(report, shot) {
  const val = $("#f_lensId").value;
  let lens = null;
  if (val === NEW_LENS_VALUE) {
    const name = $("#f_newLensName").value.trim();
    if (name) {
      lens = findLensByName(report, name);
      if (!lens) {
        lens = { id: uid(), name, zoom: $("#f_newLensZoom").checked, focal: "", focalMin: "", focalMax: "" };
        report.lenses.push(lens);
      }
    }
  } else if (val) {
    lens = report.lenses.find((l) => l.id === val) || null;
  }
  shot.lensId = lens ? lens.id : null;
  shot.lens = lens ? lens.name : "";
  if (!lens || !lens.zoom) {
    shot.focalIn = "";
    shot.focalOut = "";
  }
}

function resolveShotCameraId(report) {
  if (report.cameras.length === 1) return report.cameras[0].id;
  if (report.cameras.length > 1) {
    const sel = document.getElementById("f_cameraId");
    return sel ? sel.value : null;
  }
  return null;
}

function resetShotForm() {
  state.currentShotId = null;
  state.pendingPhotoBlob = null;
  state.pendingPhotoRemoved = false;
  for (const f of fieldIds) $("#f_" + f).value = "";
  $("#f_rig").value = "Dolly";
  $("#f_rigCustom").value = "";
  $("#f_rigCustom_wrap").classList.add("hidden");
  $("#photoPreview").classList.add("hidden");
  $("#photoPreview").removeAttribute("src");
  $("#photoPlaceholder").classList.remove("hidden");
  $("#retakeBtn").classList.add("hidden");
  $("#deleteShotBtn").classList.add("hidden");
  $("#duplicateShotBtn").classList.add("hidden");
}

$("#f_rig").addEventListener("change", () => {
  $("#f_rigCustom_wrap").classList.toggle("hidden", $("#f_rig").value !== "Custom");
});

async function openNewShot() {
  const report = await dbGet(state.currentReportId);
  resetShotForm();
  renderCamSection(report, null);
  renderLensSelect(report, null);
  showView("shot");
}

async function openShot(shotId) {
  const report = await dbGet(state.currentReportId);
  const shot = report.shots.find((s) => s.id === shotId);
  if (!shot) return;
  resetShotForm();
  state.currentShotId = shotId;
  for (const f of fieldIds) $("#f_" + f).value = shot[f] || "";
  $("#f_rig").value = shot.rigType || "Dolly";
  $("#f_rigCustom").value = shot.rigCustom || "";
  $("#f_rigCustom_wrap").classList.toggle("hidden", $("#f_rig").value !== "Custom");
  renderCamSection(report, shot.cameraId);
  renderLensSelect(report, shot);
  if (shot.photo) {
    const img = $("#photoPreview");
    img.src = toObjectUrl(shot.photo);
    img.classList.remove("hidden");
    $("#photoPlaceholder").classList.add("hidden");
    $("#retakeBtn").classList.remove("hidden");
  }
  $("#deleteShotBtn").classList.remove("hidden");
  $("#duplicateShotBtn").classList.remove("hidden");
  showView("shot");
}

$("#duplicateShotBtn").addEventListener("click", async () => {
  if (!state.currentShotId) return;
  const report = await dbGet(state.currentReportId);
  const src = report.shots.find((s) => s.id === state.currentShotId);
  if (!src) return;
  const maxNum = report.shots.reduce((m, s) => Math.max(m, s.shotNumber || 0), 0);
  const copy = {
    id: uid(),
    shotNumber: maxNum + 1,
    timestamp: new Date().toISOString(),
    photo: null,
  };
  for (const f of fieldIds) copy[f] = f === "notes" ? "" : src[f];
  copy.rigType = src.rigType;
  copy.rigCustom = src.rigCustom;
  copy.cameraId = src.cameraId;
  copy.lensId = src.lensId || null;
  copy.lens = src.lens || "";
  report.shots.push(copy);
  await dbPut(report);
  await openShot(copy.id);
});

$("#photoCapture").addEventListener("click", (e) => {
  if (e.target.closest("#retakeBtn")) return;
  const img = $("#photoPreview");
  if (!img.classList.contains("hidden") && img.src) {
    $("#photoViewerImg").src = img.src;
    $("#photoViewer").classList.remove("hidden");
    return;
  }
  $("#photoInput").click();
});
$("#retakeBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("#photoInput").click();
});
$("#closePhotoViewer").addEventListener("click", () => {
  $("#photoViewer").classList.add("hidden");
  $("#photoViewerImg").removeAttribute("src");
});
$("#photoViewer").addEventListener("click", (e) => {
  if (e.target.id === "photoViewer") $("#closePhotoViewer").click();
});

$("#photoInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const blob = await processPhoto(file);
  state.pendingPhotoBlob = blob;
  state.pendingPhotoRemoved = false;
  const img = $("#photoPreview");
  img.src = toObjectUrl(blob);
  img.classList.remove("hidden");
  $("#photoPlaceholder").classList.add("hidden");
  $("#retakeBtn").classList.remove("hidden");
  e.target.value = "";
});

$("#shotForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const report = await dbGet(state.currentReportId);

  let shot;
  if (state.currentShotId) {
    shot = report.shots.find((s) => s.id === state.currentShotId);
  } else {
    const maxNum = report.shots.reduce((m, s) => Math.max(m, s.shotNumber || 0), 0);
    shot = {
      id: uid(),
      shotNumber: maxNum + 1,
      timestamp: new Date().toISOString(),
      photo: null,
    };
    report.shots.push(shot);
  }

  for (const f of fieldIds) shot[f] = $("#f_" + f).value.trim();
  shot.rigType = $("#f_rig").value;
  shot.rigCustom = shot.rigType === "Custom" ? $("#f_rigCustom").value.trim() : "";
  shot.cameraId = resolveShotCameraId(report);
  applyShotLens(report, shot);
  if (state.pendingPhotoBlob) shot.photo = state.pendingPhotoBlob;

  await dbPut(report);
  state.pendingPhotoBlob = null;
  await openReport(report.id);
});

$("#deleteShotBtn").addEventListener("click", async () => {
  if (!state.currentShotId) return;
  const ok = confirm("Delete this shot?");
  if (!ok) return;
  const report = await dbGet(state.currentReportId);
  report.shots = report.shots.filter((s) => s.id !== state.currentShotId);
  await dbPut(report);
  await openReport(report.id);
});

/* ---------- navigation chrome ---------- */
topbar.backBtn.addEventListener("click", async () => {
  if (state.view === "lens") {
    await openLensListView();
  } else if (state.view === "lensList") {
    await openReport(state.currentReportId);
  } else if (state.view === "shot" || state.view === "camera" || (state.view === "newReport" && state.editingReport)) {
    state.editingReport = false;
    await openReport(state.currentReportId);
  } else if (state.view === "report" || state.view === "newReport") {
    state.currentReportId = null;
    clearObjectUrls();
    await renderHome();
    showView("home");
  }
});

fab.addEventListener("click", () => {
  if (state.view === "home") openNewReportForm();
  else if (state.view === "report") openNewShot();
});

/* ---------- PDF export ---------- */
$("#exportPdfBtn").addEventListener("click", async () => {
  const report = await dbGet(state.currentReportId);
  if (!report.shots.length) {
    alert("No shots to export yet.");
    return;
  }
  $("#exportPdfBtn").disabled = true;
  $("#exportPdfBtn").textContent = "Building PDF…";
  try {
    await exportReportPdf(report);
  } catch (err) {
    console.error(err);
    alert("PDF export failed: " + err.message);
  } finally {
    $("#exportPdfBtn").disabled = false;
    $("#exportPdfBtn").textContent = "Export PDF";
  }
});

async function exportReportPdf(report) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const shots = [...report.shots].sort((a, b) => a.shotNumber - b.shotNumber);

  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    if (i > 0) doc.addPage();
    let y = margin;

    // header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(report.project || "Untitled project", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(fmtDate(report.date), pageW - margin, y, { align: "right" });
    y += 5;
    const pdfSupLine = [report.vfxSupervisor, report.contactEmail].filter(Boolean).join("  ·  ");
    if (pdfSupLine) {
      doc.setFontSize(9);
      doc.setTextColor(110);
      doc.text("VFX Supervisor: " + pdfSupLine, margin, y);
      doc.setTextColor(0);
      y += 6;
    } else {
      y += 2;
    }
    doc.setDrawColor(200);
    doc.line(margin, y, pageW - margin, y);
    y += 8;

    // shot number / timestamp
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`Shot #${shot.shotNumber}`, margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(110);
    const ts = shot.timestamp ? new Date(shot.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    doc.text(ts, pageW - margin, y, { align: "right" });
    doc.setTextColor(0);
    y += 6;

    // image
    const imgBoxW = pageW - margin * 2;
    const imgBoxH = 95;
    if (shot.photo) {
      const dataUrl = await blobToDataURL(shot.photo);
      const dims = await imageDimensions(dataUrl);
      const scale = Math.min(imgBoxW / dims.w, imgBoxH / dims.h);
      const drawW = dims.w * scale;
      const drawH = dims.h * scale;
      const drawX = margin + (imgBoxW - drawW) / 2;
      doc.setDrawColor(220);
      doc.rect(margin, y, imgBoxW, imgBoxH);
      doc.addImage(dataUrl, "JPEG", drawX, y + (imgBoxH - drawH) / 2, drawW, drawH);
    } else {
      doc.setDrawColor(220);
      doc.setFillColor(245, 245, 245);
      doc.rect(margin, y, imgBoxW, imgBoxH, "FD");
      doc.setTextColor(170);
      doc.setFontSize(10);
      doc.text("No photo", margin + imgBoxW / 2, y + imgBoxH / 2, { align: "center" });
      doc.setTextColor(0);
    }
    y += imgBoxH + 10;

    // fields, two columns
    const colW = (pageW - margin * 2) / 2;
    const cam = report.cameras.find((c) => c.id === shot.cameraId);
    const camText = cam ? camFullLabel(cam) : "—";
    const resText = cam ? camResText(cam) : "—";
    const rigText = shot.rigType === "Custom" ? shot.rigCustom || "—" : shot.rigType || "—";
    const lens = shotLens(report, shot);
    const lensName = shotLensName(report, shot);
    const lensText = lens && !lens.zoom && lens.focal && !lensName.includes(lens.focal) ? `${lensName} (${lens.focal})` : lensName;
    const showFocal = (lens && lens.zoom) || shot.focalIn || shot.focalOut;
    const rows = [
      ["Card", shot.card],
      ["Clip", shot.clip],
      ["Cam", camText],
      ["Res", resText],
      ["Lens", lensText],
      ["Rig", rigText],
      ...(showFocal ? [["Focal In", shot.focalIn], ["Focal Out", shot.focalOut]] : []),
      ["FPS", shot.fps],
      ["Shutter", shot.shutter],
      ["Tilt In", shot.tiltIn],
      ["Tilt Out", shot.tiltOut],
      ["Roll In", shot.rollIn],
      ["Roll Out", shot.rollOut],
      ["Focus In", shot.focusIn],
      ["Focus Out", shot.focusOut],
      ["Cam Height In", shot.camHeightIn],
      ["Cam Height Out", shot.camHeightOut],
    ];
    const rowH = 8;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const labelColW = Math.max(...rows.map((r) => doc.getTextWidth(r[0] + ":"))) + 4;
    for (let r = 0; r < rows.length; r++) {
      const col = r % 2;
      const row = Math.floor(r / 2);
      const x = margin + col * colW;
      const ry = y + row * rowH;
      const [label, value] = rows[r];
      doc.setFont("helvetica", "bold");
      doc.text(label + ":", x, ry);
      doc.setFont("helvetica", "normal");
      doc.text(value || "—", x + labelColW, ry);
    }
    y += Math.ceil(rows.length / 2) * rowH + 4;

    // notes
    doc.setFont("helvetica", "bold");
    doc.text("Notes:", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    const noteLines = doc.splitTextToSize(shot.notes || "—", pageW - margin * 2);
    doc.text(noteLines, margin, y);

    // footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i + 1} of ${shots.length}`, pageW / 2, pageH - 8, { align: "center" });
    doc.setTextColor(0);
  }

  const filename = `${(report.project || "report").replace(/[^a-z0-9]+/gi, "_")}_${report.date}.pdf`;
  doc.save(filename);
}

function imageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.width, h: img.height });
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/* ---------- boot ---------- */
(async function init() {
  await renderHome();
  showView("home");
  await initBackup().catch((err) => setBackupStatus("error", err.message || String(err)));
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
