// LogiTrace module
// This file contains the actual extracted prototype logic for this domain.
// Keep domain-specific changes here instead of returning them to a monolithic app file.

/* --------------------------------------------------------------------
   App shell (sidebar + topbar + routed content)
   -------------------------------------------------------------------- */

function navItemsForRole(role){
  if (role === "admin") return [
    { key: "createTrucker", label: "Create Trucker Account" },
    { key: "incidents", label: "Incident Dashboard" },
    { key: "deliveries", label: "All Deliveries" }
  ];
  if (role === "logistics") return [
    { key: "manage", label: "Manage Deliveries" },
    { key: "deliveries", label: "Delivery Records" }
  ];
  if (role === "driver") return [
    { key: "active", label: "Active Deliveries" },
    { key: "new", label: "New Delivery Run" },
    { key: "history", label: "Delivered History" },
    { key: "incidentHistory", label: "Incident History" },
    { key: "allTripHistory", label: "Today Trip History" }
  ];
  return [];
}

function viewTitle(role, view){
  var titles = {
    createTrucker: "Create Trucker Account",
    incidents: "Incident Dashboard",
    deliveries: role === "admin" ? "All Deliveries" : "Delivery Records",
    manage: "Manage Deliveries",
    active: "Active Deliveries",
    "new": "New Delivery Run",
    history: "Delivered History",
    incidentHistory: "Incident History",
    allTripHistory: "Today Trip History"
  };
  return titles[view] || "Dashboard";
}

function renderShell(){
  var s = state.session;
  var items = navItemsForRole(s.role);

  var navHtml = items.map(function(it){
    var active = it.key === state.view ? " active" : "";
    return '<button class="nav-item' + active + '" data-action="nav" data-view="' + it.key + '">' +
             '<span class="ni-dot"></span>' + it.label +
           '</button>';
  }).join("");

  return (
  '<div class="shell">' +
    '<aside class="sidebar">' +
      '<div class="brand-mark"><span class="dot"></span>LogiTrace</div>' +
      (s.role === "driver" && s.truck ? '<div class="side-truck">' + escapeHtml(s.truck) + '</div>' : '') +
      (s.role === "driver" && s.plate ? '<div class="side-plate">' + escapeHtml(s.plate) + '</div>' : '') +
      '<div class="side-role">' +
        '<div class="name">' + escapeHtml(s.name) + '</div>' +
        '<div class="title">' + escapeHtml(s.title) + '</div>' +
      '</div>' +
      '<nav class="nav">' + navHtml + '</nav>' +
      '<div class="sidebar-foot">' +
        renderThemeToggle() +
        '<button class="btn btn-ghost btn-block" data-action="logout">Sign out</button>' +
      '</div>' +
    '</aside>' +
    '<div class="main">' +
      '<div class="mobile-nav">' + navHtml + '</div>' +
      '<div class="topbar">' +
        '<div><div class="crumb">' + escapeHtml(s.title) + '</div><h1>' + viewTitle(s.role, state.view) +
      '<div class="content">' + renderRoutedView() + '</div>' +
    '</div>' +
  '</div>'
  );
}

function renderRoutedView(){
  var role = state.session.role;
  if (role === "admin"){
    if (state.view === "createTrucker") return renderCreateTruckerAccount();
    if (state.view === "deliveries") return renderAllDeliveries();
    return renderIncidentDashboard();
  }
  if (role === "logistics"){
    if (state.view === "deliveries") return renderDeliveryRecords();
    return renderManageDeliveries();
  }
  if (role === "driver"){
    if (state.view === "new") return renderNewDeliveryRun();
    if (state.view === "history") return renderTripHistory();
    if (state.view === "incidentHistory") return renderIncidentHistory();
    if (state.view === "allTripHistory") return renderAllTripHistory();
    return renderActiveDeliveries();

  }
  return "";
}
