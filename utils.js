// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Theme (light / dark mode)
   -------------------------------------------------------------------- */

function loadTheme(){
  var saved;
  try { saved = localStorage.getItem(THEME_KEY); } catch(e){ saved = null; }
  state.theme = (saved === "light") ? "light" : "dark";
}

function applyTheme(){
  document.body.classList.toggle("theme-light", state.theme === "light");
}

function toggleTheme(){
  state.theme = (state.theme === "light") ? "dark" : "light";
  try { localStorage.setItem(THEME_KEY, state.theme); } catch(e){ /* continue in-memory only */ }
  applyTheme();
  render();
}

function renderThemeToggle(){
  var isLight = state.theme === "light";
  return (
    '<button class="theme-toggle' + (isLight ? ' theme-light' : '') + '" data-action="toggle-theme" ' +
      'title="Switch to ' + (isLight ? "dark" : "light") + ' mode" aria-label="Toggle light and dark mode">' +
      '<span class="tt-track"><span class="tt-knob">' + (isLight ? '\u2600\uFE0F' : '\u{1F319}') + '</span></span>' +
      '<span class="tt-text">' + (isLight ? "Light Mode" : "Dark Mode") + '</span>' +
    '</button>'
  );
}

function seedData(){
  var now = Date.now();
  var hr = 3600000;

  state.deliveries = [
    {
      id: "DEL-0001",
      customerName: "Meridian Hardware Corp.",
      drNumber: "DR-58231",
      driver: "driver1",
      status: "Delivered",
      incidentId: null,
      timestamps: {
        Pending: now - 30*hr, Arrival: now - 28*hr, Queueing: now - 27*hr,
        Unloading: now - 26*hr, Delivered: now - 25*hr
      }
    },
    {
      id: "DEL-0002",
      customerName: "Coastline Grocers Inc.",
      drNumber: "DR-58244",
      driver: "driver1",
      status: "On Hold \u2013 Incident",
      incidentId: "INC-5001",
      timestamps: { Pending: now - 6*hr, Arrival: now - 4*hr, Queueing: now - 3*hr }
    },
    {
      id: "DEL-0003",
      customerName: "Bayview Construction Supply",
      drNumber: "DR-58260",
      driver: "driver2",
      status: "Unloading",
      incidentId: null,
      timestamps: { Pending: now - 5*hr, Arrival: now - 3*hr, Queueing: now - 2*hr, Unloading: now - hr }
    },
    {
      id: "DEL-0004",
      customerName: "Northgate Retail Group",
      drNumber: "DR-58277",
      driver: null,
      status: "Unassigned",
      incidentId: null,
      timestamps: {}
    },
    {
      id: "DEL-0005",
      customerName: "Sierra Foods Distribution",
      drNumber: "DR-58281",
      driver: null,
      status: "Unassigned",
      incidentId: null,
      timestamps: {}
    }
  ];

  state.incidents = [
    {
      id: "INC-5001",
      deliveryId: "DEL-0001",
      drNumber: "DR-58244",
      customerName: "Coastline Grocers Inc.",
      milestone: "Queueing",
      incidentTypeId: 4,
      incidentLabel: "Missing item(s)",
      department: "Logistics Department",
      description: "Two cases of canned goods were not on the truck against the DR manifest.",
      reportedBy: "driver1",
      reportedAt: now - 3*hr,
      status: "Endorsed to HR",
      emailLog: [
        { at: now - 3*hr, text: "Email notification sent to Logistics Department." }
      ],
      endorsedAt: now - 2*hr,
      departmentFeedback: null,
      feedbackAt: null,
      sanction: null,
      closedAt: null
    }
  ];
}


/* --------------------------------------------------------------------
   Utilities
   -------------------------------------------------------------------- */

var idCounters = { del: 1000, inc: 1000 };

function nextDeliveryId(){ return "DEL-" + (idCounters.del++); }
function nextIncidentId(){ return "INC-" + (idCounters.inc++); }

function escapeHtml(str){
  return String(str == null ? "" : str).replace(/[&<>"']/g, function(c){
    return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
  });
}

function fmtDateTime(ts){
  if (!ts) return "\u2014";
  var d = new Date(ts);
  var opts = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
  return d.toLocaleString("en-US", opts);
}

function fmtDate(ts){
  if (!ts) return "\u2014";
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtTime(ts){
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function findUser(username){
  for (var i=0;i<USERS.length;i++){ if (USERS[i].username === username) return USERS[i]; }
  for (var j=0;j<driverAccounts.length;j++){ if (driverAccounts[j].username === username) return driverAccounts[j]; }
  return null;
}

function findDelivery(id){
  for (var i=0;i<state.deliveries.length;i++){ if (state.deliveries[i].id === id) return state.deliveries[i]; }
  return null;
}

function findIncident(id){
  for (var i=0;i<state.incidents.length;i++){ if (state.incidents[i].id === id) return state.incidents[i]; }
  return null;
}

function incidentType(id){
  for (var i=0;i<INCIDENT_TYPES.length;i++){ if (INCIDENT_TYPES[i].id === id) return INCIDENT_TYPES[i]; }
  return null;
}

function badgeClassForStatus(status){
  var map = {
    "Unassigned": "badge-unassigned",
    "Pending": "badge-pending",
    "Arrival": "badge-arrival",
    "Queueing": "badge-queueing",
    "Unloading": "badge-unloading",
    "Checking": "badge-checking",
    "Delivered": "badge-delivered",
    "On Hold \u2013 Incident": "badge-incident"
  };
  return map[status] || "badge-unassigned";
}

function badgeClassForTicket(status){
  var map = {
    "Reported": "badge-reported",
    "Endorsed to HR": "badge-endorsed",
    "Feedback Received": "badge-feedback",
    "Closed": "badge-closed"
  };
  return map[status] || "badge-reported";
}

var toastTimer = null;
function showToast(message, type){
  var rail = document.getElementById("toast-rail");
  var el = document.createElement("div");
  el.className = "toast type-" + (type || "default");
  el.textContent = message;
  rail.appendChild(el);
  setTimeout(function(){
    el.style.transition = "opacity .25s ease";
    el.style.opacity = "0";
    setTimeout(function(){ el.remove(); }, 260);
  }, 3600);
}
