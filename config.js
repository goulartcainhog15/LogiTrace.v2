// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   Constants
   -------------------------------------------------------------------- */

var STORE_KEY = "waypoint_db_v1";
var THEME_KEY = "waypoint_theme_v1";

var CHECKPOINTS = ["Pending", "Arrival", "Queueing", "Unloading", "Checking", "Delivered"];

// Table 1 — Incident Classification and Department Routing
var INCIDENT_TYPES = [
  { id: 1, label: "Wrong quantity encoded", dept: "Billing and Sales Department", mail: "billing123@gmail.com / sales123@gmail.com" },
  { id: 2, label: "Wrong SKU / item code encoded", dept: "Billing and Sales Department", mail: "billing123@gmail.com / sales123@gmail.com" },
  { id: 3, label: "Damage item(s)", dept: "Logistics Department", mail: "logistics112@gmail.com" },
  { id: 4, label: "Missing item(s)", dept: "Logistics Department", mail: "logistics112@gmail.com" },
  { id: 5, label: "Delivered to wrong customer", dept: "Logistics Department", mail: "logistics112@gmail.com" },
  { id: 6, label: "Wrong items loaded", dept: "Logistics Department", mail: "logistics112@gmail.com" },
  { id: 7, label: "Unfulfilled delivery", dept: "Logistics Department", mail: "logistics112@gmail.com" },
  { id: 8, label: "Other delivery issues", dept: "Customer and Logistics Department", mail: "customer112@gmail.com / logistics112@gmail.com" },
  { id: 9, label: "Lacking pieces in sealed box/bag", dept: "Production Department", mail: "production111@gmail.com" }
];


/*------------------------------------ADD USER & EDIT ---------------------------*/ 
var USERS = [
  { username: "admin",      password: "admin123",      role: "admin",      name: "Jeff Luzano", title: "Admin Staff" },
  { username: "admin1",     password: "admin123",      role: "admin",      name: "Mhyco Luzano", title: "Admin Staff" },
  { username: "admin2",     password: "admin123",      role: "admin",      name: "Goulart Cainhog", title: "Admin Staff" },
  { username: "logistics",  password: "logistics123",  role: "logistics",  name: "Ramon Ibarra", title: "Logistics Staff" }
];

// Driver accounts created by an admin via "Create Trucker Account"
var driverAccounts = [];
