// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   State
   -------------------------------------------------------------------- */

var state = {
  session: null,          // { username, role, name, title }
  deliveries: [],
  incidents: [],
  view: null,             // current nav tab per role
  modal: null,            // { type, payload }
  loginError: "",
  theme: "dark"           // "dark" | "light"
};
