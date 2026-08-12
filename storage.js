// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Persistence
   -------------------------------------------------------------------- */

function loadDB(){
  var raw;
  try { raw = localStorage.getItem(STORE_KEY); } catch(e){ raw = null; }
  if (raw){
    try {
      var parsed = JSON.parse(raw);
      state.deliveries = parsed.deliveries || [];
      state.incidents = parsed.incidents || [];
      driverAccounts = parsed.driverAccounts || [];
      return;
    } catch(e){ /* fall through to seed */ }
  }
  seedData();
  persist();
}

function persist(){
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      deliveries: state.deliveries,
      incidents: state.incidents,
      driverAccounts: driverAccounts
    }));
  } catch(e){ /* storage unavailable — continue in-memory only */ }
}
